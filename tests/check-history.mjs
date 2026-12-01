async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/');
  await page.waitForLoadState('networkidle');

  // 注入假紀錄（用正確的 storage key）
  await page.evaluate(() => {
    const fakeRecords = [
      {
        id:'t1', type:'four-runes', category:'general', question:'我的事業方向對嗎？',
        timestamp: Date.now()-60000,
        selectedRunes:[
          {name:'Fehu',    symbol:'ᚠ', chineseName:'財富', position:'top',   isReversed:false},
          {name:'Hagalaz', symbol:'ᚺ', chineseName:'冰雹', position:'left',  isReversed:true},
          {name:'Tiwaz',   symbol:'ᛏ', chineseName:'戰神', position:'center',isReversed:false},
          {name:'Berkano', symbol:'ᛒ', chineseName:'樺樹', position:'right', isReversed:true},
        ],
        interpretation:'<p>測試解讀</p>'
      },
      {
        id:'t2', type:'four-runes', category:'general', question:'',
        timestamp: Date.now()-120000,
        selectedRunes:[
          {name:'Uruz',symbol:'ᚢ',chineseName:'野牛',position:'top',  isReversed:false},
          {name:'Jera', symbol:'ᛃ',chineseName:'收穫',position:'left', isReversed:false},
          {name:'Wyrd', symbol:'⊙',chineseName:'空白',position:'center',isReversed:true},
          {name:'Isa',  symbol:'ᛁ',chineseName:'冰',  position:'right',isReversed:true},
        ],
        interpretation:''
      }
    ];
    localStorage.setItem('rune_divination_cache', JSON.stringify(fakeRecords));
  });

  await page.click('#navHistoryBtn');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/h-list.png' });

  // 清除按鈕 inline confirm
  const cb = page.locator('#historyClear');
  const before = await cb.textContent();
  await cb.click();
  await page.waitForTimeout(300);
  const after = await cb.textContent();
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/h-list-confirm.png' });

  // 詳情
  await page.locator('.history__item').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/h-detail.png' });

  return { clearBefore: before, clearAfter: after };
}
