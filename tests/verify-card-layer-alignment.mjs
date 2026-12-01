// 驗證符石含義 modal 疊圖對齊，並確認卡片背景套用提亮設定。
// 跑法：node pool-run.mjs tests/verify-card-layer-alignment.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.click('#startBtn');
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('#resultPage')).display !== 'none',
    { timeout: 20000 }
  );
  await page.waitForFunction(
    () => document.querySelectorAll('#selectedRunes .rune-card-slot--flipped').length === 4,
    { timeout: 12000 }
  );

  await page.locator('#selectedRunes .result-rune').first().click();
  await page.waitForFunction(
    () => document.querySelector('#runeMeaningModal').classList.contains('modal--active'),
    { timeout: 3000 }
  );
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll('#runeMeaningBody .rune-card-slot img'))
      .every(image => image.complete && image.naturalWidth > 0),
    { timeout: 5000 }
  );

  const card = await page.evaluate(() => {
    const slot = document.querySelector('#runeMeaningBody .rune-card-slot');
    const bg = slot.querySelector('.rune-card-bg');
    const stone = slot.querySelector('.rune-card-stone');
    const slotRect = slot.getBoundingClientRect();
    const bgRect = bg.getBoundingClientRect();
    const stoneRect = stone.getBoundingClientRect();
    const style = getComputedStyle(slot);
    const borderLeft = parseFloat(style.borderLeftWidth) || 0;
    const borderRight = parseFloat(style.borderRightWidth) || 0;
    const borderTop = parseFloat(style.borderTopWidth) || 0;
    const borderBottom = parseFloat(style.borderBottomWidth) || 0;
    return {
      display: style.display,
      backgroundFilter: getComputedStyle(bg).filter,
      configuredBrightness: parseFloat(getComputedStyle(document.documentElement)
        .getPropertyValue('--rune-card-background-brightness')),
      backgroundFitsSlot:
        Math.abs(bgRect.left - (slotRect.left + borderLeft)) < 2 &&
        Math.abs(bgRect.top - (slotRect.top + borderTop)) < 2 &&
        Math.abs(bgRect.width - (slotRect.width - borderLeft - borderRight)) < 2 &&
        Math.abs(bgRect.height - (slotRect.height - borderTop - borderBottom)) < 2,
      stoneCenterOffset: {
        x: Math.abs((stoneRect.left + stoneRect.width / 2) - (slotRect.left + slotRect.width / 2)),
        y: Math.abs((stoneRect.top + stoneRect.height / 2) - (slotRect.top + slotRect.height / 2))
      }
    };
  });

  const results = [
    { test: '點擊結果卡可開啟符石含義 modal', pass: true },
    { test: '卡片背景已套用提亮設定', pass: card.configuredBrightness >= 1.15 && card.backgroundFilter.includes('brightness(1.2)'), detail: JSON.stringify(card) },
    { test: '背景圖完整貼齊卡片內框', pass: card.backgroundFitsSlot, detail: JSON.stringify(card) },
    { test: '符石位於卡片正中央（誤差 < 2px）', pass: card.display === 'flex' && card.stoneCenterOffset.x < 2 && card.stoneCenterOffset.y < 2, detail: JSON.stringify(card) },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
