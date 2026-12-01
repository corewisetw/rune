// tests/perf-audit.mjs — 效能全面評估
// 跑法：node pool-run.mjs tests/perf-audit.mjs
async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Performance.enable', {});

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // ── 1. Long Tasks（首屏）
  const longTasksHome = await page.evaluate(() => new Promise(resolve => {
    const tasks = [];
    const obs = new PerformanceObserver(list => {
      tasks.push(...list.getEntries().map(e => ({ dur: Math.round(e.duration), name: e.name })));
    });
    obs.observe({ type: 'longtask', buffered: true });
    setTimeout(() => { obs.disconnect(); resolve(tasks); }, 3000);
  }));

  // ── 2. Resource 大小
  const resources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map(r => ({
      name: r.name.split('/').pop().split('?')[0],
      size: Math.round(r.transferSize / 1024),
      dur: Math.round(r.duration)
    })).filter(r => r.size > 0).sort((a,b) => b.size - a.size).slice(0, 15)
  );

  // ── 3. Canvas 數量 & 解析度
  const canvases = await page.evaluate(() =>
    Array.from(document.querySelectorAll('canvas')).map(c => ({
      id: c.id || c.dataset.role || '(none)',
      cssW: c.style.width || c.clientWidth + 'px',
      physW: c.width,
      physH: c.height,
      zIndex: c.style.zIndex
    }))
  );

  // ── 4. 記憶體（若有 performance.memory）
  const memory = await page.evaluate(() => {
    const m = performance.memory;
    if (!m) return null;
    return {
      usedMB: (m.usedJSHeapSize / 1048576).toFixed(1),
      totalMB: (m.totalJSHeapSize / 1048576).toFixed(1),
      limitMB: (m.jsHeapSizeLimit / 1048576).toFixed(1)
    };
  });

  // ── 5. 洗牌期間 Long Tasks
  await page.click('#startBtn');
  const longTasksShuffle = await page.evaluate(() => new Promise(resolve => {
    const tasks = [];
    const obs = new PerformanceObserver(list => {
      tasks.push(...list.getEntries().map(e => Math.round(e.duration)));
    });
    obs.observe({ type: 'longtask', buffered: false });
    setTimeout(() => { obs.disconnect(); resolve(tasks); }, 5000);
  }));

  const worstHome = longTasksHome.length ? Math.max(...longTasksHome.map(t => t.dur)) : 0;
  const worstShuffle = longTasksShuffle.length ? Math.max(...longTasksShuffle) : 0;

  return {
    longTasksHome: { count: longTasksHome.length, worstMs: worstHome, tasks: longTasksHome },
    longTasksShuffle: { count: longTasksShuffle.length, worstMs: worstShuffle },
    topResources: resources,
    canvases,
    memory,
    jsErrors: errors,
    pass: worstHome < 100 && worstShuffle < 150 && errors.length === 0
  };
}
