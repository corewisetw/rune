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
  await page.waitForTimeout(500);
  results.push({ test: '1. 結果頁出現', pass: true });

  // 點「再次占卜」→ 應回首頁，不爆 reset error
  const newBtn = page.locator('#newDivinationBtn');
  if (await newBtn.isVisible()) {
    await newBtn.scrollIntoViewIfNeeded();
    await newBtn.click();
    await page.waitForTimeout(600);
    const homeVisible = await page.locator('#homepage').evaluate(el => el.style.display !== 'none');
    results.push({ test: '2. 再次占卜 → 回首頁', pass: homeVisible });
    const resetErrors = errors.filter(e => e.includes('reset'));
    results.push({ test: '3. reset 無TypeError', pass: resetErrors.length === 0, detail: resetErrors[0] });
  }

  // 再跑一次，測 backBtn
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(500);

  await page.locator('#backBtn').click();
  await page.waitForTimeout(500);
  const homeAfterBack = await page.locator('#homepage').evaluate(el => el.style.display !== 'none');
  results.push({ test: '4. backBtn → 回首頁', pass: homeAfterBack });

  results.push({ test: '5. 無JS錯誤', pass: errors.length === 0, detail: errors.join('; ') });

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
