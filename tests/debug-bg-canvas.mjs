async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination/tests/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    const info = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('canvas'));
        return {
            canvasCount: all.length,
            canvases: all.map(c => ({
                id: c.id,
                role: c.dataset.role,
                zIndex: c.style.zIndex,
                position: c.style.position,
                cssText: c.style.cssText.substring(0, 120),
                physW: c.width,
                physH: c.height,
                cssW: c.clientWidth,
                cssH: c.clientHeight,
            })),
            floatingRunesRunning: window.canvasFx?.currentBg?.running,
            lw: window.canvasFx?.currentBg?._lw,
            lh: window.canvasFx?.currentBg?._lh,
            floatingClass: window.canvasFx?.currentBg?.constructor?.name,
        };
    });

    // 截圖看背景
    await page.screenshot({ path: SHOT + 'debug-bg.png' });

    return { errors, info };
}
