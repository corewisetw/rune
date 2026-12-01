async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');

  // 1. 首頁
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v2-01-home.png' });

  // 2. 圖鑑 modal
  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v2-02-library.png' });
  await page.click('#closeRuneLibrary');
  await page.waitForTimeout(400);

  // 3. 占卜結果
  await page.click('#startBtn');
  await page.waitForTimeout(9000);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v2-03-result.png' });
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/v2-03-result-full.png', fullPage: true });

  // 4. 檢查
  const checks = await page.evaluate(() => {
    const navContent = document.querySelector('.navbar__content');
    const backBtn = document.getElementById('backBtn');
    const question = document.querySelector('.result-page__question');
    const wyrd = window.RUNES_DATA?.find(r => r.name === 'Wyrd');
    return {
      navContentJustify: getComputedStyle(navContent).justifyContent,
      backBtnLeft: backBtn ? getComputedStyle(backBtn).left : null,
      questionDisplay: question?.style.display,
      questionText: question?.textContent,
      wyrdName: wyrd?.chineseName,
    };
  });
  return checks;
}
