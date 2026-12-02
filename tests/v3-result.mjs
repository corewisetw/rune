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

  // 點開始 → 進石頭階段
  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.v3Controller.state = 'VIDEO_A'
    window.v3Controller._startStonePhase()
  });
  await page.waitForTimeout(2500);

  // 選 3 顆 + 觸發系統石頭
  await page.evaluate(() => {
    const ctrl = window.v3Controller
    ctrl._onStoneSelected(0, 'assets/stones/rune-01-fehu.webp')
    ctrl._onStoneSelected(1, 'assets/stones/rune-05-raidho.webp')
    ctrl._onStoneSelected(2, 'assets/stones/rune-10-nauthiz.webp')
  });
  await page.waitForTimeout(500);

  // 整體槽應在感應中
  const slot3Sensing = await page.evaluate(() => {
    const s = document.querySelector('[data-slot="3"]')
    return s && s.classList.contains('v3-picked__item--sensing')
  });

  await page.screenshot({ path: SHOT + 'system-stone-sensing.png' });
  await page.waitForTimeout(2500); // 等感應完成 + 轉場

  // 強制跳到結果頁（繞過淡出等待）
  await page.evaluate(() => {
    window.v3Controller.state = 'STONES'
    window.v3Controller._setupSession()
    // 顯示結果頁
    document.getElementById('resultPage').classList.add('v3-result-ready')
    window.RuneApp.showResult()
  });
  await page.waitForTimeout(2000);

  // 渲染石頭
  await page.evaluate(() => window.v3Controller._renderResultStones());
  await page.waitForTimeout(500);

  // 驗證 v3-spread 存在
  const spreadExists = await page.evaluate(() => {
    return document.querySelector('.v3-spread') !== null
  });

  // 驗證 4 顆石頭圖片
  const stoneCount = await page.evaluate(() =>
    document.querySelectorAll('.v3-spread__stone-img').length
  );

  // 驗證位置標籤
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('.v3-spread__position')].map(el => el.textContent)
  );

  // 四陣 session type
  const sessionType = await page.evaluate(() =>
    window.RuneApp?.currentSession?.type
  );

  await page.screenshot({ path: SHOT + 'result-stones.png' });

  const pass = spreadExists && stoneCount === 4 &&
               labels.includes('過去') && labels.includes('整體') &&
               sessionType === 'four-runes';

  return { spreadExists, stoneCount, labels, sessionType, slot3Sensing,
           errors: errors.slice(0,3), pass }
}
