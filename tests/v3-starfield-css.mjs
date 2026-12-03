// 驗證 starfield text CSS 分步淡入 + 文字正確
async (page) => {
  const PORT = 'http://localhost:8024';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');

  const css = await page.evaluate(async (port) => {
    const r = await fetch(port + '/css/v3-immersive.css');
    return r.text();
  }, PORT);

  // 副行有 1.8s delay
  const subHasDelay = /v3-starfield-text__sub[\s\S]*?1\.8s/.test(css);
  // 主行的 show 規則裡沒有 delay（extract just the main block）
  const mainBlock = css.match(/v3-starfield-text--on .v3-starfield-text__main\s*\{([^}]*)\}/)?.[1] ?? '';
  const mainNoDelay = mainBlock.includes('1.4s') && !mainBlock.includes('1.8s');
  // 淡出速度快（0.6s）
  const fastFadeout = css.includes('transition: opacity 0.6s ease');
  // 文字
  const html = await page.content();
  const mainText = html.includes('心已如止水');
  const subText  = html.includes('抬頭便是整片星空');

  return { subHasDelay, mainNoDelay, fastFadeout, mainText, subText,
           pass: subHasDelay && mainNoDelay && mainText && subText };
}
