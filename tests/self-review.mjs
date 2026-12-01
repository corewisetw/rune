async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination/tests/self-review-shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);

    // 1. 首頁 desktop
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({ path: SHOT + '01-home-desktop.png' });

    // 2. 首頁 mobile
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: SHOT + '02-home-mobile.png' });

    // 診斷：canvas + DOM 背景
    const diag = await page.evaluate(() => {
        const getCS = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const s = window.getComputedStyle(el);
            return { bgColor: s.backgroundColor, bg: s.backgroundImage?.substring(0,60), zIndex: s.zIndex };
        };
        const cnv = document.querySelector('canvas[style*="z-index: -1"]');
        const cnvPx = (() => {
            if (!cnv) return null;
            const ctx = cnv.getContext('2d');
            const d = ctx.getImageData(50, 50, 1, 1).data;
            return `rgba(${d[0]},${d[1]},${d[2]},${d[3]})`;
        })();
        return {
            canvasRunning: window.canvasFx?.currentBg?.running,
            canvasPixel: cnvPx,
            html:      getCS('html'),
            body:      getCS('body'),
            container: getCS('.container'),
            homepage:  getCS('#homepage'),
            navbarBg:  getCS('.navbar'),
        };
    });

    // 3. 跑占卜 → 結果頁
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.evaluate(() => document.getElementById('startBtn')?.click());
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 20000 });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: SHOT + '03-result-desktop.png' });

    // 4. 開占卜紀錄
    await page.evaluate(() => document.getElementById('menuBtn')?.click() || document.querySelector('[data-action="history"]')?.click());
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('[data-action="history"]')?.click());
    await page.waitForTimeout(800);
    await page.screenshot({ path: SHOT + '04-history-list.png' });

    // 5. 點開第一筆
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: SHOT + '05-history-detail.png' });

    return { errors, diag };
}
