async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // ── modal border 截圖 ─────────────────────────────────────────
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'modal-border-history.png' });
  await page.click('#closeHistory'); await page.waitForTimeout(400);

  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'modal-border-library.png' });
  await page.click('#closeRuneLibrary'); await page.waitForTimeout(400);

  // ── orbit 洗牌截圖 ─────────────────────────────────────────────
  await page.click('#startBtn');

  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('canvas')).some(c => parseInt(c.style.zIndex) >= 9000),
    { timeout: 5000 }
  );

  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'orbit-t500.png' });

  await page.waitForTimeout(1500);
  await page.screenshot({ path: SHOT + 'orbit-t2000.png' });

  await page.waitForTimeout(1500);
  await page.screenshot({ path: SHOT + 'orbit-t3500.png' });

  const modeOk = await page.evaluate(() => typeof CardShuffleCanvas !== 'undefined');

  return { CardShuffleCanvas: modeOk, jsErrors: errors }
}
