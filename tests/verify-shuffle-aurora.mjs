// tests/verify-shuffle-aurora.mjs
// 驗證：洗牌期間 aurora canvas z-index 升到 9998，shuffle canvas 無背景色
// 跑法：node pool-run.mjs tests/verify-shuffle-aurora.mjs
async (page) => {
  const PORT  = 'http://localhost:8000';
  const SHOT1 = 'D:/HAN/web/rune-divination/tests/shots/shuffle-aurora-mid.png';
  const SHOT2 = 'D:/HAN/web/rune-divination/tests/shots/shuffle-aurora-after.png';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);

  // 點開始 → 洗牌開始
  await page.click('#startBtn');
  await page.waitForTimeout(400); // 等洗牌 canvas 出現

  // 驗證洗牌中 aurora z-index 升高
  const auroraZDuring = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    // 找 z-index = 9998 的 canvas（aurora 拉高後）
    const aurora = canvases.find(c => c.style.zIndex === '9998');
    return aurora ? aurora.style.zIndex : null;
  });

  // 驗 shuffle canvas 無背景色
  const shuffleBg = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    const shuffle = canvases.find(c => c.style.zIndex === '9999');
    return shuffle ? shuffle.style.backgroundColor : 'canvas-not-found';
  });

  await page.screenshot({ path: SHOT1 });

  // 等洗牌結束（≈ 5 秒），aurora 應回到 -1
  await page.waitForTimeout(5500);

  const auroraZAfter = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    const aurora = canvases.find(c => parseInt(c.style.zIndex) === -1);
    return aurora ? aurora.style.zIndex : null;
  });

  await page.screenshot({ path: SHOT2 });

  const noErrors = errors.length === 0;
  return {
    auroraElevatedDuringShuffle: auroraZDuring === '9998',
    shuffleCanvasNoBg: shuffleBg === '' || shuffleBg === 'rgba(0, 0, 0, 0)' || shuffleBg === 'transparent',
    auroraRestoredAfter: auroraZAfter === '-1',
    noJsErrors: noErrors,
    jsErrors: errors,
    pass: auroraZDuring === '9998' && auroraZAfter === '-1' && noErrors
  }
}
