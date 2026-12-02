async (page) => {
  const PORT = 'http://localhost:8024';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);

  // 點開始
  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  await page.waitForTimeout(500);

  // 強制進入石頭階段
  await page.evaluate(() => {
    window.v3Controller.state = 'VIDEO_A'
    window.v3Controller._startStonePhase()
  });
  await page.waitForTimeout(2500); // 等圖片載入 + 石頭出現

  await page.screenshot({ path: SHOT + 'before-click.png' });

  // 確認 IDLE 在 video-mode 後不擋點擊
  const idlePointerEvents = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return window.getComputedStyle(el).pointerEvents
  });

  // 嘗試在石頭 canvas 上點擊各個位置，找到石頭
  const stonePickedViaClick = await page.evaluate(async () => {
    const cv = document.getElementById('v3-stone-cvs')
    const ctrl = window.v3Controller
    if (!ctrl || !ctrl._stoneFx) return false

    // 直接模擬 _tryPick 在已有石頭的位置
    const fx = ctrl._stoneFx
    if (fx._stones.length === 0) return false

    // 找第一顆存活的石頭並嘗試點擊
    const s = fx._stones.find(s => !s.dead && !s.selecting)
    if (!s) return false

    const prevSelected = fx._selected
    fx._tryPick(s.x, s.y)  // 直接在石頭中心點擊
    return fx._selected > prevSelected  // 有沒有增加選取數
  });

  await page.waitForTimeout(400);
  const countAfter = await page.evaluate(() =>
    parseInt(document.getElementById('v3-count').textContent))

  await page.screenshot({ path: SHOT + 'after-click.png' });

  // 確認 slot 是否有圖片
  const slotHasImg = await page.evaluate(() => {
    const img = document.getElementById('v3-slot-img-0')
    return !!(img && img.src && img.src.length > 10)
  });

  const pass = idlePointerEvents === 'none' && stonePickedViaClick && countAfter >= 1 && slotHasImg
  return {
    idlePointerEvents,   // 應為 'none'（不擋石頭點擊）
    stonePickedViaClick, // 石頭被 tryPick 命中
    countAfter,          // 計數增加
    slotHasImg,          // 槽位有圖片
    errors: errors.slice(0,3), pass
  }
}
