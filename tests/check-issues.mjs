async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/issue-01-home.png' });

  // 開啟盧恩圖鑑
  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/issue-02-library.png' });
  await page.click('#closeRuneLibrary');
  await page.waitForTimeout(400);

  // 跑占卜到結果頁
  await page.click('#startBtn');
  await page.waitForTimeout(9000);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/issue-03-result.png' });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/issue-03-result-full.png', fullPage: true });

  return { done: true };
}
