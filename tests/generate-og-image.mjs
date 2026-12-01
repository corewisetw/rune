async (page) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    // 開啟模板頁面
    await page.goto('http://localhost:8000/tools/og-image-template.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    // 設定精確的 1200×630 viewport
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.waitForTimeout(300);

    // 截圖
    await page.screenshot({
        path: 'D:/HAN/web/rune-divination/assets/icons/og-image.png',
        clip: { x: 0, y: 0, width: 1200, height: 630 }
    });

    return { done: true, size: '1200×630', path: 'assets/icons/og-image.png' };
}
