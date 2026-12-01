async (page) => {
    const PORT = 'http://localhost:8002'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination.wt/fix-error-handling/tests/'; // ← 改成你的截圖目錄
    const results = [];
    const errors = [];

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    results.push({ test: '1. 頁面載入無 JS 錯誤', pass: errors.length === 0, detail: errors[0] });

    // ── 2. 防重入：click 後用 JS 再呼叫一次 ──────────────────────
    await page.locator('#startBtn').click();
    await page.waitForTimeout(200);
    // 洗牌進行中時 _isShuffling=true，第二次呼叫應被忽略
    const secondCallIgnored = await page.evaluate(() => {
        const before = window.RuneApp._isShuffling;
        window.RuneApp.startDivination(); // 應被防重入擋下
        return before === true;
    });
    const shuffleCount = await page.evaluate(() =>
        document.querySelectorAll('canvas[data-role="shuffle"]').length
    );
    results.push({
        test: '2. 防重入：第二次呼叫被擋住/層數未疊加',
        pass: secondCallIgnored && shuffleCount <= 1,
        detail: `isShuffling=${secondCallIgnored}, canvases=${shuffleCount}`
    });

        // ── 3. 等待結果頁 ────────────────────────────────────────────────
    await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 12000 });
    await page.waitForTimeout(500);
    const cardCount = await page.locator('#selectedRunes .result-rune-card__canvas').count();
    results.push({ test: '3. 結果頁有 4 張符石 canvas', pass: cardCount === 4, detail: `count=${cardCount}` });

    // ── 4. 翻牌動畫後 canvas 有內容 ──────────────────────────────────
    await page.waitForTimeout(4000);
    const hasContent = await page.evaluate(() => {
        const cs = document.querySelectorAll('#selectedRunes .result-rune-card__canvas');
        for (const c of cs) {
            try {
                const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
                for (let i=3; i<d.length; i+=4) if (d[i]>10) return true;
            } catch(e){}
        }
        return false;
    });
    results.push({ test: '4. 翻牌動畫後符石有內容（非空白）', pass: hasContent });

    // ── 5. 重置後重開，無舊翻牌動畫污染 ─────────────────────────────
    await page.locator('#newDivinationBtn').click();
    await page.waitForTimeout(500);
    const onHomepage = await page.locator('#homepage:not(.page--hidden)').count();
    results.push({ test: '5. 重新占卜→回首頁', pass: onHomepage > 0 });

    // ── 6. 重整（sessionStorage 恢復）後符石不是空白 ─────────────────
    // 先跑一次占卜存好 sessionStorage
    await page.locator('#startBtn').click();
    await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 12000 });
    await page.waitForTimeout(5000); // 等 AI 解讀 + 翻牌

    // 重整
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    const restoredPage = await page.locator('#resultPage:not(.page--hidden)').count();
    results.push({ test: '6. 重整後恢復結果頁', pass: restoredPage > 0 });

    if (restoredPage > 0) {
        await page.waitForTimeout(1000);
        const restoredContent = await page.evaluate(() => {
            const cs = document.querySelectorAll('#selectedRunes .result-rune-card__canvas');
            for (const c of cs) {
                try {
                    const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
                    for (let i=3; i<d.length; i+=4) if (d[i]>10) return true;
                } catch(e){}
            }
            return false;
        });
        results.push({ test: '7. 恢復後符石非空白（Critical bug 修復驗證）', pass: restoredContent });
    }

    // ── 8. handleBack：從結果頁 Back → 首頁 ─────────────────────────
    const backBtn = page.locator('#backBtn');
    if (await backBtn.count() > 0 && restoredPage > 0) {
        await backBtn.click();
        await page.waitForTimeout(500);
        const backHome = await page.locator('#homepage:not(.page--hidden)').count();
        results.push({ test: '8. 返回鍵從結果頁→首頁', pass: backHome > 0 });
    }

    // ── 9. 無新 JS 錯誤 ───────────────────────────────────────────────
    results.push({ test: '9. 整個流程無 JS 錯誤', pass: errors.length === 0, detail: errors.slice(0,2).join('; ') });

    await page.screenshot({ path: SHOT + 'screenshot-error-handling.png' });

    const allPass = results.every(r => r.pass);
    return { pass: allPass, summary: `${results.filter(r=>r.pass).length}/${results.length} passed`, results };
}
