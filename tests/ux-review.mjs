async (page) => {
    const PORT = 'http://localhost:8007'; // chore/deploy-prep worktree port
    const SHOT = 'D:/HAN/web/rune-divination/.wt/chore-deploy-prep/tests/deploy-ux-shots/';
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    const shot = (n) => page.screenshot({ path: SHOT + n, fullPage: false });

    // ── Desktop ─────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      sessionStorage.removeItem('rune_last_result');
      localStorage.removeItem(window.RUNE_CONFIG.usageLimits.storageKey);
      localStorage.removeItem('rune_divination_cache');
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await shot('D1-首頁.png');

    // 開始占卜
    await page.evaluate(() => document.getElementById('startBtn').click());
    await page.waitForTimeout(1000);
    await shot('D2-洗牌中.png');
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 20000 });
    await page.waitForTimeout(4000);
    await shot('D3-結果頁-上.png');
    const desktopLayout = await page.evaluate(() => {
      const rect = selector => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const { top, right, bottom, left } = el.getBoundingClientRect();
        return { top, right, bottom, left };
      };
      return {
        viewportHeight: window.innerHeight,
        actions: rect('.result-actions'),
        interpretation: rect('.interpretation'),
        runeCards: Array.from(document.querySelectorAll('.result-rune-card')).map(el => {
          const { top, right, bottom, left } = el.getBoundingClientRect();
          return { top, right, bottom, left };
        }),
        runeItems: Array.from(document.querySelectorAll('#selectedRunes .result-rune')).map(el => {
          const { top, right, bottom, left } = el.getBoundingClientRect();
          return { top, right, bottom, left };
        }),
      };
    });
    const desktopCardBottom = Math.max(...desktopLayout.runeCards.map(card => card.bottom));
    const desktopSpreadBottom = Math.max(...desktopLayout.runeItems.map(item => item.bottom));
    if (desktopLayout.interpretation.bottom > desktopLayout.actions.top + 1) {
      throw new Error(`Desktop interpretation overlaps fixed actions: ${JSON.stringify(desktopLayout)}`);
    }
    if (desktopCardBottom > desktopLayout.actions.top + 1 || desktopSpreadBottom > desktopLayout.actions.top + 1) {
      throw new Error(`Desktop rune spread overlaps fixed actions: ${JSON.stringify(desktopLayout)}`);
    }

    // 捲到底看解讀
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    await shot('D4-結果頁-解讀.png');

    // 點第一張卡片開含義modal
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.locator('#selectedRunes .result-rune').first().click();
    await page.waitForTimeout(500);
    await shot('D5-符石含義modal.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // navbar 占卜紀錄
    await page.locator('#navHistoryBtn').click();
    await page.waitForTimeout(800);
    await shot('D6-占卜紀錄列表.png');

    // 點開第一筆
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(500);
    await shot('D7-紀錄詳情.png');

    // 返回 → 符石介紹
    await page.locator('#closeHistory').click();
    await page.waitForTimeout(400);
    await page.locator('#navIntroBtn').click();
    await page.waitForTimeout(800);
    await shot('D8-符石介紹列表.png');

    // 點第一個符石
    await page.locator('.rune-library__item').first().click();
    await page.waitForTimeout(500);
    await shot('D9-符石詳情.png');
    await page.locator('#closeRuneLibrary').click();
    await page.waitForTimeout(300);

    // ── Mobile ──────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    // The desktop flow intentionally stored a last-result session; clear it to inspect mobile home.
    await page.evaluate(() => sessionStorage.removeItem('rune_last_result'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await shot('M1-首頁.png');

    // 開始占卜
    await page.evaluate(() => document.getElementById('startBtn').click());
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 20000 });
    await page.waitForTimeout(4000);
    await shot('M2-結果頁.png');

    // 捲到解讀
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const mobileLayout = await page.evaluate(() => {
      const reading = document.querySelector('.interpretation');
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        readingHeight: reading.clientHeight,
        readingContentHeight: reading.scrollHeight,
        readingOverflowY: getComputedStyle(reading).overflowY,
      };
    });
    if (mobileLayout.documentWidth > mobileLayout.viewportWidth + 1) {
      throw new Error(`Mobile horizontal overflow: ${mobileLayout.documentWidth}px > ${mobileLayout.viewportWidth}px`);
    }
    if (mobileLayout.readingContentHeight > mobileLayout.readingHeight + 1) {
      throw new Error(`Mobile interpretation is nested-scroll clipped: ${JSON.stringify(mobileLayout)}`);
    }
    await shot('M3-結果頁-解讀.png');

    // 手機版導覽列直接顯示功能按鈕，沒有漢堡選單
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await shot('M4-手機導覽列.png');

    // 占卜紀錄
    await page.locator('#navHistoryBtn').click();
    await page.waitForTimeout(800);
    await shot('M5-占卜紀錄.png');

    // 紀錄詳情
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(500);
    await shot('M6-紀錄詳情.png');

    if (pageErrors.length) throw new Error(`Browser JavaScript errors: ${pageErrors.join('; ')}`);
    return { done: true, desktopLayout, mobileLayout, pageErrors };
}
