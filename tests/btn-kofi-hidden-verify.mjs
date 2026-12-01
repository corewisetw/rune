async (page) => {
  const PORT = 'http://localhost:8000';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });

  const button = page.locator('.site-footer .btn-kofi');
  const exists = await button.count() === 1;
  const visible = exists && await button.isVisible();

  return {
    exists,
    hidden: exists && !visible,
    errors,
    pass: exists && !visible && errors.length === 0,
  };
}
