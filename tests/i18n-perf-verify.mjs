// Measure locale-switch responsiveness and Long Tasks during a 5-second run.
// Run: node pool-run.mjs tests/i18n-perf-verify.mjs
async (page) => {
  const PORT = 'http://localhost:8009'; // Change to the worktree's assigned port when needed.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.addInitScript(() => {
    window.__localeLongTasks = [];
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver(list => {
        window.__localeLongTasks.push(...list.getEntries().map(entry => entry.duration));
      });
      observer.observe({ type: 'longtask', buffered: true });
      window.__localeLongTaskObserver = observer;
    }
  });

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.RuneApp && window.v3Controller);
  await page.waitForTimeout(1000); // Exclude startup work; measure steady-state locale switching.
  await page.evaluate(() => { window.__localeLongTasks.length = 0; });

  const metrics = await page.evaluate(async () => {
    const picker = document.getElementById('v3-language-select');
    const locales = [...picker.options].map(option => option.value);
    const originalLocale = picker.value;
    const originalStoredLocale = localStorage.getItem('rune_divination_language');
    const durations = [];
    const startedAt = performance.now();
    let iterations = 0;

    while (performance.now() - startedAt < 5000) {
      const nextLocale = locales[iterations % locales.length];
      const switchStartedAt = performance.now();
      picker.value = nextLocale;
      picker.dispatchEvent(new Event('change', { bubbles: true }));
      durations.push(performance.now() - switchStartedAt);
      iterations += 1;
      await new Promise(resolve => setTimeout(resolve, 80));
    }

    picker.value = originalLocale;
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    if (originalStoredLocale === null) localStorage.removeItem('rune_divination_language');
    else localStorage.setItem('rune_divination_language', originalStoredLocale);

    window.__localeLongTaskObserver?.disconnect();
    const longTasks = window.__localeLongTasks || [];
    return {
      durationMs: Math.round(performance.now() - startedAt),
      iterations,
      maxSwitchMs: Number(Math.max(0, ...durations).toFixed(2)),
      averageSwitchMs: Number((durations.reduce((sum, value) => sum + value, 0) / Math.max(1, durations.length)).toFixed(2)),
      longTaskCount: longTasks.length,
      worstLongTaskMs: Number(Math.max(0, ...longTasks).toFixed(2)),
    };
  });

  const pass = metrics.durationMs >= 5000
    && metrics.iterations >= 40
    && metrics.maxSwitchMs < 100
    && metrics.worstLongTaskMs < 100;
  return { pass, metrics };
}
