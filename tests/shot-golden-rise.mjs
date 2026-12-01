async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });

  // 動畫各階段截圖（每張卡延遲 350ms，0.8x 速度約 1.9s）
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + 'golden-t400.png' });   // 開始浮現

  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'golden-t900.png' });   // 金光漫開中

  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'golden-t1500.png' });  // 後半段

  await page.waitForTimeout(1000);
  await page.screenshot({ path: SHOT + 'golden-t2500.png' });  // 動畫完成

  // 確認類別載入與無錯誤
  const classOk = await page.evaluate(() => typeof CardGoldenRiseCanvas !== 'undefined');

  return {
    CardGoldenRiseCanvas: classOk,
    jsErrors: errors,
    pass: classOk && errors.length === 0,
  }
}
