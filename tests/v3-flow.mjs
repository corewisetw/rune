async (page) => {
  const PORT = 'http://localhost:8024';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);

  // ── A. IDLE 初始狀態
  const idleOk = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !!(el && el.classList.contains('v3-stage--active'))
  });

  // ── B. 點「進入靜心」（現在是 div，用 evaluate 觸發）
  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  // 新流程：300ms 漣漣 + 400ms 黑幕 + 500ms 淡出 = ~1200ms
  await page.waitForTimeout(1400);

  // 新設計：IDLE 變透明（video-mode）
  const idleVideoMode = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !!(el && el.classList.contains('v3-idle--video-mode'))
  });
  const actionsHidden = await page.evaluate(() => {
    // entry overlay 空消（gone 類別已加）
    const ov = document.getElementById('v3-entry-overlay');
    return !ov || ov.classList.contains('v3-entry-overlay--gone');
  });

  await page.screenshot({ path: SHOT + 'after-start-click.png' });

  // ── C. 強制觸發石頭階段
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    if (window.v3Controller && window.v3Controller.state !== 'STONES') {
      window.v3Controller._startStonePhase()
    }
  });
  await page.waitForTimeout(1500);

  const stonesActive = await page.evaluate(() => {
    const el = document.getElementById('v3-stones');
    return !!(el && el.classList.contains('v3-stage--active'))
  });

  await page.screenshot({ path: SHOT + 'stone-stage.png' });

  // ── D. Canvas 存在且有尺寸
  const stoneCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-stone-cvs');
    return !!(cv && cv.width > 0 && cv.height > 0)
  });
  const starCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-star-cvs');
    return !!(cv && cv.width > 0)
  });
  // LightBurstCanvas 也存在
  const burstCvsOk = await page.evaluate(() => !!document.getElementById('v3-burst-cvs'));

  // ── E. 模擬選 3 顆（新 callback signature: idx, imgSrc）
  await page.evaluate(() => {
    if (!window.v3Controller) return
    window.v3Controller._onStoneSelected(0, 'assets/stones/rune-01-fehu.webp')
    window.v3Controller._onStoneSelected(1, 'assets/stones/rune-05-raidho.webp')
    window.v3Controller._onStoneSelected(2, 'assets/stones/rune-10-nauthiz.webp')
  });
  await page.waitForTimeout(400);

  const countOk = await page.evaluate(() => {
    const el = document.getElementById('v3-count');
    return el && el.textContent === '3'
  });
  // 新 class 是 v3-picked__item--filled
  const slot0Filled = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="0"]');
    return s && s.classList.contains('v3-picked__item--filled')
  });
  const slot2Filled = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="2"]');
    return s && s.classList.contains('v3-picked__item--filled')
  });
  // 圖片 src 有被設定
  const imgSrcOk = await page.evaluate(() => {
    const img = document.getElementById('v3-slot-img-0');
    return !!(img && img.src.includes('rune'))
  });

  await page.screenshot({ path: SHOT + 'stones-selected.png' });

  const pass = idleOk && idleVideoMode && stonesActive &&
               stoneCvsOk && starCvsOk && burstCvsOk &&
               countOk && slot0Filled && slot2Filled && imgSrcOk;
  return {
    idleOk, idleVideoMode, actionsHidden, stonesActive,
    stoneCvsOk, starCvsOk, burstCvsOk,
    countOk, slot0Filled, slot2Filled, imgSrcOk,
    errors: errors.slice(0, 5), pass
  }
}
