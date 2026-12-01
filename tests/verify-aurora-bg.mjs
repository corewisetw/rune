// tests/verify-aurora-bg.mjs
// 偵測目標：確認北歐暗夜極光背景 AuroraNebulaCanvas 已正確載入並運作
// 跑法：node pool-run.mjs tests/verify-aurora-bg.mjs
async (page) => {
  const PORT = 'http://localhost:8000';
  const SHOT = 'D:/HAN/web/rune-divination/tests/shots/aurora-bg.png';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // 確認 AuroraNebulaCanvas 已掛到 window
  const hasClass = await page.evaluate(() => typeof window.AuroraNebulaCanvas === 'function');

  // 確認背景 canvas 存在
  const bgCanvasOk = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    return canvases.some(c => c.style.zIndex === '-1' || c.style.zIndex === '');
  });

  // 確認沒有 FloatingRunesCanvas（舊背景）
  const noOldClass = await page.evaluate(() => typeof window.FloatingRunesCanvas === 'undefined');

  await page.screenshot({ path: SHOT, fullPage: false });

  const noErrors = errors.length === 0;
  return {
    hasAuroraClass: hasClass,
    bgCanvasExists: bgCanvasOk,
    noOldFloatingRunes: noOldClass,
    noJsErrors: noErrors,
    jsErrors: errors,
    pass: hasClass && bgCanvasOk && noErrors
  }
}
