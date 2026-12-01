async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const SHOT = 'D:/HAN/web/rune-divination/tests/anim-shots/'; // ← 改成你的截圖目錄
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    const clickStart = async () => {
        // JS click（繞過 Playwright 的可見性檢查）
        await page.evaluate(() => document.getElementById('startBtn')?.click());
    };

    // ── Mobile ──────────────────────────────────────────────────────
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: SHOT + 'M1-home.png' });

    await clickStart();
    await page.waitForTimeout(500);  await page.screenshot({ path: SHOT + 'M2-shuffle-500ms.png' });
    await page.waitForTimeout(900);  await page.screenshot({ path: SHOT + 'M3-shuffle-1400ms.png' });
    await page.waitForTimeout(1000); await page.screenshot({ path: SHOT + 'M4-spread-2400ms.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: SHOT + 'M5-spread-3900ms.png' });

    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: SHOT + 'M6-result-flipping.png' });
    await page.waitForTimeout(2000); await page.screenshot({ path: SHOT + 'M7-result-mid.png' });
    await page.waitForTimeout(2000); await page.screenshot({ path: SHOT + 'M8-result-done.png' });

    // ── Desktop ─────────────────────────────────────────────────────
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: SHOT + 'D1-home.png' });

    await clickStart();
    await page.waitForTimeout(500);  await page.screenshot({ path: SHOT + 'D2-shuffle-500ms.png' });
    await page.waitForTimeout(1000); await page.screenshot({ path: SHOT + 'D3-shuffle-1500ms.png' });
    await page.waitForTimeout(1200); await page.screenshot({ path: SHOT + 'D4-spread-2700ms.png' });
    await page.waitForTimeout(1500); await page.screenshot({ path: SHOT + 'D5-spread-4200ms.png' });

    await page.waitForSelector('#resultPage:not([style*="display: none"])', { timeout: 12000 });
    await page.waitForTimeout(600);  await page.screenshot({ path: SHOT + 'D6-result-flipping.png' });
    await page.waitForTimeout(2500); await page.screenshot({ path: SHOT + 'D7-result-done.png' });

    return { done: true, shots: 15 };
}
