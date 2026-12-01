async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const info = await page.evaluate(() => {
        const els = [
            ['body', document.body],
            ['.container', document.querySelector('.container')],
            ['#homepage', document.querySelector('#homepage')],
            ['.content-wrapper (hero)', document.querySelectorAll('.content-wrapper')[0]],
            ['.content-wrapper.info-section', document.querySelector('.info-section')],
            ['.info-card', document.querySelector('.info-card')],
        ];
        return els.map(([name, el]) => {
            if (!el) return { name, error: 'not found' };
            const s = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return {
                name,
                bg: s.backgroundColor,
                height: Math.round(rect.height),
                top: Math.round(rect.top),
                bottom: Math.round(rect.bottom),
            };
        });
    });

    const theme = await page.evaluate(() => ({
        bodyClass: document.body.className,
        storedTheme: localStorage.getItem('rune_theme'),
        bgCanvas: (() => {
            const c = document.querySelector('canvas[style*="z-index:-1"]');
            if (!c) return 'not found';
            return { w: c.width, h: c.height, style: c.style.cssText.substring(0,100) };
        })()
    }));

    return { elements: info, theme };
}
