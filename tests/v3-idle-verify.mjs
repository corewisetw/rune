/**
 * v3-idle-verify.mjs
 * 驗證：IDLE_STANDBY 畫面 + timeupdate 邏輯 + stagger CSS + 800ms 等待
 * 跑法：node pool-run.mjs tests/v3-idle-verify.mjs（從主倉庫根執行）
 */
async (page) => {
  const PORT = 'http://localhost:8024';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/');
  await page.waitForTimeout(1500);

  // ── 1. IDLE_STANDBY 存在且可見
  const shellVisible  = await page.isVisible('#v3-shell');
  const idleVisible   = await page.isVisible('#v3-idle');
  const floatBox      = await page.isVisible('.v3-idle__float-box');
  const hintText      = await page.$eval('.v3-idle__hint', el => el.textContent.trim()).catch(() => '');
  const startBtn      = await page.isVisible('#v3-start-btn');

  // ── 2. 浮動框有 animation（breathing）
  const floatAnim = await page.$eval('.v3-idle__float-box', el => {
    const s = getComputedStyle(el);
    return s.animationName;
  }).catch(() => '');

  // ── 3. 影片元素存在且 src 指向正確
  const videoSrc = await page.$eval('#v3-vid-water', el => el.src || el.getAttribute('src')).catch(() => '');
  const videoOk  = videoSrc.includes('1-video.mp4');

  // ── 4. STONE_TRIGGER_T 常數存在於 JS（靜態分析）
  const jsText = await page.evaluate(() => {
    const scripts = [...document.querySelectorAll('script[src]')]
      .map(s => s.src).filter(s => s.includes('ImmersiveController'));
    return scripts;
  });
  // 用 fetch 讀 JS 原始碼確認常數存在
  const jsContent = await page.evaluate(async (port) => {
    const r = await fetch(port + '/js/v3/ImmersiveController.js');
    return r.text();
  }, PORT);
  const hasTriggerT  = jsContent.includes('STONE_TRIGGER_T = 2.5');
  const hasTimeupdate= jsContent.includes("addEventListener('timeupdate'");
  const has800ms     = jsContent.includes('_revealSystemStone(), 800)');
  const hasDuringFn  = jsContent.includes('_startStonePhaseDuringVideo');

  // ── 5. CSS stagger 存在
  const cssText = await page.evaluate(async (port) => {
    const r = await fetch(port + '/css/v3-immersive.css');
    return r.text();
  }, PORT);
  const hasStagger1 = cssText.includes('animation-delay: 0.15s');
  const hasStagger4 = cssText.includes('animation-delay: 0.75s');
  const hasOpacity0 = cssText.includes('opacity: 0;\n  animation: v3-card-rise');

  // ── 6. 截圖
  const { mkdirSync } = await import('fs');
  mkdirSync(SHOT, { recursive: true });
  await page.screenshot({ path: SHOT + 'idle-standby.png', fullPage: false });

  const results = {
    shellVisible, idleVisible, floatBox,
    hintText: hintText === '請靜心沉思',
    startBtn,
    floatAnimation: floatAnim.includes('v3-idle-breathe'),
    videoSrc: videoOk,
    // JS 邏輯
    hasTriggerT, hasTimeupdate, has800ms, hasDuringFn,
    // CSS stagger
    hasStagger1, hasStagger4, hasOpacity0,
  };

  const pass = Object.values(results).every(Boolean);
  return { pass, results };
};
