async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // 找出所有 modal 的 id 和尺寸
  const allModals = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.modal')).map(m => ({
      id: m.id,
      classes: m.className,
    }));
  });

  // 強制開各個 modal 並截圖
  const results = {};

  // typeModal
  await page.evaluate(() => {
    const m = document.getElementById('typeModal');
    if (m) m.classList.add('modal--active');
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + 'modal-type.png' });
  const typeInfo = await page.evaluate(() => {
    const m = document.getElementById('typeModal');
    const c = m?.querySelector('.modal__content');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height),
      padding: getComputedStyle(c).padding };
  });
  await page.evaluate(() => document.getElementById('typeModal')?.classList.remove('modal--active'));
  await page.waitForTimeout(300);

  // questionModal
  await page.evaluate(() => {
    const m = document.getElementById('questionModal');
    if (m) m.classList.add('modal--active');
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + 'modal-question.png' });
  const questionInfo = await page.evaluate(() => {
    const m = document.getElementById('questionModal');
    const c = m?.querySelector('.modal__content');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height),
      padding: getComputedStyle(c).padding };
  });
  await page.evaluate(() => document.getElementById('questionModal')?.classList.remove('modal--active'));
  await page.waitForTimeout(300);

  // runeLibraryModal
  await page.click('#navIntroBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'modal-library.png' });
  const libInfo = await page.evaluate(() => {
    const m = document.getElementById('runeLibraryModal');
    const c = m?.querySelector('.modal__content');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  });
  await page.click('#closeRuneLibrary'); await page.waitForTimeout(400);

  // runeMeaningModal (need result page)
  await page.evaluate(() => localStorage.clear());
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'modal-rune-meaning.png' });
  const meaningInfo = await page.evaluate(() => {
    const m = document.getElementById('runeMeaningModal');
    const c = m?.querySelector('.modal__content');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height),
      padding: getComputedStyle(c).padding };
  });
  await page.click('#closeRuneMeaning'); await page.waitForTimeout(300);

  return { allModals, typeInfo, questionInfo, libInfo, meaningInfo };
}
