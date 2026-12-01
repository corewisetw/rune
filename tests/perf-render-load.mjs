/**
 * perf-render-load.mjs
 * 效能檢查：CSS transition 語法、Long Tasks、Canvas DPR
 * 跑法：node pool-run.mjs tests/perf-render-load.mjs
 */
async (page) => {
  const PORT = 'http://localhost:8013';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/fix-perf-render-load/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.addInitScript(() => {
    window.__longTasks = [];
    if ('PerformanceObserver' in window) {
      try {
        const obs = new PerformanceObserver(function(list) {
          list.getEntries().forEach(function(e) { window.__longTasks.push(e.duration); });
        });
        obs.observe({ type: 'longtask', buffered: true });
      } catch(e) {}
    }
  });

  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  const tasksAfterLoad = await page.evaluate(function() { return window.__longTasks || []; });

  // ── CSS transition 修正驗證（fetch 文字比對）
  const btnCss  = await page.evaluate(function(p) {
    return fetch(p + '/css/components/button.css').then(function(r) { return r.ok ? r.text() : ''; });
  }, PORT);
  const cardCss = await page.evaluate(function(p) {
    return fetch(p + '/css/components/card.css').then(function(r) { return r.ok ? r.text() : ''; });
  }, PORT);
  const navCss  = await page.evaluate(function(p) {
    return fetch(p + '/css/components/navbar.css').then(function(r) { return r.ok ? r.text() : ''; });
  }, PORT);

  // 壞語法：transition: color, background-color, ...  box-shadow <duration>
  // 好語法：transition: color <duration>, background-color <duration>, ...
  var badRe  = /transition:\s*color,/;
  var goodRe = /color\s+var\(--duration/;

  var btnOk  = !badRe.test(btnCss)  && goodRe.test(btnCss);
  var cardOk = !badRe.test(cardCss) && goodRe.test(cardCss);
  var navOk  = !badRe.test(navCss)  && goodRe.test(navCss);
  var transOk = btnOk && cardOk && navOk;

  // ── Canvas DPR
  var canvasCheck = await page.evaluate(function() {
    var cs = Array.from(document.querySelectorAll('canvas'));
    return cs.map(function(c) {
      return { cssW: c.offsetWidth, physW: c.width, ratio: c.offsetWidth > 0 ? c.width / c.offsetWidth : 0 };
    });
  });
  var dprOk = canvasCheck.length === 0 || canvasCheck.some(function(c) { return c.ratio >= 1.9; });

  // ── Long Tasks
  var worstLT = tasksAfterLoad.length ? Math.max.apply(null, tasksAfterLoad) : 0;
  var ltOk    = worstLT < 100;

  await page.screenshot({ path: SHOT + 'perf-01-homepage.png' });

  var startBtn = page.locator('#startBtn');
  if (await startBtn.count() > 0) {
    await startBtn.click();
    await page.waitForTimeout(5000);
    await page.screenshot({ path: SHOT + 'perf-02-after-shuffle.png' });
  }

  return {
    pass: ltOk && transOk,
    longTasks: { count: tasksAfterLoad.length, worstMs: Math.round(worstLT), ok: ltOk,
      verdict: ltOk ? '無 Long Task > 100ms' : 'worst=' + Math.round(worstLT) + 'ms' },
    css_transition: {
      btn: btnOk, card: cardOk, nav: navOk, ok: transOk,
      verdict: transOk ? 'OK: 每屬性均有獨立 duration' : 'FAIL: 仍有舊語法'
    },
    canvasDpr: { count: canvasCheck.length, ok: dprOk,
      verdict: dprOk ? 'OK' : 'canvas DPR 未設定' },
    summary: (ltOk ? 'LongTask:OK' : 'LongTask:FAIL') + ' | ' +
             (transOk ? 'CSS-trans:OK' : 'CSS-trans:FAIL') + ' | ' +
             (dprOk ? 'DPR:OK' : 'DPR:WARN')
  }
}
