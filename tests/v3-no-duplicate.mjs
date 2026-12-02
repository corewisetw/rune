async (page) => {
  const PORT = 'http://localhost:8024';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);

  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.v3Controller.state = 'VIDEO_A';
    window.v3Controller._startStonePhase();
  });
  await page.waitForTimeout(2500);

  // 在單一 evaluate 中同步執行（避免 RAF interval 插隊）
  const result = await page.evaluate(() => {
    const fx = window.v3Controller._stoneFx;
    if (!fx || fx._imgPool.length === 0) return { pass: false, reason: 'no fx or pool' };

    // 暫停生成
    fx._stopSpawn();

    // 強制放入 3 顆相同圖片的石頭
    const img = fx._imgPool[0];
    const imgSrc = img.src;
    fx._stones = [];
    for (let i = 0; i < 3; i++) {
      fx._stones.push({
        x: 200 + i * 100, y: 400,
        vx: 0, vy: 1, rot: 0, rotV: 0,
        drawW: 100, drawH: 100,
        img, imgSrc,
        isUpright: true,
        hovered: false, selecting: false, selStart: 0, dead: false,
        dying: false, dieStart: 0
      });
    }

    // 點中間那顆
    fx._tryPick(300, 400);

    // 立即檢查（同步，RAF 還沒跑）
    const selecting  = fx._stones.filter(s => s.selecting).length;
    // 現在同圖石頭改為 dying（淡出）而非直接 dead
    const dyingNow   = fx._stones.filter(s => s.dying && !s.selecting).length;
    const usedHasSrc = fx._usedSrcs.has(imgSrc);

    return { selecting, dyingNow, usedHasSrc,
             total: fx._stones.length,
             pass: selecting === 1 && dyingNow === 2 && usedHasSrc }
  });

  return result
}
