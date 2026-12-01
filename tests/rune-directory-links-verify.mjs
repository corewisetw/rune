async (page) => {
  const PORT = 'http://localhost:8011';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/runes/index.html');
  const directoryCount = await page.locator('.rune-card').count();
  const fehuHref = await page.locator('.rune-card[href$="/fehu.html"]').getAttribute('href');
  const wyrdHref = await page.locator('.rune-card[href$="/wyrd.html"]').getAttribute('href');

  await page.locator('.rune-card[href$="/fehu.html"]').click();
  await page.waitForURL('**/runes/fehu.html');
  const fehuLoaded = await page.locator('.orient-card--up').isVisible();

  await page.locator('.rune-chip[href="./wyrd.html"]').click();
  await page.waitForURL('**/runes/wyrd.html');
  await page.locator('.lang-btn[data-lang="en"]').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  await page.waitForTimeout(300);
  const wyrdTitle = await page.locator('h1').innerText();
  const wyrdPageText = await page.locator('body').innerText();
  const wyrdHasHistoricalContext = wyrdPageText.includes('modern addition')
    && wyrdPageText.includes('not part of the historical 24-rune Elder Futhark');
  const wyrdPoemNote = await page.locator('.poem-note').innerText();

  return {
    directoryCount,
    fehuHref,
    wyrdHref,
    fehuLoaded,
    wyrdTitle,
    wyrdHasHistoricalContext,
    wyrdPoemNote,
    pass: directoryCount === 25
      && fehuHref === './fehu.html'
      && wyrdHref === './wyrd.html'
      && fehuLoaded
      && /Wyrd/i.test(wyrdTitle)
      && wyrdHasHistoricalContext
      && wyrdPoemNote.includes('modern addition'),
  };
}
