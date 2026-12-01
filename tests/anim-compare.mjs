async (page) => {
    const PORT = 'http://localhost:8004'; // ← 歷史腳本（fix-anim-scale worktree），改成你的 port
    const SHOT = 'D:/HAN/web/rune-divination.wt/fix-anim-scale/tests/shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const click = () => page.evaluate(() => document.getElementById('startBtn')?.click());

    // ── Desktop 1280×800 ────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('http://localhost:8004/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: BASE + 'D1-home.png' });
    await click();
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'D2-shuffle.png' });
    await page.waitForTimeout(1200); await page.screenshot({ path: BASE + 'D3-shuffle2.png' });
    await page.waitForTimeout(1300); await page.screenshot({ path: BASE + 'D4-spread.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: BASE + 'D5-spread2.png' });
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'D6-result-flipping.png' });
    await page.waitForTimeout(2500); await page.screenshot({ path: BASE + 'D7-result-done.png' });

    // ── Mobile 390×844 ──────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('http://localhost:8004/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await click();
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'M2-shuffle.png' });
    await page.waitForTimeout(1200); await page.screenshot({ path: BASE + 'M3-shuffle2.png' });
    await page.waitForTimeout(1300); await page.screenshot({ path: BASE + 'M4-spread.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: BASE + 'M5-spread2.png' });
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'M6-result-flipping.png' });
    await page.waitForTimeout(3000); await page.screenshot({ path: BASE + 'M7-result-done.png' });

    return { done: true };
}
