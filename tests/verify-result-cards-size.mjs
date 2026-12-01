// 驗證占卜結果四石陣卡片恢復線上版桌機尺寸，並檢查手機版不溢出。
// 跑法：node pool-run.mjs tests/verify-result-cards-size.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.click('#startBtn');
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('#resultPage')).display !== 'none',
    { timeout: 20000 }
  );
  await page.waitForFunction(
    () => document.querySelectorAll('#selectedRunes canvas[data-flip-complete="true"]').length === 4,
    { timeout: 12000 }
  );

  const measure = () => page.evaluate(() => {
    const grid = document.querySelector('#selectedRunes');
    const gridRect = grid.getBoundingClientRect();
    const cards = Array.from(grid.querySelectorAll('.rune-card-slot')).map(card => {
      const rect = card.getBoundingClientRect();
      return { x: rect.x, right: rect.right, width: rect.width, height: rect.height };
    });
    return {
      viewportWidth: window.innerWidth,
      grid: { x: gridRect.x, right: gridRect.right, width: gridRect.width },
      cards
    };
  });

  const desktop = await measure();
  const expectedDesktopWidth = Math.min(125, Math.max(90, desktop.viewportWidth * 0.095));
  const desktopMatchesReference = desktop.cards.length === 4 && desktop.cards.every(card =>
    Math.abs(card.width - expectedDesktopWidth) <= 1 &&
    card.x >= desktop.grid.x - 1 && card.right <= desktop.grid.right + 1
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(150);
  const mobile = await measure();
  const mobileCardsFit = mobile.cards.length === 4 && mobile.cards.every(card =>
    card.width >= 90 && card.x >= mobile.grid.x - 1 && card.right <= mobile.grid.right + 1
  );

  const results = [
    { test: '桌機四石陣卡片尺寸恢復線上版比例', pass: desktopMatchesReference, detail: JSON.stringify({ expectedWidth: expectedDesktopWidth, ...desktop }) },
    { test: '手機四張卡片保持可讀且不溢出', pass: mobileCardsFit, detail: JSON.stringify(mobile) },
    { test: '結果頁仍有四張可點擊卡片', pass: await page.locator('#selectedRunes .result-rune').count() === 4 },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
