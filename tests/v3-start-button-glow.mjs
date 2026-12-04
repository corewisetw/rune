// tests/v3-start-button-glow.mjs
// 驗證 v3 首頁按鈕金色呼吸光暈、減少動態偏好與點擊流程。
// 跑法：node pool-run.mjs tests/v3-start-button-glow.mjs
async (page) => {
  const PORT = 'http://localhost:8004';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#v3-idle.v3-stage--active');

  const glow = await page.evaluate(() => {
    const frame = document.querySelector('#v3-idle .v3-breathing__frame');
    const text = document.querySelector('#v3-idle .v3-breathing__text');
    if (!frame || !text) return { found: false };

    const animations = document.getAnimations();
    const auraPulse = animations.find(animation => animation.animationName === 'v3-aura-pulse');
    const textPulse = animations.find(animation => animation.animationName === 'v3-text-pulse');
    if (!auraPulse || !textPulse) {
      return { found: true, animations: animations.map(a => a.animationName) };
    }

    auraPulse.pause();
    textPulse.pause();
    auraPulse.currentTime = 0;
    textPulse.currentTime = 0;
    const low = {
      border: getComputedStyle(frame).borderColor,
      shadow: getComputedStyle(frame).boxShadow,
      aura: getComputedStyle(frame, '::before').opacity,
      textOpacity: getComputedStyle(text).opacity,
    };

    auraPulse.currentTime = 1800;
    textPulse.currentTime = 1800;
    const high = {
      border: getComputedStyle(frame).borderColor,
      shadow: getComputedStyle(frame).boxShadow,
      aura: getComputedStyle(frame, '::before').opacity,
      textOpacity: getComputedStyle(text).opacity,
    };

    return {
      found: true,
      frameAnimation: getComputedStyle(frame).animationName,
      auraAnimation: auraPulse.animationName,
      duration: auraPulse.effect.getTiming().duration,
      iterationsInfinite: auraPulse.effect.getTiming().iterations === Infinity,
      low,
      high,
    };
  });

  const breathingGlow = glow.found
    && glow.frameAnimation === 'none'
    && glow.auraAnimation === 'v3-aura-pulse'
    && glow.duration === 3600
    && glow.iterationsInfinite
    && glow.low.shadow === glow.high.shadow
    && glow.low.border === glow.high.border
    && Number(glow.high.aura) > Number(glow.low.aura)
    && Number(glow.high.textOpacity) > Number(glow.low.textOpacity);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reducedMotionRespected = await page.evaluate(() => {
    const button = document.getElementById('v3-start-btn');
    const frame = document.querySelector('#v3-idle .v3-breathing__frame');
    const text = document.querySelector('#v3-idle .v3-breathing__text');
    return !!button && !!frame && !!text
      && getComputedStyle(button).animationName === 'none'
      && getComputedStyle(frame, '::before').animationName === 'none'
      && getComputedStyle(text).animationName === 'none';
  });

  await page.click('#v3-start-btn');
  const startsDivination = await page.waitForFunction(() =>
    !document.getElementById('v3-idle').classList.contains('v3-stage--active'),
    { timeout: 5000 },
  ).then(() => true).catch(() => false);

  return {
    breathingGlow,
    reducedMotionRespected,
    startsDivination,
    glow,
    errors: errors.slice(0, 3),
    pass: breathingGlow && reducedMotionRespected && startsDivination && errors.length === 0,
  }
}
