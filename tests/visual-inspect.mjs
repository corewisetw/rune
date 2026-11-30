async (page) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const BASE = 'D:/HAN/web/rune-divination/tests/screenshots/';

    await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // ── 1. 首頁全景 ─────────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 }); // iPhone 14
    await page.screenshot({ path: BASE + '01-homepage-mobile.png', fullPage: true });

    await page.setViewportSize({ width: 1280, height: 800 }); // Desktop
    await page.screenshot({ path: BASE + '02-homepage-desktop.png', fullPage: true });

    // ── 2. 點擊開始占卜 → 等洗牌完成 ────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#startBtn').click();
    // 拍洗牌進行中
    await page.waitForTimeout(1000);
    await page.screenshot({ path: BASE + '03-shuffle-animation.png' });

    // 等到結果頁
    await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: BASE + '04-result-top.png' });

    // 等翻牌完成
    await page.waitForTimeout(4000);
    await page.screenshot({ path: BASE + '05-result-after-flip.png', fullPage: true });

    // ── 3. 桌面版結果頁 ─────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: BASE + '06-result-desktop.png', fullPage: true });

    // ── 4. 點擊符石 → runeMeaningModal ──────────────────────────────
    await page.locator('#selectedRunes .result-rune').first().click();
    await page.waitForTimeout(600);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: BASE + '07-rune-meaning-modal-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: BASE + '08-rune-meaning-modal-desktop.png', fullPage: true });

    // 拍 X 按鈕位置
    const closeBtn = page.locator('#runeMeaningModal .modal__close');
    if (await closeBtn.count() > 0) {
        const box = await closeBtn.boundingBox();
        await page.screenshot({ path: BASE + '09-modal-close-btn-position.png' });
    }
    // 關閉 modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // ── 5. 漢堡選單 ─────────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: BASE + '10-side-menu.png' });
    await page.locator('#closeSideMenu').click();
    await page.waitForTimeout(300);

    // ── 6. 歷史紀錄 Drawer ───────────────────────────────────────────
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(300);
    await page.locator('[data-action="history"]').click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: BASE + '11-history-drawer.png', fullPage: true });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ── 7. 圖鑑 Drawer ──────────────────────────────────────────────
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(300);
    await page.locator('[data-action="intro"]').click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: BASE + '12-library-drawer.png', fullPage: true });
    // 點第一個符石查看詳情
    await page.locator('.rune-library__item').first().click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: BASE + '13-library-detail.png', fullPage: true });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ── 8. 返回首頁 ─────────────────────────────────────────────────
    await page.locator('#backBtn').click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: BASE + '14-back-to-homepage.png' });

    // ── 9. 桌面版首頁 ───────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: BASE + '15-homepage-desktop-final.png', fullPage: true });

    return { done: true, screenshots: 15 };
}
