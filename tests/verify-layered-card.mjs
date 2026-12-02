// 驗證分層疊圖卡片結構：CSS 3D flip、底層背景永遠正向、石頭逆位
// 跑法：node pool-run.mjs tests/verify-layered-card.mjs
async (page) => {
  const PORT = 'http://localhost:8010';
  const SHOT = 'D:/HAN/web/rune-divination/tests/shots/';
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(800);
  results.push({ test: '無 JS 錯誤', pass: errors.length === 0, detail: errors[0] });

  // 首頁卡背 CSS 變數正常
  const homeBg = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--rune-stone-back-image').trim()
  );
  results.push({ test: '首頁卡背 CSS 變數有值', pass: !!homeBg && homeBg !== 'none' });

  // 點開始 → 等結果頁 4 個 slot
  await page.locator('#startBtn').click();
  const slotsReady = await page.waitForFunction(() =>
    document.querySelectorAll('#selectedRunes .rune-card-slot').length === 4,
    { timeout: 15000 }
  ).then(() => true).catch(() => false);
  results.push({ test: '結果頁出現 4 個 rune-card-slot', pass: slotsReady });

  if (slotsReady) {
    // 翻牌前：slot 不帶 --flipped
    const beforeFlip = await page.evaluate(() =>
      [...document.querySelectorAll('#selectedRunes .rune-card-slot')]
        .every(s => !s.classList.contains('rune-card-slot--flipped'))
    );
    results.push({ test: '翻牌前 slot 無 --flipped class', pass: beforeFlip });

    // 等翻牌完成
    await page.waitForFunction(() =>
      document.querySelectorAll('#selectedRunes .rune-card-slot--flipped').length === 4,
      { timeout: 10000 }
    ).catch(() => {});
    await page.waitForTimeout(1500);

    const info = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('#selectedRunes .rune-card-slot')];
      return slots.map(slot => {
        const inner = slot.querySelector('.rune-card-slot__inner');
        const bg = slot.querySelector('.rune-card-bg');
        const stone = slot.querySelector('.rune-card-stone');
        const isReversed = slot.dataset.reversed === '1';
        const bgTransform = bg ? getComputedStyle(bg).transform : null;
        return {
          flipped: slot.classList.contains('rune-card-slot--flipped'),
          hasBgImg: !!bg && bg.naturalWidth > 0,
          hasStoneImg: !!stone && stone.naturalWidth > 0,
          isReversed,
          stoneIsReversed: stone?.classList.contains('is-reversed'),
          bgTransform,
        };
      });
    });

    const allFlipped = info.every(c => c.flipped);
    const allHaveBg = info.every(c => c.hasBgImg);
    const allHaveStone = info.every(c => c.hasStoneImg);
    const reversedCorrect = info.every(c =>
      c.isReversed ? c.stoneIsReversed : !c.stoneIsReversed
    );

    results.push({ test: '翻牌後全部 slot 帶 --flipped', pass: allFlipped });
    results.push({ test: '底層背景圖已載入', pass: allHaveBg, detail: JSON.stringify(info.map(c=>c.hasBgImg)) });
    results.push({ test: '石頭圖已載入', pass: allHaveStone });
    results.push({ test: '逆位石頭有 is-reversed class，正位沒有', pass: reversedCorrect });

    await page.screenshot({ path: SHOT + 'layered-card-result.png' });

    // 開圖鑑確認 slot--revealed 存在（先關聖象含義 modal）
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.locator('#navIntroBtn').click();
    await page.waitForTimeout(1000);
    const librarySlots = await page.locator('#runeLibraryGrid .rune-card-slot--revealed').count();
    results.push({ test: '圖鑑有 25 個 rune-card-slot--revealed', pass: librarySlots === 25, detail: `count=${librarySlots}` });
    await page.screenshot({ path: SHOT + 'layered-card-library.png' });
  }

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results
  };
}
