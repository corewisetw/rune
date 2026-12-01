// 驗證翻牌前顯示背面石頭（back/），翻牌後顯示正面符石
// 跑法：node pool-run.mjs tests/verify-back-then-flip.mjs
async (page) => {
  const PORT = 'http://localhost:8000';
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  await page.locator('#startBtn').click();
  const resultReady = await page.waitForFunction(() =>
    document.querySelectorAll('#selectedRunes .rune-card-slot__canvas').length === 4,
    { timeout: 15000 }
  ).then(() => true).catch(() => false);
  results.push({ test: '結果頁出現 4 個 canvas', pass: resultReady });

  if (resultReady) {
    // CardGoldenRiseCanvas 以 DataURL backImg 即時載入，結果頁出現後短暫應就顯示卡背
    await page.waitForTimeout(400);

    const earlyState = await page.evaluate(() => {
      const canvases = [...document.querySelectorAll('#selectedRunes .rune-card-slot__canvas')];
      return canvases.map(canvas => {
        const ctx = canvas.getContext('2d');
        const cx = Math.floor(canvas.width / 2);
        const cy = Math.floor(canvas.height / 2);
        const { data } = ctx.getImageData(cx, cy, 1, 1);
        return { r: data[0], g: data[1], b: data[2], a: data[3] };
      });
    });

    // 翻牌前：背面石頭 DataURL 已即時渲染，canvas 中心應有非透明深色像素
    const backRendered = earlyState.every(px => px.a > 10);
    results.push({
      test: '翻牌前 canvas 顯示背面石頭（a>10）',
      pass: backRendered,
      detail: JSON.stringify(earlyState)
    });

    // 等翻牌全部完成（4 張 × 350ms 間距 + 1550ms 動畫 ≈ 3s，加余裕）
    await page.waitForTimeout(5000);

    const frontRendered = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('#selectedRunes .rune-card-slot--flipped')];
      if (slots.length < 4) return false;
      const canvases = [...document.querySelectorAll('#selectedRunes .rune-card-slot__canvas')];
      return canvases.length === 4 && canvases.every(canvas => {
        const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 3; i < data.length; i += 4) if (data[i] > 10) return true;
        return false;
      });
    });
    results.push({ test: '翻牌後 canvas 顯示正面符石（有像素）', pass: frontRendered });
  }

  results.push({ test: '無 JS 錯誤', pass: errors.length === 0, detail: errors[0] });

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' (' + r.detail + ')' : ''}`),
    results
  }
}
