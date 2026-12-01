async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/ux/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 390, height: 844 }); // iPhone 14

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // 注入多筆假資料
  await page.evaluate(() => {
    const names = ['Fehu','Uruz','Thurisaz','Ansuz','Raidho'];
    localStorage.setItem('rune_divination_cache', JSON.stringify(
      names.map((n, i) => ({
        id:'t'+i, type:'four-runes', category:'general',
        question:`測試問題 ${i+1}`,
        timestamp: Date.now()-i*3600000,
        selectedRunes:[
          {name:'Fehu',symbol:'ᚠ',chineseName:'財富',position:'top',isReversed:false},
          {name:'Hagalaz',symbol:'ᚺ',chineseName:'冰雹',position:'left',isReversed:true},
          {name:'Tiwaz',symbol:'ᛏ',chineseName:'戰神',position:'center',isReversed:false},
          {name:'Berkano',symbol:'ᛒ',chineseName:'樺樹',position:'right',isReversed:true},
        ],
        interpretation:'<p>測試解讀。</p>'.repeat(5)
      }))
    ));
  });

  // 歷史 modal（5 筆）
  await page.evaluate(() => document.getElementById('navHistoryBtn').click());
  await page.waitForTimeout(600);
  await page.screenshot({ path: SHOT + 'mob-history-list.png' });

  // 滾動 body
  await page.evaluate(() => {
    const body = document.querySelector('#historyModal .modal__body');
    if (body) body.scrollTop = 100;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: SHOT + 'mob-history-scrolled.png' });

  // 詳情頁（內容長）
  await page.evaluate(() => {
    const body = document.querySelector('#historyModal .modal__body');
    if (body) body.scrollTop = 0;
    document.querySelector('#historyList .history__item')?.click();
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'mob-history-detail.png' });

  // 滾動詳情
  await page.evaluate(() => {
    const body = document.querySelector('#historyModal .modal__body');
    if (body) body.scrollTop = 80;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: SHOT + 'mob-history-detail-scroll.png' });

  await page.evaluate(() => document.getElementById('closeHistory').click());
  await page.waitForTimeout(400);

  // 符石含義 modal
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: SHOT + 'mob-rune-modal.png' });

  // 滾動內容
  await page.evaluate(() => {
    const body = document.getElementById('runeMeaningBody');
    if (body) body.scrollTop = 60;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: SHOT + 'mob-rune-modal-scroll.png' });

  // 量尺寸和 overflow
  const info = await page.evaluate(() => {
    const histBody = document.querySelector('#historyModal .modal__body');
    const runeBody = document.getElementById('runeMeaningBody');
    return {
      histModal: { scrollH: histBody?.scrollHeight, clientH: histBody?.clientHeight,
        overflows: (histBody?.scrollHeight ?? 0) > (histBody?.clientHeight ?? 0) },
      runeModal: { scrollH: runeBody?.scrollHeight, clientH: runeBody?.clientHeight,
        overflows: (runeBody?.scrollHeight ?? 0) > (runeBody?.clientHeight ?? 0) },
    };
  });

  return info;
}
