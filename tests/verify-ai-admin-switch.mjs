// 驗證 AI 管理開關設計：workerUrl 設定、客人預設 OFF、toggle 初始隱藏、_fetchWorkerConfig 存在
// 跑法：node pool-run.mjs .wt/feat-cloudflare-llm-gateway/tests/verify-ai-admin-switch.mjs
async (page) => {
  const PORT = 'http://localhost:8011';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/feat-cloudflare-llm-gateway/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // 1. app-config.js: workerUrl 是否正確設定
  const workerUrl = await page.evaluate(() => globalThis.RUNE_CONFIG?.llm?.workerUrl);
  const workerUrlOk = workerUrl === 'https://rune-ai.corewise-me.workers.dev';

  // 2. aiInterpretationEnabled 預設為 false（客人需手動開啟）
  const aiEnabled = await page.evaluate(() => globalThis.RuneApp?.aiInterpretationEnabled);
  const defaultOff = aiEnabled === false;

  // 3. AI toggle 控制區：初始應為 hidden（admin 尚未確認開啟前）
  const toggleHidden = await page.evaluate(() => {
    const ctrl = document.querySelector('.ai-interpretation-toggle');
    return ctrl ? ctrl.hidden : true;
  });

  // 4. _fetchWorkerConfig 方法存在
  const methodExists = await page.evaluate(() =>
    typeof globalThis.RuneApp?._fetchWorkerConfig === 'function'
  );

  // 5. aiInterpretationEnabled config 欄位驗證（Boolean(workerUrl) = true）
  const configEnabled = await page.evaluate(() => globalThis.RUNE_CONFIG?.features?.aiInterpretationEnabled);

  // 6. fetch 完成後：aiInterpretationAvailable 是否與 toggle 可見狀態一致
  const aiAvailable = await page.evaluate(() => globalThis.RuneApp?.aiInterpretationAvailable);
  const toggleVisible = !toggleHidden;
  const toggleConsistent = toggleVisible === (aiAvailable === true);

  await page.screenshot({ path: SHOT + 'ai-switch-verify.png' });

  return {
    workerUrlOk,       // workerUrl 設定正確
    defaultOff,        // 客人預設 OFF
    methodExists,      // _fetchWorkerConfig 存在
    configEnabled,     // app-config features.aiInterpretationEnabled = true
    aiAvailable,       // Worker 回傳的 enabled 狀態
    toggleVisible,     // 與 aiAvailable 一致即正確
    toggleConsistent,  // toggle 可見性 === aiAvailable
    pass: workerUrlOk && defaultOff && methodExists && configEnabled === true && toggleConsistent,
  };
}
