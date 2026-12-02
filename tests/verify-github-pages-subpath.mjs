// Regression test: relative app resources must work when deployed at /rune/.
// The route shim maps /rune/* back to the local dev server root while keeping
// the browser URL under /rune/, matching GitHub Pages' project-site layout.
async (page) => {
  const PORT = 'http://localhost:8009';
  const errors = [];
  const badResponses = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.route(`${PORT}/rune/**`, async route => {
    const target = new URL(route.request().url());
    target.pathname = target.pathname.replace(/^\/rune(?=\/|$)/, '') || '/';
    const response = await route.fetch({ url: target.href });
    await route.fulfill({ response });
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) badResponses.push({ status: response.status(), url: response.url() });
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PORT + '/rune/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);
  const desktop = await page.evaluate(async () => {
    const css = Array.from(document.styleSheets).find(sheet => sheet.href?.endsWith('/rune/css/main.css'));
    const service = window.RuneApp?.stoneAssets;
    const imageUrls = service ? [service.getBackUrl(), service.getFrontUrl(1)] : [];
    const imagesLoaded = await Promise.all(imageUrls.map(url => fetch(url).then(response => response.ok).catch(() => false)));
    return {
      base: document.baseURI,
      stylesheet: css?.href || null,
      cssRuleCount: css ? css.cssRules.length : 0,
      appLoaded: Boolean(service),
      imageUrls,
      imagesLoaded,
      bodyWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth,
    };
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const mobile = await page.evaluate(() => ({
    bodyWidth: document.documentElement.scrollWidth,
    viewportWidth: innerWidth,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
  }));

  const pass = desktop.base === PORT + '/rune/'
    && Boolean(desktop.stylesheet)
    && desktop.cssRuleCount > 0
    && desktop.appLoaded
    && desktop.imagesLoaded.length === 2
    && desktop.imagesLoaded.every(Boolean)
    && desktop.bodyWidth <= desktop.viewportWidth + 1
    && !mobile.horizontalOverflow
    && errors.length === 0
    && badResponses.length === 0;

  return { pass, desktop, mobile, errors, badResponses };
}
