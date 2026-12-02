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

  // ── B. 點「開始占卜」
  await page.click('#v3-start-btn');
  await page.waitForTimeout(600);

  // idle 應消失
  const idleGone = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !(el && el.classList.contains('v3-stage--active'))
  });

  await page.screenshot({ path: SHOT + 'after-start-click.png' });

  // ── C. 強制觸發石頭階段（繞過影片，直接呼叫 controller）
  await page.waitForTimeout(1000);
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

  // ── D. 石頭 Canvas 存在且有尺寸
  const stoneCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-stone-cvs');
    return !!(cv && cv.width > 0 && cv.height > 0)
  });
  const starCvsOk = await page.evaluate(() => {
    const cv = document.getElementById('v3-star-cvs');
    return !!(cv && cv.width > 0)
  });

  // ── E. 模擬選 3 顆石頭（直接呼叫 controller callback）
  await page.evaluate(() => {
    if (!window.v3Controller) return
    window.v3Controller._onStoneSelected(0)
    window.v3Controller._onStoneSelected(1)
    window.v3Controller._onStoneSelected(2)
  });
  await page.waitForTimeout(500);

  const countOk = await page.evaluate(() => {
    const el = document.getElementById('v3-count');
    return el && el.textContent === '3'
  });
  const slot0 = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="0"]');
    return s && s.classList.contains('v3-slot--filled')
  });
  const slot2 = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="2"]');
    return s && s.classList.contains('v3-slot--filled')
  });

  await page.screenshot({ path: SHOT + 'stones-selected.png' });

  const pass = idleOk && idleGone && stonesActive && stoneCvsOk && starCvsOk &&
               countOk && slot0 && slot2;
  return {
    idleOk, idleGone, stonesActive, stoneCvsOk, starCvsOk,
    countOk, slot0, slot2,
    errors: errors.slice(0, 5), pass
  }
}
