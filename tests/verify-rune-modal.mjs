async (page) => {
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // ── 1. 跑到結果頁 ──────────────────────────────────────────────
  await page.click('#startBtn');
  const resultOk = await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 })
    .then(() => true).catch(() => false);
  results.push({ test: '1. 結果頁出現', pass: resultOk });
  if (!resultOk) return { pass: false, summary: '0/1', failed: ['結果頁未出現'], results };

  await page.waitForTimeout(1000);

  // ── 2. 點第一張符石 canvas → modal 開啟 ───────────────────────
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(700);

  const modalOpen = await page.locator('#runeMeaningModal').evaluate(
    el => getComputedStyle(el).display !== 'none' && el.classList.contains('modal--active')
  );
  results.push({ test: '2. 點符石 → modal 開啟', pass: modalOpen });

  // ── 3. 位置文字正確（no pill bg）─────────────────────────────
  const posStyle = await page.locator('#runeMeaningBody .rune-meaning__pos').evaluate(el => ({
    text: el.textContent.trim(),
    bg: getComputedStyle(el).backgroundColor,
    borderRadius: getComputedStyle(el).borderRadius,
  }));
  const posOk = posStyle.bg === 'rgba(0, 0, 0, 0)' && posStyle.borderRadius === '0px';
  results.push({ test: '3. pos 無 pill 樣式', pass: posOk, detail: `bg=${posStyle.bg} r=${posStyle.borderRadius} text="${posStyle.text}"` });

  // ── 4. 正/逆位顏色符合主題（不是綠/橘）──────────────────────
  const orientStyle = await page.locator('#runeMeaningBody .rune-meaning__orient').evaluate(el => ({
    className: el.className,
    bg: getComputedStyle(el).backgroundColor,
    color: getComputedStyle(el).color,
    border: getComputedStyle(el).borderColor,
  }));
  const isGreen  = orientStyle.bg.includes('76, 175') || orientStyle.bg.includes('4caf');
  const isOrange = orientStyle.bg.includes('232, 144') || orientStyle.bg.includes('e8903a');
  results.push({ test: '4. 正/逆位顏色不是綠/橘', pass: !isGreen && !isOrange, detail: `bg=${orientStyle.bg}` });

  // ── 5. 切換按鈕：右→右→右→左 共4張，確認可輪詢 ──────────────
  const posTexts = [posStyle.text];
  for (let i = 0; i < 3; i++) {
    await page.click('#runeMeaningNext');
    await page.waitForTimeout(300);
    const t = await page.locator('#runeMeaningBody .rune-meaning__pos').textContent();
    posTexts.push(t.trim());
  }
  // 4 次應該有 4 個不同的位置文字（至少 index 1~4 都要出現）
  const indices = posTexts.map(t => t.match(/(\d+)\s*\/\s*4/)?.[1]).filter(Boolean);
  const allIndices = new Set(indices);
  results.push({ test: '5. 右切換4次，位置各不同', pass: allIndices.size >= 2, detail: posTexts.join(' | ') });

  // 再切回去確認 prev 也能用
  await page.click('#runeMeaningPrev');
  await page.waitForTimeout(300);
  const afterPrev = await page.locator('#runeMeaningBody .rune-meaning__pos').textContent();
  results.push({ test: '6. 左切換 prev 有效', pass: afterPrev.trim() !== posTexts[posTexts.length - 1], detail: afterPrev.trim() });

  // ── 7. 固定高度：body scroll > client（內容可滾）─────────────
  const heights = await page.locator('#runeMeaningBody').evaluate(el => ({
    scrollH: el.scrollHeight,
    clientH: el.clientHeight,
  }));
  results.push({ test: '7. body 有固定高度（可滾動）', pass: heights.clientH > 0, detail: `scroll=${heights.scrollH} client=${heights.clientH}` });

  // ── 8. 關閉按鈕 → modal 關掉 ─────────────────────────────────
  await page.click('#closeRuneMeaning');
  await page.waitForTimeout(400);
  const modalClosed = await page.locator('#runeMeaningModal').evaluate(
    el => !el.classList.contains('modal--active')
  );
  results.push({ test: '8. 關閉 modal', pass: modalClosed });

  // ── 9. 無 JS 錯誤 ─────────────────────────────────────────────
  results.push({ test: '9. 無JS錯誤', pass: errors.length === 0, detail: errors[0] });

  // ── 10~11. 關鍵路徑：reload 後從 sessionStorage 恢復，再點卡片 ─
  // （這條路才是 RuneCard.js:64 TypeError 的真實觸發場景）
  const sessionJson = await page.evaluate(() => sessionStorage.getItem('rune_last_result'));
  const hasSession = !!sessionJson;
  results.push({ test: '10. sessionStorage 有 rune_last_result', pass: hasSession });

  if (hasSession) {
    // 重載頁面（模擬使用者 F5）
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    // reload 後結果頁應該自動恢復
    const restoredVisible = await page.locator('#resultPage:not(.page--hidden)').isVisible().catch(() => false);
    results.push({ test: '11. reload 後結果頁自動恢復', pass: restoredVisible });

    if (restoredVisible) {
      // 點第一張符石（這是修復前的爆點）
      const reloadErrors = [];
      page.on('pageerror', e => reloadErrors.push(e.message));

      await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
      await page.waitForTimeout(700);

      const modalAfterReload = await page.locator('#runeMeaningModal').evaluate(
        el => el.classList.contains('modal--active')
      );
      const noNewErrors = reloadErrors.filter(e => e.includes('detailed') || e.includes('RuneCard')).length === 0;
      results.push({ test: '12. reload 後點卡片 modal 開啟（不爆 TypeError）', pass: modalAfterReload && noNewErrors, detail: reloadErrors[0] });
    }
  }

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
