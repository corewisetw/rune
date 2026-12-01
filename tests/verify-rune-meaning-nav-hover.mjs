// 確認符石含義視窗左右切換按鈕 hover 時背景透明。
// 跑法：node pool-run.mjs tests/verify-rune-meaning-nav-hover.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#runeMeaningModal').classList.add('modal--active'));

  const results = [];
  for (const [id, label] of [['#runeMeaningPrev', '上一個'], ['#runeMeaningNext', '下一個']]) {
    await page.locator(id).hover();
    const style = await page.locator(id).evaluate(element => ({
      background: getComputedStyle(element).backgroundColor,
      display: getComputedStyle(element).display
    }));
    results.push({
      test: `${label}按鈕 hover 背景透明`,
      pass: style.background === 'rgba(0, 0, 0, 0)' && style.display === 'flex',
      detail: JSON.stringify(style)
    });
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
