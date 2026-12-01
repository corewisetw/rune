async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination/tests/ux-shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const shot = (n) => page.screenshot({ path: SHOT + n, fullPage: false });

    // ── Desktop ─────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await shot('D1-首頁.png');

    // 開始占卜
    await page.evaluate(() => document.getElementById('startBtn').click());
    await page.waitForTimeout(1000);
    await shot('D2-洗牌中.png');
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 20000 });
    await page.waitForTimeout(4000);
    await shot('D3-結果頁-上.png');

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
    await page.locator('.modal__close').first().click();
    await page.waitForTimeout(400);
    await page.locator('#navIntroBtn').click();
    await page.waitForTimeout(800);
    await shot('D8-符石介紹列表.png');

    // 點第一個符石
    await page.locator('.rune-library__item').first().click();
    await page.waitForTimeout(500);
    await shot('D9-符石詳情.png');
    await page.locator('.modal__close').first().click();
    await page.waitForTimeout(300);

    // ── Mobile ──────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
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
    await shot('M3-結果頁-解讀.png');

    // 漢堡選單
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(400);
    await shot('M4-漢堡選單.png');

    // 占卜紀錄
    await page.locator('[data-action="history"]').click();
    await page.waitForTimeout(800);
    await shot('M5-占卜紀錄.png');

    // 紀錄詳情
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(500);
    await shot('M6-紀錄詳情.png');

    return { done: true };
}
