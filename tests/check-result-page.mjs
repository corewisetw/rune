async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');

  // 點開始占卜，等洗牌動畫（約 5~8 秒）
  await page.click('#startBtn');
  await page.waitForTimeout(9000);

  // 截圖：viewport 和全頁
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/result-fixed-viewport.png' });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/result-fixed-full.png', fullPage: true });

  // 測量
  const info = await page.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height) };
    };
    return {
      navbar: rect('.navbar'),
      resultHeader: rect('.result-page__header'),
      selectedRunes: rect('.selected-runes'),
      firstCard: rect('.result-rune-card'),
      leftmostCard: (() => {
        const cards = document.querySelectorAll('.result-rune');
        let leftmost = null;
        cards.forEach(c => {
          const r = c.getBoundingClientRect();
          if (!leftmost || r.left < leftmost.left) leftmost = { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) };
        });
        return leftmost;
      })(),
    };
  });
  return info;
}
