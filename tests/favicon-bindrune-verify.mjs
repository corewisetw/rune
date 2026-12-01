async (page) => {
  const PORT = 'http://localhost:8000';
  const expectedIcon = 'assets/icons/transparent-symbol/bindrune-gold-512x512.png';
  const errors = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('pageerror', error => errors.push(error.message));

  const pages = [];
  const readPageIcon = async path => {
    const response = await page.goto(PORT + path, { waitUntil: 'domcontentloaded' });
    const iconLink = page.locator('link[rel="icon"]');
    return {
      path,
      status: response?.status(),
      icon: await iconLink.count() ? await iconLink.getAttribute('href') : null,
    };
  };

  pages.push(await readPageIcon('/'));
  let runeIndex;
  let sitePrefix = '';
  for (const candidate of ['/rune/runes/', '/rune/runes/index.html', '/runes/', '/runes/index.html']) {
    const result = await readPageIcon(candidate);
    if (result.status === 200) {
      runeIndex = result;
      sitePrefix = candidate.startsWith('/rune/') ? '/rune' : '';
      break;
    }
  }
  runeIndex ||= { path: null, status: 0, icon: null };
  pages.push(runeIndex, await readPageIcon(`${sitePrefix}/runes/fehu.html`));

  const assetPath = `${sitePrefix}/${expectedIcon}`.replace('//', '/');
  const assetStatus = await page.evaluate(async path => (await fetch(path)).status, assetPath);
  const pass = pages.length === 3
    && pages[0].icon === expectedIcon
    && pages[0].status === 200
    && pages.slice(1).every(({ status, icon }) =>
      status === 200 && icon === '/rune/' + expectedIcon)
    && assetStatus === 200
    && errors.length === 0;

  return { pass, pages, assetStatus, errors };
}
