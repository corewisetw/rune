async (page) => {
  const PORT = 'http://localhost:8000';
  const results = [];

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // ── A. 基本元素存在 ────────────────────────────────────────────
  const startBtn    = await page.locator('#startBtn').isVisible();
  const historyBtn  = await page.locator('#navHistoryBtn').isVisible();
  const introBtn    = await page.locator('#navIntroBtn').isVisible();
  const backBtn     = await page.locator('#backBtn').isVisible(); // 首頁應該隱藏
  results.push({ test: 'A1 startBtn 可見', pass: startBtn });
  results.push({ test: 'A2 navHistoryBtn 可見', pass: historyBtn });
  results.push({ test: 'A3 navIntroBtn 可見', pass: introBtn });
  results.push({ test: 'A4 backBtn 首頁應隱藏', pass: !backBtn });
  results.push({ test: 'A5 頁面無JS錯誤', pass: errors.length === 0, detail: errors[0] });

  // ── B. 點「盧恩符石圖鑑」→ modal 開 ───────────────────────────
  await page.click('#navIntroBtn');
  await page.waitForTimeout(600);
  const libraryOpen = await page.evaluate(() => {
    const m = document.querySelector('#runeLibraryModal, .modal--rune-library, [id*="Library"]');
    if (!m) return { found: false };
    const style = getComputedStyle(m);
    return {
      found: true,
      id: m.id,
      display: style.display,
      opacity: style.opacity,
      hasOpenClass: m.classList.contains('modal--open') || m.classList.contains('is-open'),
    };
  });
  const libraryPass = libraryOpen.found && libraryOpen.display !== 'none';
  results.push({ test: 'B1 圖鑑modal 開啟', pass: libraryPass, detail: JSON.stringify(libraryOpen) });

  // 關掉 modal（找關閉按鈕）
  if (libraryPass) {
    const closeBtn = page.locator('#closeRuneLibrary, .modal__close, [id*="close"], [class*="close"]').first();
    await closeBtn.click().catch(() => page.keyboard.press('Escape'));
    await page.waitForTimeout(400);
  } else {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  // ── C. 點「占卜紀錄」→ modal 開 ───────────────────────────────
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(600);
  const historyOpen = await page.evaluate(() => {
    const m = document.querySelector('#historyModal, .modal--history, [id*="history" i]');
    if (!m) return { found: false };
    const style = getComputedStyle(m);
    return {
      found: true,
      id: m.id,
      display: style.display,
      opacity: style.opacity,
      hasOpenClass: m.classList.contains('modal--open') || m.classList.contains('is-open'),
    };
  });
  const historyPass = historyOpen.found && historyOpen.display !== 'none';
  results.push({ test: 'C1 歷史modal 開啟', pass: historyPass, detail: JSON.stringify(historyOpen) });

  if (historyPass) {
    // 注入假資料後看列表
    await page.evaluate(() => {
      const fakeRecords = [
        {
          id: 't1', type: 'four-runes', category: 'general',
          question: '測試問題',
          timestamp: Date.now() - 60000,
          selectedRunes: [
            { name: 'Fehu',    symbol: 'ᚠ', chineseName: '財富', position: 'top',    isReversed: false },
            { name: 'Hagalaz', symbol: 'ᚺ', chineseName: '冰雹', position: 'left',   isReversed: true  },
            { name: 'Tiwaz',   symbol: 'ᛏ', chineseName: '戰神', position: 'center', isReversed: false },
            { name: 'Berkano', symbol: 'ᛒ', chineseName: '樺樹', position: 'right',  isReversed: true  },
          ],
          interpretation: '<p>測試解讀內容</p>'
        }
      ];
      localStorage.setItem('rune_divination_cache', JSON.stringify(fakeRecords));
    });

    // 重開 modal（讓它重新讀 localStorage）
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.click('#navHistoryBtn');
    await page.waitForTimeout(600);

    const itemCount = await page.locator('#historyList .history__item').count();
    results.push({ test: 'C2 歷史列表有項目', pass: itemCount >= 1, detail: `count=${itemCount}` });

    if (itemCount > 0) {
      await page.locator('#historyList .history__item').first().click();
      await page.waitForTimeout(500);
      const detailVisible = await page.locator('#historyDetail').isVisible();
      results.push({ test: 'C3 點項目→詳情顯示', pass: detailVisible });
    }

    // 清除按鈕 inline confirm
    const clearBtn = page.locator('#historyClear');
    if (await clearBtn.isVisible()) {
      const textBefore = await clearBtn.textContent();
      await clearBtn.click();
      await page.waitForTimeout(300);
      const textAfter = await clearBtn.textContent();
      results.push({ test: 'C4 清除按鈕 inline confirm', pass: textBefore !== textAfter, detail: `${textBefore} → ${textAfter}` });
    }

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  // ── D. 點「開始占卜」→ 洗牌出現 ──────────────────────────────
  await page.click('#startBtn');
  const shuffleAppeared = await page.waitForFunction(() => {
    return Array.from(document.querySelectorAll('canvas')).some(
      c => parseInt(c.style.zIndex) >= 9000
    );
  }, { timeout: 4000 }).then(() => true).catch(() => false);
  results.push({ test: 'D1 點開始→洗牌canvas出現', pass: shuffleAppeared });

  // 等結果頁
  const resultVisible = await page.waitForSelector('#resultPage:not(.page--hidden)', {
    timeout: 15000
  }).then(() => true).catch(() => false);
  results.push({ test: 'D2 洗牌完→結果頁出現', pass: resultVisible });

  if (resultVisible) {
    await page.waitForTimeout(500);

    const cardCount = await page.locator('#selectedRunes .result-rune-card__canvas').count();
    results.push({ test: 'D3 結果頁有4張符石canvas', pass: cardCount === 4, detail: `found ${cardCount}` });

    const backBtnVisible = await page.locator('#backBtn').isVisible();
    results.push({ test: 'D4 結果頁 backBtn 顯示', pass: backBtnVisible });

    // AI 解讀（等久一點）
    await page.waitForTimeout(3000);
    const interpretation = await page.locator('#interpretationText').textContent().catch(() => '');
    results.push({ test: 'D5 AI解讀有文字', pass: interpretation.trim().length > 0, detail: `${interpretation.trim().slice(0,30)}…` });

    // 點返回 → 回首頁
    await page.click('#backBtn');
    await page.waitForTimeout(600);
    const homeVisible = await page.locator('#homepage:not(.page--hidden)').isVisible().catch(() => false);
    results.push({ test: 'D6 點返回→回首頁', pass: homeVisible });
  }

  // ── 彙總 ──────────────────────────────────────────────────────
  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => r.test),
    results,
  }
}
