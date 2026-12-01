async (page) => {
    const PORT = 'http://localhost:8000'; // ← 改成你的 worktree port
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    return await page.evaluate(() => ({
        url: location.href,
        startBtn: !!document.getElementById('startBtn'),
        parentDisplay: window.getComputedStyle(document.getElementById('startBtn')?.parentElement||document.body).display,
        btnVisible: document.getElementById('startBtn')?.getBoundingClientRect(),
        pageDisplay: window.getComputedStyle(document.getElementById('homepage')||document.body).display,
    }));
}
