async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.RUNE_CONFIG);

  const result = await page.evaluate(async () => {
    const storageKey = window.RUNE_CONFIG.usageLimits.storageKey;
    const previousQuota = localStorage.getItem(storageKey);
    const app = window.RuneApp;
    await app._ensureAIServices();

    let aiCalls = 0;
    const originalInterpret = app.interpreter.interpret;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        date: new Date().toLocaleDateString('sv-SE'),
        count: window.RUNE_CONFIG.usageLimits.dailyFreeInterpretations,
      }));

      const session = new DivinationSession('single-rune', 'love');
      session.addRune(new RuneCard({
        id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '費胡', meaning: '財富',
        keywords: [], upright: { short: '豐盛', detailed: '豐盛' },
        reversed: { short: '謹慎', detailed: '謹慎' },
      }));

      app.currentSession = session;
      app.aiInterpretationAvailable = true;
      app.aiInterpretationEnabled = true; // 本測試驗證啟用 AI 後的額度鎖定
      app.interpreter.interpret = async () => { aiCalls += 1; return 'should not be called'; };
      await app.showResult();

      const lock = document.querySelector('.rate-limit');
      const style = lock ? getComputedStyle(lock) : null;
      const kofi = lock?.querySelector('.rate-limit__kofi');
      const tomorrow = lock?.querySelector('.rate-limit__tomorrow');
      const kofiStyle = kofi ? getComputedStyle(kofi) : null;
      const tomorrowStyle = tomorrow ? getComputedStyle(tomorrow) : null;
      const colorProbe = document.createElement('span');
      colorProbe.style.color = 'var(--color-text-secondary)';
      document.body.appendChild(colorProbe);
      const subCtaColor = getComputedStyle(colorProbe).color;
      colorProbe.remove();
      return {
        aiCalls,
        lockVisible: !!lock && style.display !== 'none',
        usageText: lock?.querySelector('.rate-limit__usage')?.innerText.replace(/\s+/g, '') || '',
        countdown: lock?.querySelector('[data-rate-limit-countdown]')?.textContent || '',
        cardBackground: style?.backgroundImage || '',
        cardBorderRadius: style?.borderRadius || '',
        quotaUsed: app.rateLimiter.getUsed(),
        quotaLimit: app.rateLimiter.dailyLimit,
        kofiHref: kofi?.getAttribute('href') || '',
        kofiBackground: kofiStyle?.backgroundColor || '',
        kofiBorder: kofiStyle?.borderColor || '',
        kofiColor: kofiStyle?.color || '',
        subCtaColor,
        tomorrowBackground: tomorrowStyle?.backgroundColor || '',
        tomorrowBorder: tomorrowStyle?.borderColor || '',
        tomorrowButton: !!tomorrow,
      };
    } finally {
      app.interpreter.interpret = originalInterpret;
      if (previousQuota === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, previousQuota);
    }
  });

  await page.locator('.rate-limit__kofi').hover();
  await page.waitForTimeout(250);
  const kofiHover = await page.locator('.rate-limit__kofi').evaluate(el => ({
    background: getComputedStyle(el).backgroundColor,
    color: getComputedStyle(el).color,
  }));
  await page.mouse.move(0, 0);

  await page.waitForTimeout(1200);
  const laterCountdown = await page.locator('[data-rate-limit-countdown]').textContent().catch(() => '');
  const countdownTicks = result.countdown !== laterCountdown;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  const mobileLayout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    cardWidth: document.querySelector('.rate-limit')?.getBoundingClientRect().width || 0,
  }));

  const pass = result.aiCalls === 0
    && result.lockVisible
    && result.quotaUsed === 3
    && result.quotaLimit === 3
    && result.usageText === '今日AI解讀已免費使用3次，還可免費使用0次。'
    && result.countdown.includes('秒')
    && countdownTicks
    && result.cardBackground.includes('linear-gradient')
    && result.cardBorderRadius !== '0px'
    && mobileLayout.documentWidth <= mobileLayout.viewportWidth
    && mobileLayout.cardWidth <= mobileLayout.viewportWidth
    && result.kofiHref === 'https://ko-fi.com/corewise'
    && result.kofiBackground === result.tomorrowBackground
    && result.kofiBorder === result.tomorrowBorder
    && result.kofiColor === result.subCtaColor
    && kofiHover.background !== result.kofiBackground
    && kofiHover.color !== result.kofiColor
    && result.tomorrowButton;
  return { pass, result: { ...result, kofiHover, laterCountdown, countdownTicks, mobileLayout } };
}
