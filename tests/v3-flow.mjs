// tests/v3-flow.mjs
// 驗證：v3 沉浸式完整流程 — IDLE → 點擊 → 石頭選取
// 適配新 IDLE（純CSS浮框，無 ripple canvas / entry-overlay / video-mode）
// 跑法：node pool-run.mjs tests/v3-flow.mjs
async (page) => {
  const PORT = 'http://localhost:8024';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  // ── A. IDLE 初始狀態：浮框可見、按鈕可點
  const idleOk = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !!(el && el.classList.contains('v3-stage--active'));
  });
  // 新 IDLE：呼吸框按鈕
  const floatBoxOk = await page.evaluate(() =>
    !!(document.querySelector('#v3-idle .v3-breathing') &&
       document.querySelector('#v3-idle .v3-breathing__frame'))
  );
  const startBtnOk = await page.isVisible('#v3-start-btn');

  // ── B. 點「開始占卜」
  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  // 等 fadeIn(150) + fadeOut(300) + 影片嘗試播放 → fallback 到 STARFIELD 狀態
  await page.waitForTimeout(1500);

  // IDLE 應已淡出（不再是 active）
  const idleGone = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !el.classList.contains('v3-stage--active');
  });

  await page.screenshot({ path: SHOT + 'after-start-click.png' });

  // ── C. 強制跳入石頭階段（state 可能在 STARFIELD 等待計時）
  await page.evaluate(() => {
    const ctrl = window.v3Controller;
    if (!ctrl) return;
    if (ctrl.state !== 'STONES') {
      // 允許從 STARFIELD 直接進石頭（_startStonePhase 現在支援此路徑）
      if (!['STONES', 'STONES_ENTER'].includes(ctrl.state)) {
        ctrl.state = 'STONES_ENTER';
      }
      ctrl._startStonePhase();
    }
  });
  await page.waitForTimeout(1500);

  const stonesActive = await page.evaluate(() => {
    const el = document.getElementById('v3-stones');
    return !!(el && el.classList.contains('v3-stage--active'));
  });

  await page.screenshot({ path: SHOT + 'stone-stage.png' });

  // ── D. Canvas 存在且有尺寸
  const stoneCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-stone-cvs');
    return !!(cv && cv.width > 0 && cv.height > 0);
  });
  const starCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-star-cvs');
    return !!(cv && cv.width > 0);
  });
  const burstCvsOk = await page.evaluate(() => !!document.getElementById('v3-burst-cvs'));

  // ── E. 模擬選 3 顆石頭
  await page.evaluate(() => {
    const ctrl = window.v3Controller;
    if (!ctrl) return;
    ctrl._onStoneSelected(0, 'assets/stones/rune-01-fehu.webp', 100, 200, true);
    ctrl._onStoneSelected(1, 'assets/stones/rune-05-raidho.webp', 200, 200, false);
    ctrl._onStoneSelected(2, 'assets/stones/rune-10-nauthiz.webp', 300, 200, true);
  });
  await page.waitForTimeout(400);

  const countOk = await page.evaluate(() => {
    const el = document.getElementById('v3-count');
    return el && el.textContent === '3';
  });
  const slot0Filled = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="0"]');
    return s && s.classList.contains('v3-picked__item--filled');
  });
  const slot2Filled = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="2"]');
    return s && s.classList.contains('v3-picked__item--filled');
  });
  const imgSrcOk = await page.evaluate(() => {
    const img = document.getElementById('v3-slot-img-0');
    return !!(img && img.src.includes('rune'));
  });

  await page.screenshot({ path: SHOT + 'stones-selected.png' });

  const pass = idleOk && floatBoxOk && startBtnOk && idleGone &&
               stonesActive && stoneCvsOk && starCvsOk && burstCvsOk &&
               countOk && slot0Filled && slot2Filled && imgSrcOk;

  return {
    idleOk, floatBoxOk, startBtnOk, idleGone,
    stonesActive, stoneCvsOk, starCvsOk, burstCvsOk,
    countOk, slot0Filled, slot2Filled, imgSrcOk,
    errors: errors.slice(0, 5), pass
  };
}
