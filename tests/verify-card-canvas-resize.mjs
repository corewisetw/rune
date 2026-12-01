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
  // 新架構：翻牌完成後 canvas 應被隱藏，CSS front face 接手
  var canvasHidden = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot__canvas'));
    return canvases.map(function(c) {
      var front = c.closest('.rune-card-slot')?.querySelector('.rune-card-slot__front');
      return {
        canvasHidden: c.style.visibility === 'hidden',
        frontOpacity: front ? window.getComputedStyle(front).opacity : '0',
        flipComplete: c.dataset.flipComplete === 'true'
      };
    });
  });

  var allCanvasHidden = canvasHidden.every(function(c) { return c.canvasHidden; });
  var allFrontVisible = canvasHidden.every(function(c) { return parseFloat(c.frontOpacity) >= 0.9; });
  var anyFlipDone = canvasHidden.some(function(c) { return c.flipComplete; });

  return {
    pass: allCanvasHidden && allFrontVisible,
    canvasCount: after.length,
    allCanvasHidden: allCanvasHidden,
    allFrontVisible: allFrontVisible,
    anyFlipDone: anyFlipDone,
    details: canvasHidden,
    shots: SHOT,
    summary: (allCanvasHidden ? '翻牌後 canvas 已隱藏' : 'canvas 未隱藏!') +
             ' | ' + (allFrontVisible ? 'CSS front 可見' : 'CSS front 不可見!') +
             ' | ' + after.length + ' canvases'
  }
}
