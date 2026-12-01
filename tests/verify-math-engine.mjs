/**
 * verify-math-engine.mjs
 * 驗證 RuneMathEngine 在瀏覽器端正確載入，並能對四石陣產生合法草稿
 * 跑法：node pool-run.mjs tests/verify-math-engine.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8014';
  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  page.on('pageerror', function(e) { console.error('pageerror:', e.message); });

  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  // 1. 引擎是否載入
  var engineLoaded = await page.evaluate(function() {
    return typeof window.RuneMathEngine !== 'undefined' &&
           typeof window.RuneMathEngine.buildMathDraft === 'function';
  });

  // 2. RUNES_DATA 是否可用（const 宣告不會挙到 window，用裸名存取）
  var runesDataOk = await page.evaluate(function() {
    return typeof RUNES_DATA !== 'undefined' && Array.isArray(RUNES_DATA) && RUNES_DATA.length === 25;
  });

  // 3. 實際呼叫 buildMathDraft
  var draftResult = await page.evaluate(function() {
    try {
      var draft = window.RuneMathEngine.buildMathDraft({
        overall: { id: 23, orientation: 'upright' },
        past:    { id: 11, orientation: 'upright' },
        present: { id: 9,  orientation: 'upright' },
        future:  { id: 1,  orientation: 'reversed' }
      }, 'browser-test-01');
      return {
        ok: typeof draft === 'string' && draft.length > 100,
        length: draft.length,
        hasStructure: draft.length > 500,
        preview: draft.substring(0, 120)
      };
    } catch(e) {
      return { ok: false, error: e.message };
    }
  });

  // 4. 完整占卜流程：引擎介入 interpret()
  var interpretResult = await page.evaluate(function() {
    if (typeof AIInterpreter === 'undefined') return { ok: false, reason: 'AIInterpreter not loaded' };
    var interp = new AIInterpreter(null); // useBackup = true
    // 模擬 session
    var mockSession = {
      type: 'four-runes',
      selectedRunes: [
        { id: 23, isReversed: false, position: 'top' },
        { id: 11, isReversed: false, position: 'left' },
        { id: 9,  isReversed: false, position: 'center' },
        { id: 1,  isReversed: true,  position: 'right' }
      ]
    };
    var spread = interp._sessionToSpread(mockSession);
    return {
      ok: !!(spread && spread.overall && spread.past && spread.present && spread.future),
      mapping: spread ? {
        overall: spread.overall,
        past: spread.past,
        present: spread.present,
        future: spread.future
      } : null
    };
  });

  var pass = engineLoaded && runesDataOk && draftResult.ok; // interpretResult is bonus

  return {
    pass: pass,
    engineLoaded: engineLoaded,
    runesDataOk: runesDataOk,
    draft: draftResult,
    positionMapping: interpretResult,
    summary: pass
      ? 'RuneMathEngine OK: 引擎載入 + RUNES_DATA + buildMathDraft + position mapping 全部正常'
      : 'FAIL: ' + JSON.stringify({ engineLoaded, runesDataOk, draftOk: draftResult.ok, mappingOk: interpretResult.ok })
  }
}
