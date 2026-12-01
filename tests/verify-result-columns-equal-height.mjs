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
    const interpretation = document.querySelector('.interpretation');
    const right = interpretation.getBoundingClientRect();
    const interpretationStyle = getComputedStyle(interpretation);
    return {
      display: getComputedStyle(document.querySelector('.result-page__body')).display,
      background: interpretationStyle.backgroundColor,
      backdropFilter: interpretationStyle.backdropFilter,
      webkitBackdropFilter: interpretationStyle.webkitBackdropFilter,
      left: { top: left.top, bottom: left.bottom, height: left.height },
      right: { top: right.top, bottom: right.bottom, height: right.height },
      topOffset: Math.abs(left.top - right.top),
      bottomOffset: Math.abs(left.bottom - right.bottom)
    };
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(120);
  const mobile = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector('.interpretation'));
    return {
      viewport: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      cardCount: document.querySelectorAll('#selectedRunes .rune-card-slot').length,
      background: style.backgroundColor,
      backdropFilter: style.backdropFilter,
      webkitBackdropFilter: style.webkitBackdropFilter
    };
  });

  const backgroundMatches = color => {
    const channels = color.match(/[\d.]+/g)?.map(Number) || [];
    return channels.length === 4 && channels.slice(0, 3).every(channel => channel === 102) &&
      Math.abs(channels[3] - 156 / 255) < 0.002;
  };
  const glassStyleMatches = style => backgroundMatches(style.background) &&
    style.backdropFilter === 'blur(12px)';

  const results = [
    { test: '桌面左右欄高度切齊（上下誤差 < 3px）', pass: desktop.display === 'grid' && desktop.topOffset < 3 && desktop.bottomOffset < 3, detail: JSON.stringify(desktop) },
    { test: '桌面解讀區使用指定背景與 12px 模糊', pass: glassStyleMatches(desktop), detail: JSON.stringify({ background: desktop.background, backdropFilter: desktop.backdropFilter, webkitBackdropFilter: desktop.webkitBackdropFilter }) },
    { test: '手機維持單欄且不產生水平溢出', pass: mobile.cardCount === 4 && mobile.documentWidth <= mobile.viewport, detail: JSON.stringify(mobile) },
    { test: '手機解讀區使用指定背景與 12px 模糊', pass: glassStyleMatches(mobile), detail: JSON.stringify({ background: mobile.background, backdropFilter: mobile.backdropFilter, webkitBackdropFilter: mobile.webkitBackdropFilter }) },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
