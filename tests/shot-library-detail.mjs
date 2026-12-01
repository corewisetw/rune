async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // 圖鑑 → 點第一張
  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);
  await page.locator('.rune-library__item').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'library-detail.png' });

  // 量尺寸
  const info = await page.evaluate(() => {
    const body = document.querySelector('#runeLibraryModal .modal__body');
    const header = document.querySelector('#runeLibraryModal .modal__header');
    const content = document.querySelector('#runeLibraryModal .modal__content');
    const r = el => el ? Math.round(el.getBoundingClientRect().height) : null;
    return {
      content: r(content),
      header: r(header),
      body: r(body),
      bodyScroll: body?.scrollHeight,
      bodyClient: body?.clientHeight,
      contentPaddingTop: getComputedStyle(content).paddingTop,
    };
  });

  await page.click('#closeRuneLibrary');
  return info;
}
