async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: SHOT + 'mob-01-home.png' });

  // 確認 navbar 狀態
  const navState = await page.evaluate(() => {
    const menuBtn  = document.getElementById('menuBtn');
    const histBtn  = document.getElementById('navHistoryBtn');
    const introBtn = document.getElementById('navIntroBtn');
    const s = el => el ? {
      display:    getComputedStyle(el).display,
      visibility: getComputedStyle(el).visibility,
      width:      Math.round(el.getBoundingClientRect().width),
    } : null;
    return { menuBtn: s(menuBtn), histBtn: s(histBtn), introBtn: s(introBtn) };
  });

  // 點「占卜紀錄」→ historyModal
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'mob-02-history.png' });
  await page.click('#closeHistory').catch(() => {});
  await page.waitForTimeout(300);

  // 點「盧恩符石圖鑑」→ libraryModal
  await page.click('#navIntroBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'mob-03-library.png' });
  await page.click('#closeRuneLibrary').catch(() => {});
  await page.waitForTimeout(300);

  return { navState }
}
