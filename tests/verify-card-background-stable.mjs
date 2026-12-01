// 驗證翻牌前後共用同一張卡片背景，完成動畫後不再切換/淡出 Canvas。
// 跑法：node pool-run.mjs tests/verify-card-background-stable.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  const backgroundUrls = await page.evaluate(() => ({
    back: window.runeStoneAssets.getBackUrl(),
    front: window.runeStoneAssets.getCardBgUrl()
  }));

  await page.click('#startBtn');
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('#resultPage')).display !== 'none',
    { timeout: 20000 }
  );
  await page.waitForFunction(
    () => document.querySelectorAll('#selectedRunes canvas[data-flip-complete="true"]').length === 4,
    { timeout: 12000 }
  );

  const snapshot = () => page.evaluate(() =>
    Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot')).map(slot => {
      const canvas = slot.querySelector('.rune-card-slot__canvas');
      const ctx = canvas.getContext('2d');
      const points = [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]];
      return {
        complete: canvas.dataset.flipComplete === 'true',
        opacity: getComputedStyle(canvas).opacity,
        visibility: getComputedStyle(canvas).visibility,
        samples: points.map(([x, y]) => Array.from(ctx.getImageData(
          Math.floor(canvas.width * x), Math.floor(canvas.height * y), 1, 1
        ).data))
      };
    })
  );

  const afterFlip = await snapshot();
  await page.waitForTimeout(600);
  const settled = await snapshot();
  const canvasRemainsVisible = afterFlip.length === 4 && afterFlip.every(state =>
    state.complete && state.opacity === '1' && state.visibility === 'visible'
  );
  const noPostFlipSwap = JSON.stringify(afterFlip) === JSON.stringify(settled);

  const results = [
    { test: '卡背與翻牌正面的背景使用相同來源', pass: backgroundUrls.back === backgroundUrls.front, detail: JSON.stringify(backgroundUrls) },
    { test: '翻牌完成後仍顯示原 Canvas 正面', pass: canvasRemainsVisible, detail: JSON.stringify(afterFlip) },
    { test: '翻牌完成後背景像素不再跳換', pass: noPostFlipSwap, detail: JSON.stringify({ afterFlip, settled }) },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
