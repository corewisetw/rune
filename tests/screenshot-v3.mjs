async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto('http://localhost:8024/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  await page.screenshot({ path: 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/before-click.png' });

  await page.click('#startBtn');
  await page.waitForTimeout(1500);

  await page.screenshot({ path: 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/after-click.png' });

  const result = await page.evaluate(() => ({
    state: window.v3Controller ? window.v3Controller.state : 'N/A',
    videoPaused: document.getElementById('v3-vid-water').paused,
    videoTime: document.getElementById('v3-vid-water').currentTime,
  }));

  return { pass: result.state === 'VIDEO_A' && !result.videoPaused, result };
}
