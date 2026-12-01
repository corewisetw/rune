// 確認 footer Ko-fi 使用指定圖檔，載入成功且桌機/手機均容納在 footer 內。
// 跑法：node pool-run.mjs tests/verify-footer-kofi-image.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => {
    const image = document.querySelector('.site-footer .btn-kofi__image');
    return image?.complete && image.naturalWidth > 0;
  }, { timeout: 10000 });

  const inspect = () => page.evaluate(() => {
    const link = document.querySelector('.site-footer .btn-kofi');
    const image = link.querySelector('img');
    const imageRect = image.getBoundingClientRect();
    const footerRect = document.querySelector('.site-footer').getBoundingClientRect();
    return {
      src: image.getAttribute('src'),
      alt: image.alt,
      href: link.href,
      naturalWidth: image.naturalWidth,
      imageHeight: imageRect.height,
      imageTop: imageRect.top,
      imageBottom: imageRect.bottom,
      footerTop: footerRect.top,
      footerBottom: footerRect.bottom
    };
  });

  const desktop = await inspect();
  const desktopPass = desktop.src === 'assets/icons/kofi-btn.png' &&
    desktop.alt.length > 0 && desktop.naturalWidth > 0 && desktop.imageHeight === 24 &&
    desktop.imageTop >= desktop.footerTop && desktop.imageBottom <= desktop.footerBottom;

  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await inspect();
  const mobilePass = mobile.naturalWidth > 0 && mobile.imageHeight === 24 &&
    mobile.imageTop >= mobile.footerTop && mobile.imageBottom <= mobile.footerBottom;

  const results = [
    { test: '桌機 footer 使用指定 Ko-fi 圖片且完整顯示', pass: desktopPass, detail: JSON.stringify(desktop) },
    { test: '手機 footer 圖片尺寸正常且不超出 footer', pass: mobilePass, detail: JSON.stringify(mobile) }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
