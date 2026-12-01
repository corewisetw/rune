// 確認符石含義 Modal 與圖鑑/歷史 Modal 共用玻璃面板樣式，且響應式下保持一致。
// 跑法：node pool-run.mjs tests/verify-rune-modal-shared-surface.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  const inspectSurfaces = () => page.evaluate(() => {
    const selectors = [
      ['圖鑑', '#runeLibraryModal .modal__content'],
      ['歷史', '#historyModal .modal__content'],
      ['本次符石含義', '#runeMeaningModal .modal__content']
    ];
    return selectors.map(([name, selector]) => {
      const element = document.querySelector(selector);
      const style = getComputedStyle(element);
      return {
        name,
        sharedClass: element.classList.contains('modal__content--glass'),
        surface: {
          background: style.backgroundColor,
          backdropFilter: style.backdropFilter,
          webkitBackdropFilter: style.webkitBackdropFilter,
          border: style.border,
          borderRadius: style.borderRadius,
          boxShadow: style.boxShadow,
          padding: style.padding,
          paddingTop: style.paddingTop
        }
      };
    });
  });

  const viewports = [
    { width: 1280, height: 900, label: '桌機' },
    { width: 390, height: 844, label: '手機' }
  ];
  const results = [];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const surfaces = await inspectSurfaces();
    const reference = JSON.stringify(surfaces[0].surface);
    const allMatch = surfaces.every(surface =>
      surface.sharedClass && JSON.stringify(surface.surface) === reference
    );
    results.push({
      test: `${viewport.label} 圖鑑、歷史、本次符石含義面板樣式一致`,
      pass: allMatch,
      detail: JSON.stringify(surfaces)
    });
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
