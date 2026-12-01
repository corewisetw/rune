// 確認符石含義視窗左右切換按鈕 hover 時背景透明。
// 跑法：node pool-run.mjs tests/verify-rune-meaning-nav-hover.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#runeMeaningModal').classList.add('modal--active'));

  const results = [];
  const viewports = [
    { width: 390, height: 844, label: '手機' },
    { width: 768, height: 1024, label: '平板直向' },
    { width: 1024, height: 768, label: '平板橫向' },
    { width: 1280, height: 900, label: '桌機' }
  ];
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const [id, label] of [['#runeMeaningPrev', '上一個'], ['#runeMeaningNext', '下一個']]) {
      await page.locator(id).hover();
      const style = await page.locator(id).evaluate(element => ({
        background: getComputedStyle(element).backgroundColor,
        display: getComputedStyle(element).display
      }));
      results.push({
        test: `${viewport.label} ${label}按鈕 hover 背景透明`,
        pass: style.background === 'rgba(0, 0, 0, 0)' && style.display === 'flex',
        detail: JSON.stringify(style)
      });
    }
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
