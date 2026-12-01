async (page) => {
    const PORT = 'http://localhost:8003'; // ← 歷史腳本（fix-ui-polish worktree），改成你的 port
    const SHOT = 'D:/HAN/web/rune-divination.wt/fix-ui-polish/tests/shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const results = [];

    await page.goto('http://localhost:8003/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    // ── 1. Brand rename ──────────────────────────────────────────────
    const logoText = await page.locator('.navbar__logo').textContent();
    results.push({ test: 'brand = Rune', pass: logoText.trim() === 'Rune', detail: logoText });

    // ── 2. body background not transparent ──────────────────────────
    const bodyBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    const bgNotTransparent = bodyBg !== 'rgba(0, 0, 0, 0)';
    results.push({ test: 'body background not transparent', pass: bgNotTransparent, detail: bodyBg });

    // ── 3. 首頁截圖（含 info-section，全頁）─────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: BASE + '01-home-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: BASE + '02-home-desktop.png', fullPage: true });

    // ── 4. 進結果頁，確認按鈕樣式 ────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#startBtn').click();
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 15000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: BASE + '03-result-after-flip.png', fullPage: true });

    // 分享結果按鈕顏色
    const shareClass = await page.locator('#shareBtn').getAttribute('class');
    results.push({ test: '分享結果 is btn--ghost', pass: (shareClass||'').includes('btn--ghost'), detail: shareClass });

    // ── 5. 開啟 rune meaning modal ───────────────────────────────────
    await page.locator('#selectedRunes .result-rune').first().click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: BASE + '04-rune-modal-mobile.png' });

    // X 按鈕位置（確認不在 viewport 右邊緣）
    const xBtn = page.locator('#runeMeaningModal .modal__close');
    const xBox = await xBtn.boundingBox();
    const vpWidth = 390;
    const xIsNotAtEdge = xBox && xBox.x < vpWidth - 50;
    results.push({ test: 'X button not at viewport edge', pass: xIsNotAtEdge, detail: xBox ? `x=${Math.round(xBox.x)}, vpWidth=${vpWidth}` : 'no box' });

    // Desktop modal
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: BASE + '05-rune-modal-desktop.png' });
    const xBoxD = await xBtn.boundingBox();
    const xIsNotAtDesktopEdge = xBoxD && xBoxD.x < 1280 - 100;
    results.push({ test: 'X button not at desktop edge', pass: xIsNotAtDesktopEdge, detail: xBoxD ? `x=${Math.round(xBoxD.x)}` : 'no box' });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ── 6. History drawer 高度填滿 ───────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(300);
    await page.locator('[data-action="history"]').click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: BASE + '06-history-drawer.png', fullPage: true });

    const drawerH = await page.evaluate(() => {
        const c = document.querySelector('#historyModal .modal__content');
        return c ? c.getBoundingClientRect().height : 0;
    });
    results.push({ test: 'drawer fills viewport height', pass: drawerH >= 844, detail: `height=${Math.round(drawerH)}` });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ── 7. Library drawer ────────────────────────────────────────────
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(300);
    await page.locator('[data-action="intro"]').click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: BASE + '07-library-drawer.png' });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // ── 8. Back → homepage ──────────────────────────────────────────
    await page.locator('#backBtn').click();
    await page.waitForTimeout(400);
    const onHome = await page.locator('#homepage:not([style*="display: none"])').count();
    results.push({ test: 'back to homepage', pass: onHome > 0 });
    await page.screenshot({ path: BASE + '08-after-back.png' });

    const pass = results.filter(r => r.pass).length;
    return { pass: pass === results.length, summary: `${pass}/${results.length}`, results };
}
