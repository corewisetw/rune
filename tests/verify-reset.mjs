// tests/verify-reset.mjs
// 偵測目標：結果頁四個關鍵按鈕（backBtn/newDivinationBtn/shareBtn）可見且可點
// 曾出現：this.reset is not a function（RuneDivinationApp 缺少 reset() 定義）
// 跑法：node pool-run.mjs tests/verify-reset.mjs
async (page) => {
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(800);

  // ── C2-1: backBtn 在結果頁可見 ────────────────────────────────
  const backBtnVis = await page.locator('#backBtn').isVisible();
  results.push({ test: 'C2-1 backBtn 結果頁可見', pass: backBtnVis });

  // ── C2-3/5: newDivinationBtn / shareBtn 不需捲動即可見 ────────
  const inViewport = await page.evaluate(() => {
    const check = id => {
      const el = document.getElementById(id);
      if (!el) return { found: false };
      const r = el.getBoundingClientRect();
      const topEl = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
      return {
        found: true,
        inViewport: r.top >= 0 && r.bottom <= window.innerHeight && r.width > 0,
        blocked: topEl ? (topEl.id !== id && !el.contains(topEl)) : true,
      };
    };
    return { newBtn: check('newDivinationBtn'), shareBtn: check('shareBtn') };
  });
  results.push({ test: 'C2-3 newDivinationBtn inViewport', pass: inViewport.newBtn.inViewport && !inViewport.newBtn.blocked, detail: JSON.stringify(inViewport.newBtn) });
  results.push({ test: 'C2-5 shareBtn inViewport',         pass: inViewport.shareBtn.inViewport && !inViewport.shareBtn.blocked, detail: JSON.stringify(inViewport.shareBtn) });

  // ── C2-4: 點「再次占卜」→ 回首頁，無 reset TypeError ─────────
  const newBtn = page.locator('#newDivinationBtn');
  await newBtn.click();
  await page.waitForTimeout(600);
  const homeAfterNew = await page.locator('#homepage').evaluate(el => el.style.display !== 'none');
  const resetErrors1 = errors.filter(e => e.includes('reset') || e.includes('Reset'));
  results.push({ test: 'C2-4 再次占卜 → 回首頁無TypeError', pass: homeAfterNew && resetErrors1.length === 0, detail: resetErrors1[0] });

  // ── C2-2: 點 backBtn → 回首頁，無 reset TypeError ────────────
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.locator('#backBtn').click();
  await page.waitForTimeout(500);
  const homeAfterBack = await page.locator('#homepage').evaluate(el => el.style.display !== 'none');
  const resetErrors2 = errors.filter(e => e.includes('reset') || e.includes('Reset'));
  results.push({ test: 'C2-2 backBtn → 回首頁無TypeError', pass: homeAfterBack && resetErrors2.length === 0, detail: resetErrors2[0] });

  // ── C2-6: shareBtn 點擊不爆（shareResult 有沒有定義） ─────────
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(500);
  const errsBefore = errors.length;
  await page.locator('#shareBtn').click();
  await page.waitForTimeout(400);
  const shareErrors = errors.slice(errsBefore).filter(e =>
    e.includes('shareResult') || e.includes('TypeError') || e.includes('undefined')
  );
  results.push({ test: 'C2-6 shareBtn 點擊無TypeError', pass: shareErrors.length === 0, detail: shareErrors[0] });

  // ── 整體無 JS 錯誤 ────────────────────────────────────────────
  const criticalErrors = errors.filter(e => e.includes('is not a function') || e.includes('Cannot read'));
  results.push({ test: 'C2-7 無 TypeError（is not a function）', pass: criticalErrors.length === 0, detail: criticalErrors[0] });

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
