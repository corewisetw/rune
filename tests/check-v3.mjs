async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');

  await page.click('#startBtn');
  await page.waitForTimeout(9000);

  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v3-result.png' });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v3-result-full.png', fullPage: true });

  const info = await page.evaluate(() => {
    const reversed = document.querySelectorAll('.result-rune-card--reversed');
    const connector = document.querySelector('.result-spread__connector-dot');
    const actions = document.querySelector('.result-actions');
    const actionsParent = actions?.parentElement?.className;
    const question = document.querySelector('.result-page__question');
    return {
      reversedCards: reversed.length,
      connectorText: connector?.textContent,
      actionsParentClass: actionsParent,
      questionDisplay: question?.style.display,
    };
  });
  return info;
}
