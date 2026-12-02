// Verify the requested AI interpretation panel colors and border treatment.
async (page) => {
  const PORT = 'http://localhost:8018';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/index.html', { waitUntil: 'domcontentloaded' });

  const styles = await page.evaluate(() => {
    const panel = document.querySelector('.interpretation');
    const content = document.querySelector('.interpretation__content');
    if (!panel || !content) return null;
    const panelStyle = getComputedStyle(panel);
    return {
      background: panelStyle.backgroundColor,
      borderStyle: panelStyle.borderTopStyle,
      borderWidth: panelStyle.borderTopWidth,
      contentColor: getComputedStyle(content).color,
    };
  });

  const pass = styles?.background === 'rgba(252, 252, 252, 0.26)' &&
    styles.borderStyle === 'none' &&
    styles.contentColor === 'rgb(246, 246, 246)';

  return { ...styles, pass };
}
