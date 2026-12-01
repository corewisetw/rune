/**
 * perf-longtask-main.mjs — 測試 main (port 8000) 的 Long Task 作為基準
 */
async (page) => {
  var PORT = 'http://localhost:8000';
  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.addInitScript(function() {
    window.__longTasks = [];
    if ('PerformanceObserver' in window) {
      try {
        var obs = new PerformanceObserver(function(list) {
          list.getEntries().forEach(function(e) {
            window.__longTasks.push({ dur: e.duration, start: e.startTime });
          });
        });
        obs.observe({ type: 'longtask', buffered: true });
      } catch(e) {}
    }
  });
  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  var tasks = await page.evaluate(function() { return window.__longTasks || []; });
  var worstLT = tasks.length ? Math.max.apply(null, tasks.map(function(t) { return t.dur; })) : 0;
  return {
    port: PORT,
    worstMs: Math.round(worstLT),
    ok: worstLT < 100,
    longTasks: tasks.map(function(t) { return { dur: Math.round(t.dur), startMs: Math.round(t.start) }; })
  }
}
