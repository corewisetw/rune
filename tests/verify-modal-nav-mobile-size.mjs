// Verify mobile modal navigation arrows are smaller while retaining a usable touch target.
async (page) => {
  const PORT = 'http://localhost:8020';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PORT + '/index.html', { waitUntil: 'domcontentloaded' });

  const mobile = await page.locator('#runeMeaningPrev').evaluate(el => {
    const style = getComputedStyle(el);
    return { width: style.width, height: style.height, fontSize: style.fontSize };
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  const desktop = await page.locator('#runeMeaningPrev').evaluate(el => {
    const style = getComputedStyle(el);
    return { width: style.width, height: style.height, fontSize: style.fontSize };
  });

  const pass = mobile.width === '44px' && mobile.height === '48px' &&
    desktop.width === '48px' && desktop.height === '56px';
  return { mobile, desktop, pass };
}
