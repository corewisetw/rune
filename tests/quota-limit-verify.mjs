async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.RUNE_CONFIG);

  const result = await page.evaluate(async () => {
    const storageKey = window.RUNE_CONFIG.usageLimits.storageKey;
    localStorage.removeItem(storageKey);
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

    const app = window.RuneApp;
    await app._ensureAIServices(); // app lazily loads these services on first result
    app.currentSession = session;
    let aiCalls = 0;
    const originalInterpret = app.interpreter.interpret;
    app.interpreter.interpret = async () => { aiCalls += 1; return 'should not be called'; };
    await app.showResult();
    app.interpreter.interpret = originalInterpret;

    const lock = document.querySelector('.rate-limit');
    const response = {
      aiCalls,
      lockVisible: !!lock && getComputedStyle(lock).display !== 'none',
      message: lock?.innerText || '',
      quotaUsed: app.rateLimiter.getUsed(),
      quotaLimit: app.rateLimiter.dailyLimit,
      kofiHref: lock?.querySelector('.rate-limit__kofi')?.getAttribute('href') || '',
      tomorrowButton: !!lock?.querySelector('.rate-limit__tomorrow'),
    };
    localStorage.removeItem(storageKey);
    return response;
  });

  const pass = result.aiCalls === 0
    && result.lockVisible
    && result.quotaUsed === 3
    && result.quotaLimit === 3
    && result.message.includes('3')
    && result.kofiHref === 'https://ko-fi.com/corewise'
    && result.tomorrowButton;
  return { pass, result };
}
