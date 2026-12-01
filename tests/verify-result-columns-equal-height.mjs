// 驗證桌面結果頁左右欄等高，即使右側只有短解讀也會撐滿牌陣高度。
// 跑法：node pool-run.mjs tests/verify-result-columns-equal-height.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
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

  const desktop = await page.evaluate(() => {
    // 模擬解讀內容很短的情況，確保高度由版面對齊而非文字撐開。
    document.querySelector('#interpretationContent').textContent = '短解讀';
    const left = document.querySelector('#selectedRunes').getBoundingClientRect();
    const right = document.querySelector('.interpretation').getBoundingClientRect();
    return {
      display: getComputedStyle(document.querySelector('.result-page__body')).display,
      left: { top: left.top, bottom: left.bottom, height: left.height },
      right: { top: right.top, bottom: right.bottom, height: right.height },
      topOffset: Math.abs(left.top - right.top),
      bottomOffset: Math.abs(left.bottom - right.bottom)
    };
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(120);
  const mobile = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    cardCount: document.querySelectorAll('#selectedRunes .rune-card-slot').length
  }));

  const results = [
    { test: '桌面左右欄高度切齊（上下誤差 < 3px）', pass: desktop.display === 'grid' && desktop.topOffset < 3 && desktop.bottomOffset < 3, detail: JSON.stringify(desktop) },
    { test: '手機維持單欄且不產生水平溢出', pass: mobile.cardCount === 4 && mobile.documentWidth <= mobile.viewport, detail: JSON.stringify(mobile) },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
