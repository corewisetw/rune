async (page) => {
  const PORT = 'http://localhost:8000';
  const expectedIcon = 'assets/icons/transparent-symbol/bindrune-gold-512x512.png';
  const errors = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('pageerror', error => errors.push(error.message));

  const pages = [];
  for (const path of ['/', '/runes/', '/runes/fehu.html']) {
    await page.goto(PORT + path, { waitUntil: 'domcontentloaded' });
    pages.push({
      path,
      icon: await page.locator('link[rel="icon"]').getAttribute('href'),
    });
  }

  const assetStatus = await page.evaluate(async icon =>
    (await fetch('/' + icon)).status,
  expectedIcon);
  const pass = pages.length === 3
    && pages.every(({ icon }) => icon === expectedIcon || icon === '/rune/' + expectedIcon)
    && assetStatus === 200
    && errors.length === 0;

  return { pass, pages, assetStatus, errors };
}
