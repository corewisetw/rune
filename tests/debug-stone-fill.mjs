async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(800);

  await page.locator('#startBtn').click();
  await page.waitForFunction(() =>
    document.querySelectorAll('#selectedRunes .result-rune-card__canvas').length === 4,
    { timeout: 15000 }
  );
  await page.waitForTimeout(4500);

  // 放大截圖方便觀察
  await page.evaluate(() => {
    document.querySelectorAll('.result-rune-card').forEach(c => {
      c.style.transform = 'scale(2)';
      c.style.transformOrigin = 'top left';
    });
  });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/tests/shots/stone-fill.png' });

  return await page.evaluate(() => {
    const c = document.querySelector('#selectedRunes .result-rune-card__canvas');
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    // 取四個邊緣中點像素（確認有無深色內距）
    const top    = ctx.getImageData(w/2, 2, 1, 1).data;
    const bottom = ctx.getImageData(w/2, h-3, 1, 1).data;
    const left   = ctx.getImageData(2, h/2, 1, 1).data;
    const right  = ctx.getImageData(w-3, h/2, 1, 1).data;
    const toRgba = d => `rgba(${d[0]},${d[1]},${d[2]},${d[3]})`;
    return {
      canvasSize: `${w}x${h}`,
      edgeTop:    toRgba(top),
      edgeBottom: toRgba(bottom),
      edgeLeft:   toRgba(left),
      edgeRight:  toRgba(right),
    };
  });
}
