// tests/verify-ai-interpretation-toggle.mjs
// 偵測目標：開關只控制 AI API；關閉仍顯示符石牌義且歷史頁隱藏 AI 閘門，開啟才呼叫 AI。
// 跑法：node pool-run.mjs tests/verify-ai-interpretation-toggle.mjs
async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 320, height: 740 });
  let configAiEnabled = false;
  await page.route('**/js/config/app-config.js', async route => {
    const response = await route.fetch();
    let body = await response.text();
    if (configAiEnabled) body = body.replace("const llmWorkerUrl = '';", "const llmWorkerUrl = 'https://mock-worker.example';");
    await route.fulfill({ response, body });
  });

  const apiRequests = [];
  const pageErrors = [];
  page.on('request', request => {
    if (/\/api\/(?:interpret|math-interpret)/.test(request.url())) apiRequests.push(request.url());
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem('rune_divination_language', 'zh-TW');
      localStorage.removeItem('rune_ai_interpretation_enabled');
      localStorage.removeItem('rune_quota');
      sessionStorage.removeItem('rune_last_result');
    } catch {}
  });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.DivinationSession);
  // This script verifies the legacy result-pane AI switch beneath the V3 overlay.
  await page.evaluate(() => { if (document.getElementById('v3-shell')) document.getElementById('v3-shell').style.display = 'none'; });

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
    title: document.getElementById('interpretationTitle')?.textContent,
    configEnabled: window.RUNE_CONFIG.features.aiInterpretationEnabled,
    toggleHidden: document.querySelector('.ai-interpretation-toggle')?.hidden,
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    toggleWidth: document.querySelector('.ai-interpretation-toggle')?.getBoundingClientRect().width || 0,
    message: document.getElementById('interpretationContent')?.textContent || '',
    interpreterLoaded: !!window.RuneApp.interpreter,
    quotaServiceLoaded: !!window.RuneApp.rateLimiter,
  }));

  const historyOffState = await page.evaluate(() => {
    const app = window.RuneApp;
    const record = {
      id: 'history-ai-off-static-test',
      type: 'four-runes',
      category: 'general',
      timestamp: new Date().toISOString(),
      selectedRunes: [],
      interpretation: '<p>歷史靜態牌義保留</p>',
      isStaticInterp: true,
    };
    const checkGate = (available, enabled) => {
      app.aiInterpretationAvailable = available;
      app.aiInterpretationEnabled = enabled;
      app.historyDrawer.open();
      app.showHistoryDetail(record);
      const detail = document.getElementById('historyDetail');
      return {
        gateCount: detail.querySelectorAll('.interp-ai-gate').length,
        titleVisible: detail.textContent.includes('AI 智慧解讀（含總體建議、建議與行動）'),
        unlockCount: detail.querySelectorAll('#hdAiUnlockBtn').length,
        savedMeaningVisible: detail.textContent.includes('歷史靜態牌義保留'),
      };
    };
    const aiOn = checkGate(true, true);
    const configOff = checkGate(false, false);
    const userToggleOff = checkGate(true, false);
    app.historyDrawer.showList();
    app.modal.hide('historyModal');
    return { aiOn, configOff, userToggleOff };
  });

  const fourRuneState = await page.evaluate(async () => {
    const app = window.RuneApp;
    const session = new DivinationSession('four-runes', 'love');
    const runes = [
      { id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '財富', detail: '豐盛' },
      { id: 'uruz', symbol: 'ᚢ', name: 'Uruz', chineseName: '野牛', detail: '力量牌義' },
      { id: 'tiwaz', symbol: 'ᛏ', name: 'Tiwaz', chineseName: '戰神', detail: '勇氣牌義' },
      { id: 'berkano', symbol: 'ᛒ', name: 'Berkano', chineseName: '樺樹', detail: '成長牌義' },
    ];
    const layoutPositions = ['top', 'left', 'center', 'right'];
    runes.forEach((rune, index) => {
      const card = new RuneCard({
        ...rune,
        meaning: rune.detail,
        keywords: [],
        upright: { short: rune.detail, detailed: rune.detail },
        reversed: { short: `逆位${rune.detail}`, detailed: `逆位${rune.detail}` },
      });
      session.addRune(card);
      card.setPosition(layoutPositions[index]);
    });
    app.currentSession = session;
    await app.showResult();
    const message = document.getElementById('interpretationContent')?.textContent || '';
    return {
      title: document.getElementById('interpretationTitle')?.textContent,
      message,
      labelOrder: ['過去影響', '當下狀況', '未來趨勢', '總體建議'].map(label => message.indexOf(label)),
    };
  });

  await page.evaluate(() => {
    const app = window.RuneApp;
    // 模擬將 app-config.js 的全域開關切成 true，驗證頁面內偏好開關。
    app.aiInterpretationAvailable = true;
    app.aiInterpretationEnabled = false;
    app._syncAIInterpretationToggle();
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
    title: document.getElementById('interpretationTitle')?.textContent,
    storedPreference: localStorage.getItem('rune_ai_interpretation_enabled'),
    preferenceReadBack: window.RuneApp._loadAIInterpretationPreference(),
    calls: window.__aiToggleInterpretCalls,
  }));

  await page.locator('.ai-interpretation-toggle').click();
  const disabledAgain = await page.evaluate(() => ({
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    title: document.getElementById('interpretationTitle')?.textContent,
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
    title: document.getElementById('interpretationTitle')?.textContent,
    message: document.getElementById('interpretationContent')?.textContent || '',
    consumeCalls: window.__aiToggleConsumeCalls,
    requestAborted: window.__aiToggleRequestSignal?.aborted,
  }));

  configAiEnabled = true;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.RUNE_CONFIG);
  await page.evaluate(async () => {
    const app = window.RuneApp;
    const session = new DivinationSession('single-rune', 'love');
    session.addRune(new RuneCard({
      id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '費胡', meaning: '財富',
      keywords: [], upright: { short: '豐盛', detailed: '豐盛' },
      reversed: { short: '謹慎', detailed: '謹慎' },
    }));
    app.currentSession = session;
    window.__configEnabledInterpretCalls = 0;
    app.interpreter = { interpret: async () => { window.__configEnabledInterpretCalls += 1; return '<p>config 開啟時的 AI 解讀</p>'; } };
    app.rateLimiter = { isExceeded: () => false, consume: () => {}, getResetCountdown: () => '' };
    await app.showResult();
  });
  const configOnState = await page.evaluate(() => ({
    configEnabled: window.RUNE_CONFIG.features.aiInterpretationEnabled,
    available: window.RuneApp.aiInterpretationAvailable,
    enabled: window.RuneApp.aiInterpretationEnabled,
    checked: document.getElementById('aiInterpretationToggle')?.checked,
    toggleHidden: document.querySelector('.ai-interpretation-toggle')?.hidden,
    title: document.getElementById('interpretationTitle')?.textContent,
    calls: window.__configEnabledInterpretCalls,
  }));

  const pass = defaultState.checked === false
    && defaultState.status === '已關閉'
    && defaultState.configEnabled === false
    && defaultState.toggleHidden === true
    && defaultState.documentWidth <= defaultState.viewportWidth
    && defaultState.toggleWidth === 0
    && defaultState.title === '符石牌義'
    && defaultState.message.includes('符石指引——財富')
    && defaultState.message.includes('豐盛')
    && !defaultState.message.includes('功能目前')
    && !defaultState.interpreterLoaded
    && !defaultState.quotaServiceLoaded
    && historyOffState.aiOn.gateCount === 1
    && historyOffState.aiOn.titleVisible
    && historyOffState.aiOn.unlockCount === 1
    && historyOffState.aiOn.savedMeaningVisible
    && historyOffState.configOff.gateCount === 0
    && !historyOffState.configOff.titleVisible
    && historyOffState.configOff.unlockCount === 0
    && historyOffState.configOff.savedMeaningVisible
    && historyOffState.userToggleOff.gateCount === 0
    && !historyOffState.userToggleOff.titleVisible
    && historyOffState.userToggleOff.unlockCount === 0
    && historyOffState.userToggleOff.savedMeaningVisible
    && fourRuneState.title === '符石牌義'
    && fourRuneState.labelOrder.every((index, position, order) =>
      index >= 0 && (position === 0 || index > order[position - 1])
    )
    && fourRuneState.message.includes('過去影響——野牛 - 正位')
    && fourRuneState.message.includes('當下狀況——戰神 - 正位')
    && fourRuneState.message.includes('未來趨勢——樺樹 - 正位')
    && fourRuneState.message.includes('總體建議——財富 - 正位')
    && fourRuneState.message.includes('豐盛')
    && fourRuneState.message.includes('野牛般的原始生命力')
    && fourRuneState.message.includes('戰神提爾的勇氣')
    && fourRuneState.message.includes('樺樹的新生')
    && enabledState.checked === true
    && enabledState.status === '已開啟'
    && enabledState.title === 'AI 智慧解讀'
    && enabledState.storedPreference === 'true'
    && enabledState.preferenceReadBack === true
    && enabledState.calls === 1
    && disabledAgain.checked === false
    && disabledAgain.title === '符石牌義'
    && disabledAgain.message.includes('豐盛')
    && !disabledAgain.message.includes('功能目前')
    && disabledAgain.storedPreference === 'false'
    && cancelledState.checked === false
    && cancelledState.title === '符石牌義'
    && cancelledState.message.includes('豐盛')
    && !cancelledState.message.includes('功能目前')
    && !cancelledState.message.includes('晚到解讀')
    && cancelledState.consumeCalls === 0
    && cancelledState.requestAborted === true
    && configOnState.configEnabled === true
    && configOnState.available === true
    && configOnState.enabled === true
    && configOnState.checked === true
    && configOnState.toggleHidden === false
    && configOnState.title === 'AI 智慧解讀'
    && configOnState.calls === 1
    && apiRequests.length === 0
    && pageErrors.length === 0;

  return { defaultState, historyOffState, fourRuneState, enabledState, disabledAgain, cancelledState, configOnState, apiRequests, pageErrors, pass };
}
