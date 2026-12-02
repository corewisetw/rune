// Ensure the app's relative assets resolve beneath its production /rune/ path.
async (page) => {
  const PORT = 'http://localhost:8009';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/rune/', { waitUntil: 'domcontentloaded' });

  const paths = await page.evaluate(() => ({
    base: document.querySelector('base')?.getAttribute('href'),
    stylesheet: new URL(document.querySelector('link[rel="stylesheet"]').getAttribute('href'), document.baseURI).pathname,
    favicon: new URL(document.querySelector('link[rel="icon"]').getAttribute('href'), document.baseURI).pathname,
    manifest: new URL(document.querySelector('link[rel="manifest"]').getAttribute('href'), document.baseURI).pathname,
  }));

  const pass = paths.base === '/rune/' &&
    paths.stylesheet === '/rune/css/main.css' &&
    paths.favicon.startsWith('/rune/') &&
    paths.manifest === '/rune/site.webmanifest';
  return { ...paths, pass };
}
