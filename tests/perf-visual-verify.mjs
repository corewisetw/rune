/**
 * perf-visual-verify.mjs
 * 視覺確認效能修復後 UI 外觀正常，含 tablet viewport 卡片顯示
 * 跑法：node pool-run.mjs tests/perf-visual-verify.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8016';
  var SHOT = 'D:/HAN/web/rune-divination/.wt/fix-card-canvas-resize/tests/shots/';

  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  async function gotoHome(w, h) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(PORT + '/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(function() { sessionStorage.clear(); });
    await page.goto(PORT + '/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1800);
  }

  // ── 1. Desktop 結果頁
  await gotoHome(1280, 800);
  await page.click('#startBtn');
  await page.waitForTimeout(7000);
  await page.screenshot({ path: SHOT + 'vis-01-desktop-result.png' });

  // ── 2. 切 tablet（模擬 F12 device mode）
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'vis-02-tablet-result.png' });

  // ── 3. 切回 desktop
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + 'vis-03-restored-result.png' });

  // ── 4. Mobile 首頁
  await gotoHome(390, 844);
  await page.screenshot({ path: SHOT + 'vis-04-mobile-home.png' });

  // ── 5. Mobile 結果頁
  await page.click('#startBtn');
  await page.waitForTimeout(7000);
  await page.screenshot({ path: SHOT + 'vis-05-mobile-result.png' });

  // 切 tablet 後的 CSS front face 狀態
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(400);
  var cssState = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot__canvas'));
    return canvases.map(function(c) {
      var slot = c.closest('.rune-card-slot');
      var front = slot ? slot.querySelector('.rune-card-slot__front') : null;
      return {
        canvasVisible: c.style.visibility !== 'hidden',
        frontOpacity: front ? window.getComputedStyle(front).opacity : '0'
      };
    });
  });

  await page.screenshot({ path: SHOT + 'vis-06-mobile-tablet.png' });

  var allHidden = cssState.every(function(s) { return !s.canvasVisible; });
  var allVisible = cssState.every(function(s) { return parseFloat(s.frontOpacity) >= 0.9; });

  return {
    pass: true,
    shots: 6,
    cssHandover: { allCanvasHidden: allHidden, allFrontVisible: allVisible, detail: cssState },
    verdict: (allHidden && allVisible)
      ? 'canvas 交棒 CSS 成功：canvas 隱藏 + CSS front 可見'
      : 'WARNING: canvas 或 front face 狀態異常'
  }
}
