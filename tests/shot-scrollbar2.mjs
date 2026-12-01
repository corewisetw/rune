async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // 符石含義 modal（內容會 overflow）
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(1000);
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(600);

  // 滾動 body 一下，讓滾軸顯示出來
  await page.evaluate(() => {
    const body = document.getElementById('runeMeaningBody');
    if (body) body.scrollTop = 50;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: SHOT + 'scrollbar2-rune.png' });

  // 滾回頂部
  await page.evaluate(() => {
    const body = document.getElementById('runeMeaningBody');
    if (body) body.scrollTop = 0;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: SHOT + 'scrollbar2-rune-top.png' });

  // 確認 overflow 狀態
  const overflowInfo = await page.evaluate(() => {
    const body = document.getElementById('runeMeaningBody');
    return body ? {
      scrollHeight: body.scrollHeight,
      clientHeight: body.clientHeight,
      overflows: body.scrollHeight > body.clientHeight,
    } : null;
  });

  return { overflowInfo }
}
