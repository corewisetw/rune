async (page) => {
  const PORT = 'http://localhost:8000';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.RuneApp && !!window.RUNE_CONFIG);

  const flow = await page.evaluate(async () => {
    const storageKey = window.RUNE_CONFIG.usageLimits.storageKey;
    const previousQuota = localStorage.getItem(storageKey);
    const NativeDate = window.Date;
    const beforeMidnight = new NativeDate(2026, 0, 15, 23, 59, 50, 0);
    let testNow = beforeMidnight.getTime();
    const afterMidnight = new NativeDate(beforeMidnight.getTime());
    afterMidnight.setDate(afterMidnight.getDate() + 1);
    afterMidnight.setHours(0, 0, 5, 0);
    const afterMidnightTime = afterMidnight.getTime();

    class ControlledDate extends NativeDate {
      constructor(...args) {
        if (args.length === 0) super(testNow);
        else super(...args);
      }
      static now() { return testNow; }
    }
    window.Date = ControlledDate;

    const beforeDate = new NativeDate(testNow).toLocaleDateString('sv-SE');
    const nextDate = new NativeDate(afterMidnightTime).toLocaleDateString('sv-SE');
    localStorage.setItem(storageKey, JSON.stringify({ date: beforeDate, count: 0 }));

    const app = window.RuneApp;
    app.aiInterpretationAvailable = true;
    app.aiInterpretationEnabled = true; // 本測試涵蓋 AI 開啟後的跨日額度重置
    await app._ensureAIServices();
    const originalInterpret = app.interpreter.interpret;
    let aiCalls = 0;
    app.interpreter.interpret = async () => {
      aiCalls += 1;
      return '<p>午夜後重新取得免費解讀</p>';
    };

    const makeSession = () => {
      const session = new DivinationSession('single-rune', 'love');
      session.addRune(new RuneCard({
        id: 'fehu', symbol: 'ᚠ', name: 'Fehu', chineseName: '費胡', meaning: '財富',
        keywords: [], upright: { short: '豐盛', detailed: '豐盛' },
        reversed: { short: '謹慎', detailed: '謹慎' },
      }));
      return session;
    };
    const attemptReading = async () => {
      app.currentSession = makeSession();
      await app.showResult();
    };

    try {
      for (let i = 0; i < 3; i += 1) await attemptReading();
      const usedAfterThreeBeforeMidnight = app.rateLimiter.getUsed();
      const aiCallsAfterThreeBeforeMidnight = aiCalls;
      const lockAfterThreeBeforeMidnight = !!document.querySelector('.rate-limit');

      await attemptReading();
      const usedAfterFourthBeforeMidnight = app.rateLimiter.getUsed();
      const aiCallsAfterFourthBeforeMidnight = aiCalls;
      const lockAfterFourthBeforeMidnight = !!document.querySelector('.rate-limit');

      testNow = afterMidnightTime;
      const usedImmediatelyAfterMidnight = app.rateLimiter.getUsed();
      const exceededImmediatelyAfterMidnight = app.rateLimiter.isExceeded();

      for (let i = 0; i < 3; i += 1) await attemptReading();
      const usedAfterThreeNewReadings = app.rateLimiter.getUsed();
      const remainingAfterThreeNewReadings = app.rateLimiter.getRemaining();
      const aiCallsAfterThreeNewReadings = aiCalls;
      const lockAfterThreeNewReadings = !!document.querySelector('.rate-limit');

      await attemptReading();
      const usedAfterFourthNewReading = app.rateLimiter.getUsed();
      const aiCallsAfterFourthNewReading = aiCalls;
      const lockAfterFourthNewReading = !!document.querySelector('.rate-limit');

      return {
        beforeDate,
        nextDate,
        usedAfterThreeBeforeMidnight,
        aiCallsAfterThreeBeforeMidnight,
        lockAfterThreeBeforeMidnight,
        usedAfterFourthBeforeMidnight,
        aiCallsAfterFourthBeforeMidnight,
        lockAfterFourthBeforeMidnight,
        usedImmediatelyAfterMidnight,
        exceededImmediatelyAfterMidnight,
        usedAfterThreeNewReadings,
        remainingAfterThreeNewReadings,
        aiCallsAfterThreeNewReadings,
        lockAfterThreeNewReadings,
        usedAfterFourthNewReading,
        aiCallsAfterFourthNewReading,
        lockAfterFourthNewReading,
        pass: beforeDate !== nextDate
          && usedAfterThreeBeforeMidnight === 3
          && aiCallsAfterThreeBeforeMidnight === 3
          && !lockAfterThreeBeforeMidnight
          && usedAfterFourthBeforeMidnight === 3
          && aiCallsAfterFourthBeforeMidnight === 3
          && lockAfterFourthBeforeMidnight
          && usedImmediatelyAfterMidnight === 0
          && !exceededImmediatelyAfterMidnight
          && usedAfterThreeNewReadings === 3
          && remainingAfterThreeNewReadings === 0
          && aiCallsAfterThreeNewReadings - aiCallsAfterFourthBeforeMidnight === 3
          && !lockAfterThreeNewReadings
          && usedAfterFourthNewReading === 3
          && aiCallsAfterFourthNewReading === aiCallsAfterThreeNewReadings
          && lockAfterFourthNewReading,
      };
    } finally {
      app.interpreter.interpret = originalInterpret;
      window.Date = NativeDate;
      if (previousQuota === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, previousQuota);
    }
  });

  return { ...flow, pageErrors, pass: flow.pass && pageErrors.length === 0 };
}
