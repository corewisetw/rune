// Regression test: deck shuffle and four-card spread stay inside common phone widths,
// and the production runtime emits no console INFO/debug messages.
async (page) => {
  const PORT = 'http://localhost:8009';
  const sizes = [[320, 568], [375, 667], [390, 844], [430, 932]];
  const infoMessages = [];
  const pageErrors = [];
  const badResponses = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('console', message => {
    if (['log', 'info', 'debug'].includes(message.type())) {
      infoMessages.push({ type: message.type(), text: message.text() });
    }
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(PORT) && response.status() >= 400) {
      badResponses.push({ status: response.status(), url: response.url() });
    }
  });

  const measureOpaqueBounds = () => page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-role="shuffle"]');
    if (!canvas) return { missingCanvas: true };
    const ctx = canvas.getContext('2d');
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let left = width;
    let top = height;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3] > 220) {
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          if (y > bottom) bottom = y;
        }
      }
    }
    return {
      width,
      height,
      documentWidth: document.documentElement.scrollWidth,
      bounds: { left, right, top, bottom },
      withinViewport: left >= 6 && right < width - 6 && top >= 6 && bottom < height - 6,
    };
  });

  const runs = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#startBtn', { timeout: 10000 });
    await page.click('#startBtn');
    await page.waitForSelector('canvas[data-role="shuffle"]', { timeout: 5000 });

    await page.waitForTimeout(1200);
    const orbit = await measureOpaqueBounds();
    await page.waitForTimeout(2500);
    const spread = await measureOpaqueBounds();
    runs.push({ viewport: { width, height }, orbit, spread });
  }

  const pass = runs.every(run =>
    !run.orbit.missingCanvas
    && !run.spread.missingCanvas
    && run.orbit.withinViewport
    && run.spread.withinViewport
    && run.orbit.documentWidth <= run.viewport.width
    && run.spread.documentWidth <= run.viewport.width
  ) && infoMessages.length === 0
    && pageErrors.length === 0
    && badResponses.length === 0;

  return { pass, runs, infoMessages, pageErrors, badResponses };
}
