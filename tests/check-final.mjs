async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/final-home.png' });

  await page.click('#startBtn');
  await page.waitForTimeout(9000);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/final-result.png' });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/final-result-full.png', fullPage: true });

  const checks = await page.evaluate(() => {
    return {
      startBtnExists: !!document.getElementById('navStartBtn'),
      backBtnHasHome: document.getElementById('backBtn')?.innerHTML.includes('polyline'),
      hasRenmingH4: document.getElementById('interpretationContent')?.innerHTML.includes('整體解讀'),
      navGap: getComputedStyle(document.querySelector('.navbar__nav')).gap,
      navButtons: [...document.querySelectorAll('.navbar__nav .navbar__nav-btn')].map(b => b.textContent.trim()),
    };
  });
  return checks;
}
