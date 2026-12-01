async (page) => {
    const PORT = 'http://localhost:8005'; // ← 歷史腳本（fix-shuffle-sharp worktree），改成你的 port
    const SHOT = 'D:/HAN/web/rune-divination.wt/fix-shuffle-sharp/tests/shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const click = () => page.evaluate(() => document.getElementById('startBtn')?.click());

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('http://localhost:8005/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await click();
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'D-shuffle-500ms.png' });
    await page.waitForTimeout(1000); await page.screenshot({ path: BASE + 'D-shuffle-1500ms.png' });
    await page.waitForTimeout(1000); await page.screenshot({ path: BASE + 'D-spread-2500ms.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: BASE + 'D-spread-4000ms.png' });
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'D-result-flipping.png' });
    await page.waitForTimeout(2500); await page.screenshot({ path: BASE + 'D-result-done.png' });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('http://localhost:8005/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await click();
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'M-shuffle-500ms.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: BASE + 'M-shuffle-2000ms.png' });
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(500);  await page.screenshot({ path: BASE + 'M-result-flipping.png' });
    await page.waitForTimeout(2500); await page.screenshot({ path: BASE + 'M-result-done.png' });

    return { done: true };
}
