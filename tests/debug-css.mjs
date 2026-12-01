async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    return await page.evaluate(() => {
        const root = document.documentElement;
        const body = document.body;
        return {
            rootBgVar: getComputedStyle(root).getPropertyValue('--color-bg-primary').trim(),
            bodyBg: getComputedStyle(body).backgroundColor,
            htmlBg: getComputedStyle(root).backgroundColor,
            bodyStyleAttr: body.getAttribute('style'),
            cssText: (() => {
                // Find CSS rules applying to body
                const rules = [];
                for (const sheet of document.styleSheets) {
                    try {
                        for (const rule of sheet.cssRules) {
                            if (rule.selectorText === 'body') rules.push(rule.cssText.substring(0, 200));
                        }
                    } catch(e) {}
                }
                return rules;
            })()
        };
    });
}
