// 確認共用玻璃 Modal 樣式一致，且所有 Modal 面板都沒有邊框。
// 跑法：node pool-run.mjs tests/verify-rune-modal-shared-surface.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  const inspectPanels = () => page.evaluate(() => {
    const selectors = [
      ['圖鑑', '#runeLibraryModal .modal__content'],
      ['歷史', '#historyModal .modal__content'],
      ['本次符石含義', '#runeMeaningModal .modal__content'],
      ['類型選擇', '#typeModal .modal__content'],
      ['問題輸入', '#questionModal .modal__content']
    ];
    return selectors.map(([name, selector]) => {
      const element = document.querySelector(selector);
      const style = getComputedStyle(element);
      return {
        name,
        sharedClass: element.classList.contains('modal__content--glass'),
        borderStyles: [style.borderTopStyle, style.borderRightStyle, style.borderBottomStyle, style.borderLeftStyle],
        borderWidths: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
        surface: {
          background: style.backgroundColor,
          backdropFilter: style.backdropFilter,
          webkitBackdropFilter: style.webkitBackdropFilter,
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
    const panels = await inspectPanels();
    const glassPanels = panels.filter(panel => panel.sharedClass);
    const reference = JSON.stringify(glassPanels[0].surface);
    const glassStylesMatch = glassPanels.length === 5 && glassPanels.every(panel =>
      JSON.stringify(panel.surface) === reference
    );
    const allPanelsBorderless = panels.every(panel =>
      panel.borderStyles.every(style => style === 'none') &&
      panel.borderWidths.every(width => width === '0px')
    );

    results.push({
      test: `${viewport.label} 全部 Modal 共用同一面板樣式`,
      pass: glassStylesMatch,
      detail: JSON.stringify(glassPanels)
    });
    results.push({
      test: `${viewport.label} 所有 Modal 面板無邊框`,
      pass: allPanelsBorderless,
      detail: JSON.stringify(panels.map(({ name, borderStyles, borderWidths }) => ({ name, borderStyles, borderWidths })))
    });
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
