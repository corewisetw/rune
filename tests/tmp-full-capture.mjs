async (page) => {
    const PORT = 'http://localhost:8000';
    const S = 'D:/HAN/web/rune-divination/screenshots/review-pack/';
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    // ── Desktop 1280x800 ──
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: S + '01-home-desktop.png', fullPage: false });

    // 歷史 list
    await page.evaluate(() => document.querySelector('[data-action="history"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    await page.waitForTimeout(800);
    await page.screenshot({ path: S + '02-history-list.png' });

    // 歷史 detail
    const item = page.locator('.history__item').first();
    if (await item.count()) {
        await item.click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: S + '03-history-detail.png' });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // 圖鑑 list
    await page.evaluate(() => document.querySelector('#navIntroBtn')?.click());
    await page.waitForTimeout(800);
    await page.screenshot({ path: S + '04-library-list.png' });

    // 圖鑑 detail
    const grid = page.locator('.rune-grid__item').first();
    if (await grid.count()) {
        await grid.click();
        await page.waitForTimeout(600);
        await page.screenshot({ path: S + '05-library-detail.png' });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // ── Mobile 390x844 ──
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: S + '06-home-mobile.png' });

    await page.evaluate(() => document.querySelector('[data-action="history"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    await page.waitForTimeout(800);
    await page.screenshot({ path: S + '07-history-list-mobile.png' });

    if (await page.locator('.history__item').first().count()) {
        await page.locator('.history__item').first().click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: S + '08-history-detail-mobile.png' });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // 灰階
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.evaluate(() => document.querySelector('[data-action="history"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    await page.waitForTimeout(600);
    await page.addStyleTag({ content: 'html { filter: grayscale(1) !important; }' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: S + '09-grayscale-history.png' });

    return { done: true };
}
