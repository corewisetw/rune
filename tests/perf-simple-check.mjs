async (page) => {
  const PORT = 'http://localhost:8013';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  const title = await page.title();
  return { title, pass: title.includes('盧恩') };
}
