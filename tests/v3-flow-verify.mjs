// End-to-end V3 flow: start → stones → result → reread → stones clickable again.
// Run from repository root: node pool-run.mjs .wt/fix-v3-stone-fall-speed/tests/v3-flow-verify.mjs
async (page) => {
  const PORT = 'http://localhost:8026';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/');
  await page.waitForFunction(() => window.v3Controller && window.RuneApp);

  // Keep the test deterministic and skip waiting for the full meditation video.
  await page.evaluate(() => {
    HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    window.RuneApp.aiInterpretationEnabled = false;
  });

  const waitUntil = async (predicate, timeoutMs, description, arg) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await page.evaluate(predicate, arg)) return;
      await page.waitForTimeout(100);
    }
    throw new Error(`Timed out waiting for ${description}`);
  };

  const beginStonePhase = async () => {
    // Call the same handler directly; the breathing animation continuously moves its button.
    await page.evaluate(() => window.v3Controller._onStart());
    await page.waitForTimeout(600);
    const startState = await page.evaluate(() => window.v3Controller.state);
    if (startState !== 'VIDEO_A') throw new Error(`failed to enter VIDEO_A: ${startState}`);
    await page.waitForTimeout(50); // allow the one-shot ended listener to attach
    await page.evaluate(() => document.getElementById('v3-vid-water').dispatchEvent(new Event('ended')));
    await waitUntil(() => window.v3Controller.state === 'STONES', 15000, 'STONES');
    await waitUntil(() => {
      const fx = window.v3Controller._stoneFx;
      return fx?._imgPool.length >= 5 && fx._stones.length >= 5;
    }, 6000, 'rune images and falling stones');
  };

  const clickNextStone = async (expectedCount) => {
    await waitUntil(() => {
      const fx = window.v3Controller?._stoneFx;
      return fx?._stones.some(s => !s.dead && !s.dying && !s.selecting && s.y > 0 && s.y < fx._H);
    }, 10000, 'visible selectable stone');
    const point = await page.evaluate(() => {
      const fx = window.v3Controller._stoneFx;
      const stone = fx._stones.find(s => !s.dead && !s.dying && !s.selecting && s.y > 0 && s.y < fx._H);
      const rect = fx.canvas.getBoundingClientRect();
      return { x: rect.left + stone.x, y: rect.top + stone.y };
    });
    await page.mouse.click(point.x, point.y);
    try {
      await waitUntil(count =>
        window.v3Controller._selectedRuneIds.filter(id => id !== null).length >= count,
        3000,
        `selection ${expectedCount}`,
        expectedCount
      );
    } catch {
      const debug = await page.evaluate(() => ({
        state: window.v3Controller.state,
        selected: window.v3Controller._selectedRuneIds,
        pointerEvents: getComputedStyle(document.getElementById('v3-stone-cvs')).pointerEvents,
        rect: (() => { const r = document.getElementById('v3-stone-cvs').getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })(),
      }));
      throw new Error(`failed to select ${expectedCount}: ${JSON.stringify(debug)}`);
    }
  };

  await beginStonePhase();
  const fallingSpeed = await page.evaluate(() => {
    const speeds = window.v3Controller._stoneFx._stones.map(stone => stone.vy);
    return {
      count: speeds.length,
      min: Math.min(...speeds),
      max: Math.max(...speeds),
      pass: speeds.length >= 5 && speeds.every(speed => speed >= 1.6 && speed < 2.6),
    };
  });
  await clickNextStone(1);
  await clickNextStone(2);
  await clickNextStone(3);

  const lockedAfterThree = await page.evaluate(() =>
    getComputedStyle(document.getElementById('v3-stone-cvs')).pointerEvents === 'none'
  );
  await waitUntil(() => window.v3Controller.state === 'RESULT', 20000, 'RESULT');
  await waitUntil(() => document.querySelectorAll('#selectedRunes .v3-spread__item').length === 4, 10000, 'four result stones');
  await waitUntil(() => getComputedStyle(document.getElementById('v3-shell')).display === 'none', 5000, 'result shell fade-out');

  await page.locator('#newDivinationBtn').click();
  await waitUntil(() => window.v3Controller.state === 'IDLE', 5000, 'IDLE after reread');
  const resetCanvasStyle = await page.evaluate(() => {
    const canvas = document.getElementById('v3-stone-cvs');
    return { pointerEvents: canvas.style.pointerEvents, cursor: canvas.style.cursor };
  });

  await beginStonePhase();
  await clickNextStone(1);
  const secondRunPick = await page.evaluate(() => ({
    count: window.v3Controller._selectedRuneIds.filter(id => id !== null).length,
    pointerEvents: getComputedStyle(document.getElementById('v3-stone-cvs')).pointerEvents,
  }));

  const pass = fallingSpeed.pass && lockedAfterThree && resetCanvasStyle.pointerEvents === '' &&
    resetCanvasStyle.cursor === '' && secondRunPick.count === 1 &&
    secondRunPick.pointerEvents === 'auto';
  return {
    pass,
    fallingSpeed,
    lockedAfterThree,
    resultStoneCount: 4,
    resetCanvasStyle,
    secondRunPick,
  };
}
