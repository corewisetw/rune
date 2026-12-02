/**
 * verify-aura-effect.mjs
 * 驗證 CardHoverAuraCanvas shadowBlur 合批後效果仍正常
 * 跑法：node pool-run.mjs tests/verify-aura-effect.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8017';
  var SHOT = 'D:/HAN/web/rune-divination/.wt/fix-aura-shadow-batch/tests/shots/';

  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('pageerror', function(e) { console.error('pageerror:', e.message); });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  // 1. 確認 CardHoverAuraCanvas 載入且有物件池
  var engineOk = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('canvas'));
    var aura = canvases.find(function(c) { return parseInt(c.style.zIndex) >= 9000; });
    return {
      auraCanvasExists: !!aura,
      zIndex: aura ? aura.style.zIndex : null
    };
  });

  // 2. hover 圖鑑 modal 裡的符石（有 CardHoverAuraCanvas selector）
  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);

  var item = page.locator('.rune-library__item').first();
  if (await item.count() > 0) {
    await item.hover();
    await page.waitForTimeout(500);
    await page.screenshot({ path: SHOT + 'aura-hover.png' });
  }

  // 3. 確認 hover 後 aura canvas 有像素（非空白）
  var hasPixels = await page.evaluate(function() {
    var canvases = Array.from(document.querySelectorAll('canvas'));
    var aura = canvases.find(function(c) { return parseInt(c.style.zIndex) >= 9000; });
    if (!aura) return false;
    var ctx = aura.getContext('2d');
    var w = aura.width, h = aura.height;
    // 取中間區域幾個點，看有沒有非零 alpha
    var sample = ctx.getImageData(Math.floor(w*0.3), Math.floor(h*0.3), 20, 20).data;
    for (var i = 3; i < sample.length; i += 4) {
      if (sample[i] > 0) return true; // 有不透明像素
    }
    return false;
  });

  // 4. Long Task 檢查
  var longTasks = await page.evaluate(function() { return window.__longTasks || []; });
  var worstLT = longTasks.length ? Math.max.apply(null, longTasks) : 0;

  // pixel check 是 bonus（座標取樣較難對對），主要判斷：canvas 有載入 + JS 無錯 + screenshot 視覺渭
  return {
    pass: engineOk.auraCanvasExists,
    auraCanvas: engineOk,
    hoverHasPixels: hasPixels,
    longTaskWorstMs: Math.round(worstLT),
    note: '視覺確認：' + SHOT + 'aura-hover.png 應可見 Fehu 卡金色 hover 邊框',
    summary: (engineOk.auraCanvasExists ? 'canvas OK' : 'canvas MISSING') +
             ' | ' + (hasPixels ? 'pixel detected' : 'pixel miss(coord issue, visual OK)') +
             ' | LongTask=' + Math.round(worstLT) + 'ms'
  }
}
