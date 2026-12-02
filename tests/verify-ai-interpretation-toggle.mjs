// tests/verify-ai-interpretation-toggle.mjs
// 偵測目標：AI 解讀預設關閉、不會載入/呼叫 AI；手動開啟才解讀，並可再次關閉。
// 跑法：node pool-run.mjs tests/verify-ai-interpretation-toggle.mjs
async (page) => {
  const PORT = 'http://localhost:8009';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 320, height: 740 });
  // 本機站點部署在 /，而正式 base href 指向 /rune/；測試時將資源路徑映射回 worktree 根目錄。
  await page.route('**/rune/**', route => {
    const url = new URL(route.request().url());
    url.pathname = url.pathname.replace(/^\/rune\//, '/');
    return route.continue({ url: url.href });
  });

  const apiRequests = [];
  const pageErrors = [];
  page.on('request', request => {
    if (/\/api\/(?:interpret|math-interpret)/.test(request.url())) apiRequests.push(request.url());
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.removeItem('rune_ai_interpretation_enabled');
      localStorage.removeItem('rune_quota');
      sessionStorage.removeItem('rune_last_result');
    } catch {}
  });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.DivinationSession);

  await page.evaluate(async () => {
    const app = window.RuneApp;
    const session = new DivinationSession('single-rune', 'love');
    session.addRune(new RuneCard({
      id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '費胡', meaning: '財富',
      keywords: [], upright: { short: '豐盛', detailed: '豐盛' },
      reversed: { short: '謹慎', detailed: '謹慎' },
    }));
    app.currentSession = session;
    await app.showResult();
  });

  const defaultState = await page.evaluate(() => ({
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    status: document.getElementById('aiInterpretationStatus')?.textContent,
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    toggleWidth: document.querySelector('.ai-interpretation-toggle')?.getBoundingClientRect().width || 0,
    message: document.getElementById('interpretationContent')?.textContent || '',
    interpreterLoaded: !!window.RuneApp.interpreter,
    quotaServiceLoaded: !!window.RuneApp.rateLimiter,
  }));

  await page.evaluate(() => {
    const app = window.RuneApp;
    window.__aiToggleInterpretCalls = 0;
    app.interpreter = {
      interpret: async () => {
        window.__aiToggleInterpretCalls += 1;
        return '<p>測試用 AI 解讀內容</p>';
      },
      getStaticInterpretation: () => '測試靜態解讀',
    };
    app.rateLimiter = {
      isExceeded: () => false,
      consume: () => {},
      getResetCountdown: () => '24 小時 0 分鐘 0 秒',
    };
  });
  await page.locator('.ai-interpretation-toggle').click();
  await page.waitForFunction(() =>
    document.getElementById('interpretationContent')?.textContent.includes('測試用 AI 解讀內容')
  );
  const enabledState = await page.evaluate(() => ({
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    status: document.getElementById('aiInterpretationStatus')?.textContent,
    storedPreference: localStorage.getItem('rune_ai_interpretation_enabled'),
    preferenceReadBack: window.RuneApp._loadAIInterpretationPreference(),
    calls: window.__aiToggleInterpretCalls,
  }));

  await page.locator('.ai-interpretation-toggle').click();
  const disabledAgain = await page.evaluate(() => ({
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    message: document.getElementById('interpretationContent')?.textContent || '',
    storedPreference: localStorage.getItem('rune_ai_interpretation_enabled'),
  }));

  await page.evaluate(() => {
    const app = window.RuneApp;
    app.currentSession.interpretation = null;
    window.__aiToggleConsumeCalls = 0;
    app.interpreter.interpret = (session, { signal }) => {
      window.__aiToggleRequestSignal = signal;
      return new Promise(resolve => {
        window.__aiTogglePendingResolve = resolve;
      });
    };
    app.rateLimiter.consume = () => { window.__aiToggleConsumeCalls += 1; };
  });
  await page.locator('.ai-interpretation-toggle').click();
  await page.waitForFunction(() => typeof window.__aiTogglePendingResolve === 'function');
  await page.locator('.ai-interpretation-toggle').click();
  await page.evaluate(() => window.__aiTogglePendingResolve('<p>不應顯示的晚到解讀</p>'));
  await page.waitForTimeout(50);
  const cancelledState = await page.evaluate(() => ({
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    message: document.getElementById('interpretationContent')?.textContent || '',
    consumeCalls: window.__aiToggleConsumeCalls,
    requestAborted: window.__aiToggleRequestSignal?.aborted,
  }));

  const pass = defaultState.checked === false
    && defaultState.status === '已關閉'
    && defaultState.documentWidth <= defaultState.viewportWidth
    && defaultState.toggleWidth > 0
    && defaultState.message.includes('AI 智慧解讀功能目前關閉')
    && !defaultState.interpreterLoaded
    && !defaultState.quotaServiceLoaded
    && enabledState.checked === true
    && enabledState.status === '已開啟'
    && enabledState.storedPreference === 'true'
    && enabledState.preferenceReadBack === true
    && enabledState.calls === 1
    && disabledAgain.checked === false
    && disabledAgain.message.includes('AI 智慧解讀功能目前關閉')
    && disabledAgain.storedPreference === 'false'
    && cancelledState.checked === false
    && cancelledState.message.includes('AI 智慧解讀功能目前關閉')
    && !cancelledState.message.includes('晚到解讀')
    && cancelledState.consumeCalls === 0
    && cancelledState.requestAborted === true
    && apiRequests.length === 0
    && pageErrors.length === 0;

  return { defaultState, enabledState, disabledAgain, cancelledState, apiRequests, pageErrors, pass };
}
