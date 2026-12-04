// tests/v3-overall-stone-label-glow.mjs
// 驗證系統自動揭示「整體」石頭時，槽位標籤也會發出金色呼吸光。
// 跑法：node pool-run.mjs tests/v3-overall-stone-label-glow.mjs
async (page) => {
  const PORT = 'http://localhost:8005';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.v3Controller);

  const dimBeforeReveal = await page.locator('[data-slot="3"] .v3-picked__label').evaluate(label =>
    getComputedStyle(label).textShadow === 'none'
  );

  // 走系統整體石頭登場流程；stub 後續轉場，只保留這裡要驗的揭示狀態。
  await page.evaluate(() => {
    const controller = window.v3Controller;
    controller.state = 'STONES';
    controller._startReveal = () => {};
    controller._stoneFx = {
      _imgPool: [{ src: new URL('assets/stones/rune-01-fehu.webp', location.href).href }],
      _backSrc: 'assets/images/rune-stones/front/rune-stone-back.webp',
    };
    controller._revealSystemStone();
  });

  const systemStoneFilled = await page.waitForFunction(() =>
    document.querySelector('[data-slot="3"]')?.classList.contains('v3-picked__item--filled'),
    { timeout: 3000 },
  ).then(() => true).catch(() => false);

  await page.waitForTimeout(600); // 等待標籤金色轉場完成
  const labelGlow = await page.locator('[data-slot="3"] .v3-picked__label').evaluate(label => {
    const animation = label.getAnimations().find(item => item.animationName === 'v3-overall-label-breathe');
    if (!animation) return { found: false };

    animation.pause();
    animation.currentTime = 0;
    const lowOpacity = Number(getComputedStyle(label).opacity);
    animation.currentTime = 1300;
    const highOpacity = Number(getComputedStyle(label).opacity);
    const style = getComputedStyle(label);
    return {
      found: true,
      animationName: animation.animationName,
      color: style.color,
      textShadow: style.textShadow,
      lowOpacity,
      highOpacity,
    };
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reducedMotionRespected = await page.locator('[data-slot="3"] .v3-picked__label').evaluate(label =>
    getComputedStyle(label).animationName === 'none'
      && getComputedStyle(label).textShadow !== 'none'
  );

  const glowPass = labelGlow.found
    && labelGlow.animationName === 'v3-overall-label-breathe'
    && labelGlow.color.includes('255, 226, 145')
    && labelGlow.textShadow !== 'none'
    && labelGlow.highOpacity > labelGlow.lowOpacity;

  return {
    dimBeforeReveal,
    systemStoneFilled,
    glowPass,
    reducedMotionRespected,
    labelGlow,
    errors: errors.slice(0, 3),
    pass: dimBeforeReveal && systemStoneFilled && glowPass && reducedMotionRespected && errors.length === 0,
  }
}
