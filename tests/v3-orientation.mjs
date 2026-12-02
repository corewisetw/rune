// tests/v3-orientation.mjs
// 偵測目標：驗證 v3 石頭正逆位功能
//   1. FallingStoneCanvas 石頭有 isUpright 屬性
//   2. 點選逆位石頭後，槽位圖片有 v3-img--reversed class
//   3. _selectedRuneOrients 正確記錄選取方向
//   4. _setupSession 建立的 RuneCard isReversed 與選取方向一致
//   5. reset() 後 _selectedRuneOrients 清空且 v3-breathing--gone 移除
// 跑法：node pool-run.mjs tests/v3-orientation.mjs

async (page) => {
  const PORT = 'http://localhost:8024';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);

  // ── 觸發流程到 STONES 階段 ──
  await page.evaluate(() => document.getElementById('v3-start-btn').click());
  await page.waitForFunction(() => {
    const ctrl = window.v3Controller;
    return ctrl && ctrl.state === 'STONES';
  }, { timeout: 20000 }).catch(() => {});

  // 等石頭 spawn
  await page.waitForTimeout(2000);

  // ── 1. 石頭有 isUpright 屬性 ──
  const stoneCheck = await page.evaluate(() => {
    const ctrl = window.v3Controller;
    if (!ctrl || !ctrl._stoneFx) return { pass: false, reason: 'no ctrl/stoneFx' };
    const stones = ctrl._stoneFx._stones;
    if (!stones || stones.length === 0) return { pass: false, reason: 'no stones' };
    const hasIsUpright = stones.every(function(s) { return s.hasOwnProperty('isUpright'); });
    const up = stones.filter(function(s) { return s.isUpright; }).length;
    const dn = stones.filter(function(s) { return !s.isUpright; }).length;
    return { hasIsUpright: hasIsUpright, uprightCount: up, reversedCount: dn,
             total: stones.length, pass: hasIsUpright };
  });

  // ── 2. 以逆位方式選石頭，驗 DOM class 和 orient 記錄 ──
  const slotCheck = await page.evaluate(() => {
    const ctrl = window.v3Controller;
    if (!ctrl) return { pass: false, reason: 'no ctrl' };
    const pool = ctrl._stoneFx && ctrl._stoneFx._imgPool;
    if (!pool || pool.length === 0) return { pass: false, reason: 'no pool' };

    // 重置選取狀態
    ctrl._selectedRuneIds    = [null, null, null];
    ctrl._selectedRuneOrients = [null, null, null];
    if (ctrl._stoneFx) ctrl._stoneFx._selected = 0;

    // 模擬選取逆位石頭到 slot 0
    var src = pool[0].src;
    ctrl._onStoneSelected(0, src, 100, 200, false); // isUpright=false → 逆位

    var orient = ctrl._selectedRuneOrients && ctrl._selectedRuneOrients[0];
    var slot0  = ctrl.$picked && ctrl.$picked.querySelector('[data-slot="0"]');
    var img    = slot0 && slot0.querySelector('.v3-picked__img');
    var hasRev = img ? img.classList.contains('v3-img--reversed') : false;

    return { orient: orient, hasReversedClass: hasRev,
             pass: orient === false && hasRev };
  });

  // ── 3. 選 3 顆可逆符石，建 session，驗 RuneCard.isReversed 一致 ──
  const sessionCheck = await page.evaluate(() => {
    var ctrl = window.v3Controller;
    if (!ctrl) return { pass: false, reason: 'no ctrl' };
    var app = ctrl._app;
    var pool = ctrl._stoneFx && ctrl._stoneFx._imgPool;
    if (!pool || pool.length < 3) return { pass: false, reason: 'pool too small' };

    // 找 3 顆 reversible=true 的圖片
    function extractId(src) {
      var m = src.match(/rune-(\d+)-/);
      return m ? parseInt(m[1], 10) : null;
    }
    var revPool = pool.filter(function(img) {
      var id = extractId(img.src);
      if (!id) return false;
      var rd = app && app.runesLibrary && app.runesLibrary.find(function(r) { return r.id === id; });
      return rd && rd.reversible !== false;
    });
    if (revPool.length < 3) return { pass: false, reason: 'not enough reversible runes: ' + revPool.length };

    ctrl._selectedRuneIds    = [null, null, null];
    ctrl._selectedRuneOrients = [null, null, null];
    if (ctrl._stoneFx) ctrl._stoneFx._selected = 0;

    ctrl._onStoneSelected(0, revPool[0].src, 100, 200, false); // slot0 逆位
    ctrl._onStoneSelected(1, revPool[1].src, 200, 200, true);  // slot1 正位
    ctrl._onStoneSelected(2, revPool[2].src, 300, 200, false); // slot2 逆位

    ctrl._setupSession();

    var runes = app && app.currentSession && app.currentSession.selectedRunes;
    if (!runes || runes.length === 0) return { pass: false, reason: 'no session runes' };

    var r0rev = runes[0] && runes[0].isReversed; // 期望 true
    var r1rev = runes[1] && runes[1].isReversed; // 期望 false
    var r2rev = runes[2] && runes[2].isReversed; // 期望 true

    return { r0rev: r0rev, r1rev: r1rev, r2rev: r2rev,
             names: runes.slice(0,3).map(function(r){return r&&r.name}),
             pass: r0rev === true && r1rev === false && r2rev === true };
  });

  // ── 4. reset() 後 _selectedRuneOrients 清空且 v3-breathing--gone 移除 ──
  const resetCheck = await page.evaluate(() => {
    var ctrl = window.v3Controller;
    if (!ctrl) return { pass: false, reason: 'no ctrl' };
    ctrl.reset();
    var orients  = ctrl._selectedRuneOrients;
    var allNull  = orients && orients.every(function(v) { return v === null; });
    var $b       = ctrl.$idle && ctrl.$idle.querySelector('.v3-breathing');
    var noGone   = $b ? !$b.classList.contains('v3-breathing--gone') : false;
    return { allNull: allNull, noGoneClass: noGone, orients: orients,
             pass: allNull && noGone };
  });

  var pass = stoneCheck.pass && slotCheck.pass && sessionCheck.pass && resetCheck.pass
  return {
    stoneCheck:   stoneCheck,
    slotCheck:    slotCheck,
    sessionCheck: sessionCheck,
    resetCheck:   resetCheck,
    errors: errors.slice(0, 5),
    pass:   pass
  }
}
