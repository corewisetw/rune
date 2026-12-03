// Regression: reread must clear the inline pointer-events:none left after selecting 3 stones.
// Run from repository root: node pool-run.mjs .wt/fix-v3-stone-fall-speed/tests/v3-reread-stone-click-verify.mjs
async (page) => {
  const PORT = 'http://localhost:8026';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/');
  await page.waitForFunction(() => window.v3Controller);

  const result = await page.evaluate(() => {
    const controller = window.v3Controller;
    const canvas = document.getElementById('v3-stone-cvs');
    if (!canvas) return { pass: false, reason: 'stone canvas not found' };

    // Reproduce the inline state applied when the previous reading selected 3 stones.
    canvas.style.pointerEvents = 'none';
    canvas.style.cursor = 'default';
    controller.reset();

    const clearedOnReset = canvas.style.pointerEvents === '';
    // Enter the stone-picking stage again on the same canvas element.
    controller.state = 'STARFIELD';
    controller._startStonePhase();
    const inlinePointerEvents = canvas.style.pointerEvents;
    const computedPointerEvents = getComputedStyle(canvas).pointerEvents;
    const stageActive = document.getElementById('v3-stones').classList.contains('v3-stage--active');
    controller._stoneFx?.destroy();

    return {
      clearedOnReset,
      inlinePointerEvents,
      computedPointerEvents,
      stageActive,
      pass: clearedOnReset && inlinePointerEvents === '' && computedPointerEvents === 'auto' && stageActive,
    };
  });

  return result;
}
