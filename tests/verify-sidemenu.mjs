async (page) => {
  const results = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.setViewportSize({ width: 390, height: 844 }); // mobile
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  // ── 1. 漢堡按鈕可見（mobile）─────────────────────────────────
  const menuBtn = page.locator('#menuBtn');
  const menuBtnVis = await menuBtn.isVisible();
  results.push({ test: '1. menuBtn 可見（mobile）', pass: menuBtnVis });

  // ── 2. 點漢堡 → side-menu 開啟（no TypeError）────────────────
  if (menuBtnVis) {
    await menuBtn.click();
    await page.waitForTimeout(400);
  } else {
    await page.evaluate(() => document.getElementById('menuBtn')?.click());
    await page.waitForTimeout(400);
  }
  const sideMenuActive = await page.locator('#sideMenu').evaluate(
    el => el.classList.contains('side-menu--active')
  );
  const openErrors = errors.filter(e => e.includes('openSideMenu') || e.includes('is not a function'));
  results.push({ test: '2. 開側邊選單無TypeError', pass: sideMenuActive && openErrors.length === 0, detail: openErrors[0] });

  // ── 3. 點「占卜紀錄」→ historyModal 開啟 ─────────────────────
  await page.locator('.side-menu__link[data-action="history"]').click();
  await page.waitForTimeout(500);
  const histOpen = await page.locator('#historyModal').evaluate(el => getComputedStyle(el).display !== 'none');
  results.push({ test: '3. side-menu 占卜紀錄 → historyModal', pass: histOpen });
  await page.click('#closeHistory').catch(() => {});
  await page.waitForTimeout(300);

  // ── 4. 重開選單，點「圖鑑」→ runeLibraryModal 開啟 ───────────
  await page.evaluate(() => document.getElementById('menuBtn')?.click());
  await page.waitForTimeout(400);
  await page.locator('.side-menu__link[data-action="intro"]').click();
  await page.waitForTimeout(500);
  const libOpen = await page.locator('#runeLibraryModal').evaluate(el => getComputedStyle(el).display !== 'none');
  results.push({ test: '4. side-menu 圖鑑 → runeLibraryModal', pass: libOpen });
  await page.click('#closeRuneLibrary').catch(() => {});
  await page.waitForTimeout(300);

  // ── 5. 重開選單，點「首頁」→ 回 homepage ─────────────────────
  await page.evaluate(() => document.getElementById('menuBtn')?.click());
  await page.waitForTimeout(400);
  await page.locator('.side-menu__link[data-action="home"]').click();
  await page.waitForTimeout(500);
  const homeVis = await page.locator('#homepage').evaluate(el => el.style.display !== 'none');
  const menuClosed = await page.locator('#sideMenu').evaluate(el => !el.classList.contains('side-menu--active'));
  results.push({ test: '5. side-menu 首頁 → homepage + menu 關閉', pass: homeVis && menuClosed });

  // ── 6. 關閉按鈕 ×────────────────────────────────────────────
  await page.evaluate(() => document.getElementById('menuBtn')?.click());
  await page.waitForTimeout(400);
  await page.click('#closeSideMenu');
  await page.waitForTimeout(400);
  const closedAfterX = await page.locator('#sideMenu').evaluate(el => !el.classList.contains('side-menu--active'));
  const closeErrors = errors.filter(e => e.includes('closeSideMenu') || e.includes('is not a function'));
  results.push({ test: '6. × 按鈕關閉選單無TypeError', pass: closedAfterX && closeErrors.length === 0, detail: closeErrors[0] });

  // ── 7. 無 TypeError ───────────────────────────────────────────
  const critErrors = errors.filter(e => e.includes('is not a function'));
  results.push({ test: '7. 無 TypeError', pass: critErrors.length === 0, detail: critErrors[0] });

  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' ('+r.detail+')' : ''}`),
    results,
  }
}
