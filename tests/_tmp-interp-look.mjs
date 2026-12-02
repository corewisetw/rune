async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const today = new Date().toLocaleDateString('sv-SE');
    localStorage.setItem('rune_quota', JSON.stringify({ date: today, count: 0 }));
    sessionStorage.removeItem('rune_last_result');
  });
  await page.click('#startBtn');
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('canvas')).some(c => parseInt(c.style.zIndex) >= 9000),
    { timeout: 6000 });
  await page.waitForFunction(() => window.RuneApp?.ui?.currentPage === 'resultPage', { timeout: 15000 });
  await page.waitForFunction(() => {
    const el = document.getElementById('interpretationContent');
    return (el?.innerText?.length || 0) > 50 && !el?.innerText?.includes('稍候片刻');
  }, { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/tests/shots/interp-look.png', fullPage: false });

  const style = await page.evaluate(() => {
    const el = document.querySelector('.interpretation');
    return el ? {
      background: getComputedStyle(el).background,
      backdropFilter: getComputedStyle(el).backdropFilter,
      border: getComputedStyle(el).border,
    } : {};
  });
  return { style };
}
