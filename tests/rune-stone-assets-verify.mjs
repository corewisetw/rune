// 驗證新符石素材集、集中式映射及主要畫面使用的圖片
// 跑法：node pool-run.mjs tests/rune-stone-assets-verify.mjs
async (page) => {
    const PORT = 'http://localhost:8013';
    const results = [];
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(PORT + '/', { waitUntil: 'networkidle' });

    const config = await page.evaluate(async () => {
        const service = window.RuneApp?.stoneAssets;
        if (!service) return { loaded: false };
        const urls = [service.getBackUrl(), ...RUNES_DATA.map(rune => service.getFrontUrl(rune.id))];
        const responses = await Promise.all(urls.map(url => fetch(url).then(response => response.ok)));
        return {
            loaded: true,
            activeSet: RUNE_STONE_ASSET_CONFIG.activeSet,
            expectedImageCount: RUNES_DATA.length + 1,
            loadedImageCount: responses.filter(Boolean).length,
            mappedFrontCount: new Set(RUNES_DATA.map(rune => service.getFrontUrl(rune.id))).size,
            cssBack: getComputedStyle(document.documentElement).getPropertyValue('--rune-stone-back-image').trim(),
            generatedFront: service.getFrontUrl('Fehu')
        };
    });
    results.push({
        test: 'active image set maps all back/front images',
        pass: config.loaded
            && config.loadedImageCount === config.expectedImageCount
            && config.mappedFrontCount === config.expectedImageCount - 1
            && config.generatedFront === 'assets/rune-stones/front/rune-01-fehu.webp',
        detail: JSON.stringify(config)
    });
    await page.locator('#startBtn').click();
    const resultVisible = await page.waitForFunction(() =>
        document.querySelectorAll('#selectedRunes .result-rune-card__canvas').length === 4,
    { timeout: 15000 }).then(() => true).catch(() => false);
    results.push({ test: 'four rune result canvases render', pass: resultVisible });

    if (resultVisible) {
        await page.waitForTimeout(4000);
        const resultPainted = await page.evaluate(() => {
            const canvases = Array.from(document.querySelectorAll('#selectedRunes .result-rune-card__canvas'));
            return canvases.length === 4 && canvases.every(canvas => {
                const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
                for (let i = 3; i < data.length; i += 4) if (data[i] > 10) return true;
                return false;
            });
        });
        results.push({ test: 'result stones are painted into canvases', pass: resultPainted });
    }

    await page.locator('#navIntroBtn').click();
    await page.waitForTimeout(800);
    const library = await page.evaluate(() => {
        const optionProbe = document.createElement('div');
        optionProbe.className = 'rune-card';
        document.body.appendChild(optionProbe);
        const cardsUseStoneBack = getComputedStyle(optionProbe).backgroundImage.includes('stone-back-indigo_sapphire');
        optionProbe.remove();
        const runeCanvases = Array.from(document.querySelectorAll('#runeLibraryGrid .rune-library__canvas'));
        const runeImagesPainted = runeCanvases.length === RUNES_DATA.length && runeCanvases.every(canvas => {
            const alpha = canvas.getContext('2d').getImageData(100, 150, 1, 1).data[3];
            return alpha > 0;
        });
        return {
            open: getComputedStyle(document.getElementById('runeLibraryModal')).display !== 'none',
            stoneBack: getComputedStyle(document.querySelector('.rune-card-large')).backgroundImage.includes('stone-back-indigo_sapphire'),
            cardsUseStoneBack,
            runeCanvasCount: runeCanvases.length,
            runeImagesPainted
        };
    });
    results.push({
        test: 'homepage / selectable rune cards / library use configured stone artwork',
        pass: library.open && library.stoneBack && library.cardsUseStoneBack
            && library.runeCanvasCount === config.expectedImageCount - 1 && library.runeImagesPainted,
        detail: JSON.stringify(library)
    });
    results.push({
        test: 'no JavaScript page errors',
        pass: pageErrors.length === 0,
        detail: pageErrors.slice(0, 3).join('; ')
    });

    const failed = results.filter(result => !result.pass);
    return {
        pass: failed.length === 0,
        summary: `${results.length - failed.length}/${results.length} passed`,
        failed: failed.map(result => `${result.test}${result.detail ? ` (${result.detail})` : ''}`),
        results
    }
}
