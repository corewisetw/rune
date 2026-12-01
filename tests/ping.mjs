async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const title = await page.title();
  const startOk = await page.locator('#startBtn').isVisible();
  const histOk  = await page.locator('#navHistoryBtn').isVisible();
  const introOk = await page.locator('#navIntroBtn').isVisible();
  return { title, startOk, histOk, introOk, jsErrors: errors }
}
