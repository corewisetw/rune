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
      const readBackground = () => page.locator(id).evaluate(element => {
        const style = getComputedStyle(element);
        return {
          color: style.backgroundColor,
          image: style.backgroundImage,
          display: style.display
        };
      });
      const transparent = style => style.color === 'rgba(0, 0, 0, 0)' && style.image === 'none';

      await page.mouse.move(0, 0);
      const normal = await readBackground();
      results.push({
        test: `${viewport.label} ${label}按鈕常態無背景`,
        pass: transparent(normal) && normal.display === 'flex',
        detail: JSON.stringify(normal)
      });

      await page.locator(id).hover();
      const hover = await readBackground();
      results.push({
        test: `${viewport.label} ${label}按鈕 hover 無背景`,
        pass: transparent(hover) && hover.display === 'flex',
        detail: JSON.stringify(hover)
      });

      await page.mouse.down();
      const active = await readBackground();
      results.push({
        test: `${viewport.label} ${label}按鈕按下時無背景`,
        pass: transparent(active) && active.display === 'flex',
        detail: JSON.stringify(active)
      });
      await page.mouse.up();
    }
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
