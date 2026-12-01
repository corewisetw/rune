async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination/tests/issue-shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    const click = () => page.evaluate(() => document.getElementById('startBtn')?.click());

    // ── 1. 首頁 desktop 看背景 ─────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: SHOT + '01-home-bg.png' });

    // 背景 canvas 像素取樣（確認有沒有顏色變化）
    const bgPixels = await page.evaluate(() => {
        const canvas = document.querySelector('canvas[style*="z-index: -1"]');
        if (!canvas) return { found: false };
        const ctx = canvas.getContext('2d');
        // 取幾個點的顏色
        const pts = [[640,400],[100,100],[1100,650],[640,100]].map(([x,y]) => {
            const d = ctx.getImageData(x, y, 1, 1).data;
            return { x, y, rgba: `rgba(${d[0]},${d[1]},${d[2]},${d[3]})` };
        });
        return { found: true, physW: canvas.width, physH: canvas.height, pts };
    });

    // ── 2. 先跑一次占卜存好紀錄 ─────────────────────────────────────
    await click();
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 15000 });
    await page.waitForTimeout(5000); // 等 AI + 翻牌完成

    // ── 3. 開占卜紀錄 drawer ─────────────────────────────────────────
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(400);
    await page.locator('[data-action="history"]').click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: SHOT + '02-history-list.png' });

    // ── 4. 點第一筆紀錄展開詳情 ──────────────────────────────────────
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: SHOT + '03-history-detail-top.png' });
    // 捲到底看完整
    await page.evaluate(() => {
        const el = document.querySelector('.history__detail') || document.querySelector('#historyDetail');
        if (el) el.scrollIntoView({ block: 'end' });
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: SHOT + '04-history-detail-bottom.png' });

    // 捲回頂再截完整版
    await page.evaluate(() => window.scrollTo(0,0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: SHOT + '05-history-detail-fullpage.png', fullPage: true });

    // ── 5. Mobile 版 ─────────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: SHOT + '06-mobile-home-bg.png' });

    await click();
    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 15000 });
    await page.waitForTimeout(1000);
    await page.locator('#menuBtn').click();
    await page.waitForTimeout(300);
    await page.locator('[data-action="history"]').click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: SHOT + '07-mobile-history-list.png' });
    await page.locator('.history__item').first().click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: SHOT + '08-mobile-history-detail.png' });

    return { bgPixels };
}
