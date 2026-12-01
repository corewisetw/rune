async (page) => {
  const PORT = 'http://localhost:8007';
  const results = [];

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // ── A. 基本元素 ────────────────────────────────────────────────
  results.push({ test: 'A1 startBtn 可見',      pass: await page.locator('#startBtn').isVisible() });
  results.push({ test: 'A2 navHistoryBtn 可見',  pass: await page.locator('#navHistoryBtn').isVisible() });
  results.push({ test: 'A3 navIntroBtn 可見',    pass: await page.locator('#navIntroBtn').isVisible() });
  results.push({ test: 'A4 backBtn 首頁隱藏',    pass: !(await page.locator('#backBtn').isVisible()) });
  results.push({ test: 'A5 無JS錯誤',            pass: errors.length === 0, detail: errors[0] });

  // ── B. 圖鑑 modal ──────────────────────────────────────────────
  await page.click('#navIntroBtn');
  await page.waitForTimeout(700);
  const libDisplay = await page.locator('#runeLibraryModal').evaluate(el => getComputedStyle(el).display);
  results.push({ test: 'B1 圖鑑modal 開啟', pass: libDisplay !== 'none', detail: `display=${libDisplay}` });

  // 關掉
  await page.click('#closeRuneLibrary').catch(() => page.keyboard.press('Escape'));
  await page.waitForTimeout(400);

  // ── C. 歷史 modal ──────────────────────────────────────────────
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(700);
  const histDisplay = await page.locator('#historyModal').evaluate(el => getComputedStyle(el).display);
  results.push({ test: 'C1 歷史modal 開啟', pass: histDisplay !== 'none', detail: `display=${histDisplay}` });

  if (histDisplay !== 'none') {
    // 注入假資料 → 關掉再重開（讓 app 重新讀）
    await page.evaluate(() => {
      localStorage.setItem('rune_divination_cache', JSON.stringify([
        { id:'t1', type:'four-runes', category:'general', question:'測試問題',
          timestamp: Date.now()-60000,
          selectedRunes:[
            {name:'Fehu',    symbol:'ᚠ', chineseName:'財富', position:'top',    isReversed:false},
            {name:'Hagalaz', symbol:'ᚺ', chineseName:'冰雹', position:'left',   isReversed:true },
            {name:'Tiwaz',   symbol:'ᛏ', chineseName:'戰神', position:'center', isReversed:false},
            {name:'Berkano', symbol:'ᛒ', chineseName:'樺樹', position:'right',  isReversed:true },
          ],
          interpretation:'<p>測試解讀</p>'
        }
      ]));
    });
    await page.click('#closeHistory').catch(() => page.keyboard.press('Escape'));
    await page.waitForTimeout(300);
    await page.click('#navHistoryBtn');
    await page.waitForTimeout(700);

    const itemCount = await page.locator('#historyList .history__item').count();
    results.push({ test: 'C2 歷史列表有項目', pass: itemCount >= 1, detail: `count=${itemCount}` });

    // 先測清除按鈕（在列表頁時可見）
    const clearBtn = page.locator('#historyClear');
    if (await clearBtn.isVisible()) {
      const before = await clearBtn.textContent();
      await clearBtn.click();
      await page.waitForTimeout(300);
      const after = await clearBtn.textContent();
      results.push({ test: 'C4 清除按鈕 inline confirm', pass: before.trim() !== after.trim(), detail: `"${before.trim()}" → "${after.trim()}"` });
    }

    // 再測點項目看詳情
    if (itemCount > 0) {
      await page.locator('#historyList .history__item').first().click();
      await page.waitForTimeout(500);
      const detailVisible = await page.locator('#historyDetail').isVisible();
      results.push({ test: 'C3 點項目→詳情顯示', pass: detailVisible });
    }
    await page.click('#closeHistory').catch(() => page.keyboard.press('Escape'));
    await page.waitForTimeout(300);
  }

  // ── D. 點開始占卜 → 洗牌 canvas 出現 ─────────────────────────
  await page.click('#startBtn');
  const shuffleOk = await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('canvas')).some(c => parseInt(c.style.zIndex) >= 9000),
    { timeout: 5000 }
  ).then(() => true).catch(() => false);
  results.push({ test: 'D1 點開始→洗牌canvas出現', pass: shuffleOk });

  // ── 彙總 ──────────────────────────────────────────────────────
  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
