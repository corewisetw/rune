/**
 * perf-longtask-check.mjs
 * 診斷 Long Tasks：找出是哪段 JS 導致 > 50ms 阻塞
 * 跑法：node pool-run.mjs tests/perf-longtask-check.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8013';

  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.addInitScript(function() {
    window.__longTasks = [];
    window.__scriptTimings = {};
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

  // 找出哪些 script 耗時超長
  var scriptPerf = await page.evaluate(function() {
    return performance.getEntriesByType('resource')
      .filter(function(r) { return r.initiatorType === 'script'; })
      .map(function(r) {
        return {
          name: r.name.replace(/.*\//, '').replace(/\?.*/, ''),
          startTime: Math.round(r.startTime),
          duration: Math.round(r.duration),
          size: r.transferSize || 0
        };
      })
      .sort(function(a, b) { return b.duration - a.duration; });
  });

  var worstLT  = tasks.length ? Math.max.apply(null, tasks.map(function(t) { return t.dur; })) : 0;
  var ltOk     = worstLT < 100;

  return {
    pass: ltOk,
    longTasks: tasks.map(function(t) {
      return { dur: Math.round(t.dur), startMs: Math.round(t.start) };
    }),
    worstMs: Math.round(worstLT),
    ok: ltOk,
    slowScripts: scriptPerf.filter(function(s) { return s.duration > 20; }),
    verdict: ltOk ? 'OK: 無 Long Task > 100ms' : 'FAIL: worst=' + Math.round(worstLT) + 'ms'
  }
}
