async (page) => {
    const PORT = 'http://localhost:8001'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination.wt/feat-flip-shuffle/tests/'; // ← 改成你的截圖目錄
    const results = [];

    // 關閉快取
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    // ---- 1. 載入頁面 ----
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    results.push({ test: 'page load', pass: errors.length === 0, detail: errors.slice(0, 2).join('; ') });

    // ---- 2. 檢查 JS 類別是否載入 ----
    const classesLoaded = await page.evaluate(() => ({
        CardShuffleCanvas: typeof CardShuffleCanvas !== 'undefined',
        CardMistRevealCanvas: typeof CardMistRevealCanvas !== 'undefined',
        RuneCardRenderer: typeof RuneCardRenderer !== 'undefined',
    }));
    results.push({
        test: 'JS classes loaded',
        pass: Object.values(classesLoaded).every(Boolean),
        detail: JSON.stringify(classesLoaded)
    });

    // ---- 3. 點擊「開始占卜」，等待 Canvas 洗牌動畫出現 ----
    await page.locator('#startBtn').click();

    // 檢測洗牌 Canvas：用 z-index 判斷（避免瀏覽器正規化 position:fixed 轉 position: fixed）
    const shuffleCanvasVisible = await page.waitForFunction(() => {
        return Array.from(document.querySelectorAll('canvas')).some(
            c => parseInt(c.style.zIndex) >= 9000
        );
    }, { timeout: 3000 }).then(() => true).catch(() => false);

    results.push({ test: 'shuffle canvas appears', pass: shuffleCanvasVisible });

    // ---- 4. 等待結果頁出現（洗牌 + 展牌約 5~7 秒）----
    const resultPageVisible = await page.waitForSelector('#resultPage:not(.page--hidden)', {
        timeout: 12000
    }).then(() => true).catch(() => false);

    results.push({ test: 'result page visible', pass: resultPageVisible });

    if (resultPageVisible) {
        await page.waitForTimeout(1000);

        const cardCount = await page.locator('#selectedRunes .result-rune-card__canvas').count();
        results.push({ test: '4 rune canvases in result', pass: cardCount === 4, detail: `found ${cardCount}` });

        // 洗牌 Canvas 已移除
        const shuffleGone = await page.evaluate(() => {
            return document.querySelectorAll('canvas[style*="position:fixed"]').length === 0;
        });
        results.push({ test: 'shuffle canvas removed', pass: shuffleGone });

        // ---- 5. 等翻牌動畫（4 張共約 500+3*350=1550ms + mist 1450ms = 3s）----
        await page.waitForTimeout(4000);

        const hasContent = await page.evaluate(() => {
            const canvases = document.querySelectorAll('#selectedRunes .result-rune-card__canvas');
            for (const c of canvases) {
                try {
                    const ctx = c.getContext('2d');
                    const data = ctx.getImageData(0, 0, c.width, c.height).data;
                    for (let i = 3; i < data.length; i += 4) {
                        if (data[i] > 10) return true;
                    }
                } catch(e) {}
            }
            return false;
        });
        results.push({ test: 'flip animation rendered content', pass: hasContent });

        await page.screenshot({ path: SHOT + 'screenshot-flip-result.png' });
        results.push({ test: 'screenshot saved', pass: true });
    }

    const allPass = results.every(r => r.pass);
    return {
        pass: allPass,
        summary: `${results.filter(r => r.pass).length}/${results.length} passed`,
        results
    };
}
