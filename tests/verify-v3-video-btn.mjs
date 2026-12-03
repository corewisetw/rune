// verify-v3-video-btn.mjs
// 驗證：點「開始占卜」後 v3-shell 顯現、1-video.mp4 開始播放
// 跑法：node pool-run.mjs .wt/feat-interface-v3/tests/verify-v3-video-btn.mjs
async (page) => {
  const PORT = 'http://localhost:8024';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/');
  await page.waitForLoadState('networkidle');

  // shell 應該初始隱藏
  const shellInitDisplay = await page.evaluate(() =>
    document.getElementById('v3-shell')?.style.display
  );

  // 點「開始占卜」
  await page.click('#startBtn');
  await page.waitForTimeout(1000);

  // shell 應該已顯示
  const shellVisible = await page.evaluate(() => {
    const s = document.getElementById('v3-shell');
    return s && s.style.display !== 'none';
  });

  // 影片應該在播放（paused = false）
  const videoPaused = await page.evaluate(() =>
    document.getElementById('v3-vid-water')?.paused
  );

  const pass = shellInitDisplay === 'none' && shellVisible && videoPaused === false;

  await page.screenshot({
    path: 'D:/HAN/web/rune-divination/.wt/feat-interface-v3/tests/shots/v3-video-btn.png',
    fullPage: false
  });

  return {
    shellInitDisplay,
    shellVisible,
    videoPaused,
    pass
  };
};
