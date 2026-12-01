async (page) => {
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // 注入歷史資料（模擬 toJSON 儲存的格式：沒有 upright/reversed）
  await page.evaluate(() => {
    const fakeRecords = [{
      id: 't1', type: 'four-runes', category: 'general',
      question: '測試問題',
      timestamp: Date.now() - 60000,
      selectedRunes: [
        { name: 'Fehu',    symbol: 'ᚠ', chineseName: '財富', position: 'top',    isReversed: false },
        { name: 'Hagalaz', symbol: 'ᚺ', chineseName: '冰雹', position: 'left',   isReversed: true  },
        { name: 'Tiwaz',   symbol: 'ᛏ', chineseName: '戰神', position: 'center', isReversed: false },
        { name: 'Wyrd',    symbol: '⊙', chineseName: '空白', position: 'right',  isReversed: true  },
      ],
      interpretation: '<p>測試解讀</p>'
    }];
    localStorage.setItem('rune_divination_cache', JSON.stringify(fakeRecords));
  });

  // 開歷史 modal
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(600);

  // 點第一筆
  await page.locator('#historyList .history__item').first().click();
  await page.waitForTimeout(600);

  const detailVisible = await page.locator('#historyDetail').isVisible();
  results.push({ test: '1. 歷史詳情顯示', pass: detailVisible });

  // 歷史詳情用 .hd-rune 渲染（非 canvas），確認有符石格
  const runeCards = page.locator('#historyDetail .hd-rune');
  const cardCount = await runeCards.count();
  results.push({ test: '2. 詳情有 hd-rune 符石格', pass: cardCount > 0, detail: `count=${cardCount}` });

  // 驗 fromJSON 補回 upright/reversed
  const runeCheck = await page.evaluate(() => {
    // 直接測試 RuneCard.fromJSON 是否能正確補回資料
    const minJson = { name: 'Fehu', chineseName: '財富', isReversed: false, position: 'top' };
    try {
      const card = RuneCard.fromJSON(minJson);
      return {
        hasUpright:  card.upright != null,
        hasReversed: card.reversed != null,
        detailed:    card.getDetailedInterpretation(),
        short:       card.getShortInterpretation(),
        error: null,
      };
    } catch (e) {
      return { error: e.message };
    }
  });

  results.push({ test: '3. fromJSON 補回 upright/reversed', pass: runeCheck.hasUpright && runeCheck.hasReversed, detail: JSON.stringify(runeCheck) });
  results.push({ test: '4. getDetailedInterpretation 不爆', pass: !runeCheck.error && runeCheck.detailed?.length > 0, detail: runeCheck.detailed?.slice(0, 30) });

  // Wyrd（空白符石，id 存的可能不同）也測一下
  const wyrdCheck = await page.evaluate(() => {
    const minJson = { name: 'Wyrd', chineseName: '空白', isReversed: true, position: 'right' };
    try {
      const card = RuneCard.fromJSON(minJson);
      return {
        hasUpright:  card.upright != null,
        hasReversed: card.reversed != null,
        detailed:    card.getDetailedInterpretation(),
        error: null,
      };
    } catch (e) {
      return { error: e.message };
    }
  });
  results.push({ test: '5. Wyrd fromJSON 不爆', pass: !wyrdCheck.error && wyrdCheck.detailed != null, detail: wyrdCheck.error || wyrdCheck.detailed?.slice(0, 20) });

  results.push({ test: '6. 無JS錯誤', pass: errors.length === 0, detail: errors[0] });

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
