// 確認圖鑑與本次占卜的左右切換鈕、所有 Modal 關閉鈕共用一致樣式。
// 跑法：node pool-run.mjs tests/verify-modal-control-consistency.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.add('modal--active'));
    document.querySelector('#runeLibraryModal').classList.add('is-detail');
  });

  const inspectControls = () => page.evaluate(() => {
    const read = (selector, properties) => {
      const element = document.querySelector(selector);
      const style = getComputedStyle(element);
      return Object.fromEntries(properties.map(property => [property, style[property]]));
    };
    const navProperties = [
      'position', 'top', 'width', 'height', 'display', 'alignItems', 'justifyContent',
      'fontSize', 'fontWeight', 'lineHeight', 'color', 'backgroundColor', 'backgroundImage',
      'borderStyle', 'borderWidth', 'borderRadius', 'cursor', 'textShadow', 'transform', 'zIndex'
    ];
    const closeProperties = [
      'position', 'top', 'right', 'width', 'height', 'display', 'alignItems', 'justifyContent',
      'backgroundColor', 'backgroundImage', 'borderStyle', 'borderWidth', 'borderRadius',
      'color', 'fontSize', 'lineHeight', 'cursor', 'boxShadow', 'backdropFilter', 'zIndex'
    ];
    return {
      nav: ['#runePrev', '#runeNext', '#runeMeaningPrev', '#runeMeaningNext']
        .map(selector => ({ selector, style: read(selector, navProperties) })),
      close: ['#closeTypeModal', '#closeQuestionModal', '#closeRuneLibrary', '#closeHistory', '#closeRuneMeaning']
        .map(selector => ({ selector, style: read(selector, closeProperties) }))
    };
  });

  const viewports = [
    { width: 390, height: 844, label: '手機' },
    { width: 768, height: 1024, label: '平板直向' },
    { width: 1024, height: 768, label: '平板橫向' },
    { width: 1280, height: 900, label: '桌機' }
  ];
  const results = [];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const controls = await inspectControls();
    const navReference = JSON.stringify(controls.nav[0].style);
    const closeReference = JSON.stringify(controls.close[0].style);
    const navMatches = controls.nav.every(control => JSON.stringify(control.style) === navReference);
    const closeMatches = controls.close.every(control => JSON.stringify(control.style) === closeReference);
    const navTransparent = controls.nav.every(control =>
      control.style.backgroundColor === 'rgba(0, 0, 0, 0)' && control.style.backgroundImage === 'none'
    );

    results.push({
      test: `${viewport.label} runePrev/runeMeaningPrev 與左右切換樣式一致且透明`,
      pass: navMatches && navTransparent,
      detail: JSON.stringify(controls.nav)
    });
    results.push({
      test: `${viewport.label} 所有 Modal 關閉鈕共用一致樣式`,
      pass: closeMatches,
      detail: JSON.stringify(controls.close)
    });
  }

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
