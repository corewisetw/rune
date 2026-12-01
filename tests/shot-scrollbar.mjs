async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // 注入多筆假資料讓列表夠長
  await page.evaluate(() => {
    const names = ['Fehu','Uruz','Thurisaz','Ansuz','Raidho','Kenaz','Gebo','Wunjo'];
    const records = names.map((n, i) => ({
      id: 't'+i, type: 'four-runes', category: 'general',
      question: `測試問題 ${i+1}：${n} 的能量如何影響我的生活？`,
      timestamp: Date.now() - i*3600000,
      selectedRunes: [
        {name:'Fehu',    symbol:'ᚠ', chineseName:'財富', position:'top',    isReversed:false},
        {name:'Hagalaz', symbol:'ᚺ', chineseName:'冰雹', position:'left',   isReversed:true},
        {name:'Tiwaz',   symbol:'ᛏ', chineseName:'戰神', position:'center', isReversed:false},
        {name:'Berkano', symbol:'ᛒ', chineseName:'樺樹', position:'right',  isReversed:true},
      ],
      interpretation: `<p><strong>過去影響</strong>——${n} 正位：測試解讀。</p>`.repeat(3)
    }));
    localStorage.setItem('rune_divination_cache', JSON.stringify(records));
  });

  // 歷史 modal（列表夠長會出現滾軸）
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'scrollbar-history-list.png' });

  // 點進詳情（詳情內容也長）
  await page.locator('#historyList .history__item').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'scrollbar-history-detail.png' });
  await page.click('#closeHistory'); await page.waitForTimeout(400);

  // 符石含義 modal
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'scrollbar-rune-modal.png' });

  return { done: true }
}
