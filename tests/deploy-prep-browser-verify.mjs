async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const failures = [];
  await page.route(`${PORT}/rune/**`, async route => {
    const target = new URL(route.request().url());
    target.pathname = target.pathname.replace(/^\/rune(?=\/|$)/, '') || '/';
    const response = await route.fetch({ url: target.href });
    await route.fulfill({ response });
  });
  page.on('pageerror', error => failures.push(`pageerror: ${error.name}: ${error.message} ${String(error.stack || '')}`));
  page.on('console', message => {
    if (message.type() === 'error') failures.push(`console: ${message.text()}`);
  });
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText || 'unknown';
    if (request.url().startsWith(PORT) && reason !== 'net::ERR_ABORTED') {
      failures.push(`requestfailed: ${request.url()} (${reason})`);
    }
  });
  page.on('response', response => {
    if (response.url().startsWith(PORT) && response.status() >= 400) {
      failures.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });

  await page.goto(PORT + '/rune/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#startBtn', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  const app = await page.evaluate(() => ({
    title: document.title,
    base: document.querySelector('base')?.href,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
    ogImage: document.querySelector('meta[property="og:image"]')?.content,
    ogImageType: document.querySelector('meta[property="og:image:type"]')?.content,
    ogImageWidth: document.querySelector('meta[property="og:image:width"]')?.content,
    ogImageHeight: document.querySelector('meta[property="og:image:height"]')?.content,
    startVisible: !!document.querySelector('#startBtn') && getComputedStyle(document.querySelector('#startBtn')).display !== 'none',
  }));

  const assets = await page.evaluate(async paths => Promise.all(paths.map(async path => {
    const response = await fetch(path);
    return { path, status: response.status, contentType: response.headers.get('content-type') };
  })), [
    '/rune/assets/icons/transparent-symbol/bindrune-gold-512x512.png',
    '/rune/assets/icons/apple-touch-icon.png',
    '/rune/assets/og-image/og-image-square-1200x1200.jpg',
  ]);
  const ogImageDimensions = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/rune/assets/og-image/og-image-square-1200x1200.jpg';
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  });

  await page.goto(PORT + '/rune/runes/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.rune-card', { timeout: 5000 });
  const runeIndexFavicon = await page.locator('link[rel="icon"]').getAttribute('href');
  const firstRuneHref = await page.locator('.rune-card').first().getAttribute('href');
  await page.locator('.rune-card').first().click();
  await page.waitForURL('**/rune/runes/fehu.html', { timeout: 5000 });
  const rune = await page.evaluate(() => ({
    title: document.title,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
    homeHref: document.querySelector('.nav__logo')?.getAttribute('href'),
  }));

  const pass = app.title.includes('盧恩符石占卜')
    && app.base === PORT + '/rune/'
    && app.canonical === 'https://corewise.me/rune/'
    && app.favicon === 'favicon.ico'
    && app.ogImage === 'https://corewise.me/rune/assets/og-image/og-image-square-1200x1200.jpg'
    && app.ogImageType === 'image/jpeg'
    && app.ogImageWidth === '1200'
    && app.ogImageHeight === '1200'
    && app.startVisible
    && runeIndexFavicon === '/rune/assets/icons/transparent-symbol/bindrune-gold-512x512.png'
    && firstRuneHref === './fehu.html'
    && rune.canonical === 'https://corewise.me/rune/runes/fehu.html'
    && rune.favicon === '/rune/assets/icons/transparent-symbol/bindrune-gold-512x512.png'
    && rune.homeHref === '/rune/'
    && assets.every(asset => asset.status === 200)
    && assets.at(-1)?.contentType === 'image/jpeg'
    && ogImageDimensions.width === 1200
    && ogImageDimensions.height === 1200
    && failures.length === 0;

  return { pass, app, assets, ogImageDimensions, runeIndexFavicon, firstRuneHref, rune, failures };
}
