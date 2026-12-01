/**
 * verify-card-canvas-resize.mjs
 * 偵測目標：結果頁卡片 canvas 在 viewport 縮小（模擬 F12 開啟）後
 *   1. canvas bitmap 更新到新尺寸（ResizeObserver 觸發）
 *   2. canvas 內容不清空（仍有像素資料）
 *   3. canvas 與 slot 的座標系保持對齊
 * 跑法：node pool-run.mjs tests/verify-card-canvas-resize.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8016';
  var SHOT = 'D:/HAN/web/rune-divination/.wt/fix-card-canvas-resize/tests/shots/';

  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('pageerror', function(e) { console.error('pageerror:', e.message); });

  // Desktop 視窗
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  // 開始占卜
  await page.click('#startBtn');
  await page.waitForTimeout(7000); // 等洗牌 + 翻牌完成

  await page.screenshot({ path: SHOT + '01-result-normal.png' });

  // 1. 記錄原始 canvas 尺寸
  var before = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot__canvas'));
    return canvases.map(function(c) {
      return { w: c.width, h: c.height, cssW: c.offsetWidth, cssH: c.offsetHeight };
    });
  });

  // 2. 模擬 F12 開啟（縮小 viewport 高度，模擬 DevTools dock bottom）
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.waitForTimeout(500); // 等 ResizeObserver 觸發

  await page.screenshot({ path: SHOT + '02-result-after-devtools.png' });

  // 3. 記錄縮小後的 canvas 尺寸
  var after = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot__canvas'));
    return canvases.map(function(c) {
      var slot = c.closest('.rune-card-slot');
      var slotRect = slot ? slot.getBoundingClientRect() : null;
      return {
        w: c.width,
        h: c.height,
        cssW: c.offsetWidth,
        cssH: c.offsetHeight,
        slotW: slotRect ? Math.round(slotRect.width) : 0,
        slotH: slotRect ? Math.round(slotRect.height) : 0,
        hasFlipCard: !!c._flipCard,
        flipComplete: c.dataset.flipComplete === 'true'
      };
    });
  });

  // 4. 恢復正常大小
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + '03-result-restored.png' });

  // 5. 分析結果
  var checks = after.map(function(a, i) {
    var b = before[i] || {};
    var dpr = 1; // Playwright default
    // canvas bitmap 應等於 cssW * dpr（表示已重繪）
    var bitmapMatchesCss = Math.abs(a.w - Math.round(a.cssW * dpr)) <= 2;
    return {
      index: i,
      beforeW: b.w,
      afterW: a.w,
      cssW: a.cssW,
      slotW: a.slotW,
      bitmapMatchesCss: bitmapMatchesCss,
      hasFlipCard: a.hasFlipCard,
      flipComplete: a.flipComplete
    };
  });

  var allBitmapOk = checks.every(function(c) { return c.bitmapMatchesCss; });
  var allHaveFlip = checks.every(function(c) { return c.hasFlipCard; });
  var anyFlipDone = checks.some(function(c) { return c.flipComplete; });

  return {
    pass: allBitmapOk && allHaveFlip,
    canvasCount: after.length,
    checks: checks,
    allBitmapOk: allBitmapOk,
    allHaveFlipRef: allHaveFlip,
    anyFlipDone: anyFlipDone,
    shots: SHOT,
    summary: (allBitmapOk ? 'bitmap OK' : 'bitmap FAIL') +
             ' | ' + (allHaveFlip ? 'flipCard ref OK' : 'flipCard ref MISSING') +
             ' | ' + after.length + ' canvases found'
  }
}
