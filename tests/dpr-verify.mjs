async (page) => {
    const PORT = 'http://localhost:8006'; // ← 歷史腳本（fix-canvas-dpr worktree），改成你的 port
    const SHOT = 'D:/HAN/web/rune-divination.wt/fix-canvas-dpr/tests/shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const click = () => page.evaluate(() => document.getElementById('startBtn')?.click());

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('http://localhost:8006/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    // 驗證 canvas 物理尺寸是否正確
    const canvasInfo = await page.evaluate(() => {
        const c = document.querySelector('canvas');
        return { bgCanvas: { w: c?.width, h: c?.height, cssW: c?.clientWidth, cssH: c?.clientHeight } };
    });

    await click();
    await page.waitForTimeout(400);

    const shuffleInfo = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('canvas'));
        return all.map(c => ({
            role: c.dataset.role,
            physW: c.width, physH: c.height,
            logicalW: c._logicalW, logicalH: c._logicalH,
            cssW: c.clientWidth,
        }));
    });

    await page.screenshot({ path: BASE + 'D-shuffle-500ms.png' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: BASE + 'D-shuffle-1700ms.png' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: BASE + 'D-spread-3200ms.png' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: BASE + 'D-spread-4700ms.png' });

    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: BASE + 'D-result-flipping.png' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: BASE + 'D-result-done.png' });

    return { canvasInfo, shuffleInfo };
}
