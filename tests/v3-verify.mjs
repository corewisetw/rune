async (page) => {
  const PORT = 'http://localhost:8024';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);

  const shellExists  = await page.locator('#v3-shell').isVisible();
  const idleActive   = await page.evaluate(() => {
    const el = document.getElementById('v3-idle');
    return !!(el && el.classList.contains('v3-stage--active'));
  });
  const btnVisible   = await page.locator('#v3-start-btn').isVisible();
  const frameVisible = await page.locator('.v3-breathing__frame').isVisible();
  const ctrlOk       = await page.evaluate(() => !!window.v3Controller);
  const appOk        = await page.evaluate(() => !!(window.v3Controller && window.v3Controller._app));
  const videoOk      = await page.evaluate(() => {
    const v = document.getElementById('v3-vid-water');
    return !!(v && v.src.includes('1-video.mp4'));
  });

  await page.screenshot({
    path: 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/idle-stage.png'
  });

  const pass = shellExists && idleActive && btnVisible && frameVisible && ctrlOk && appOk && videoOk;
  return { shellExists, idleActive, btnVisible, frameVisible, ctrlOk, appOk, videoOk,
           errors: errors.slice(0, 3), pass }
}
