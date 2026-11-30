async (page) => {
  const R = [];
  const ok = (l, c) => R.push((c ? 'PASS' : 'FAIL') + ' ' + l);

  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // 开图鑑 → 详情
  await page.click('#menuBtn'); await page.waitForTimeout(250);
  await page.click('.side-menu__link[data-action="intro"]'); await page.waitForTimeout(300);
  const grid = await page.$$eval('.rune-library__item', els => els.length);
  ok(`网格25 (${grid})`, grid === 25);

  await page.click('.rune-library__item:nth-child(3)'); await page.waitForTimeout(300);
  let c = await page.$eval('.drawer__counter', e => e.textContent.trim());
  ok(`详情计数 3/25 (${c})`, c === '3 / 25');

  // 翻页钮 + 键盘
  await page.click('.drawer__pager--next'); await page.waitForTimeout(250);
  c = await page.$eval('.drawer__counter', e => e.textContent.trim());
  ok(`点 › →4/25 (${c})`, c === '4 / 25');
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(250);
  c = await page.$eval('.drawer__counter', e => e.textContent.trim());
  ok(`键盘←→3/25 (${c})`, c === '3 / 25');

  // 翻页钮贴近 modal 的间距
  const gap = await page.evaluate(() => {
    const m = document.querySelector('#runeLibraryModal .drawer').getBoundingClientRect();
    const p = document.querySelector('.drawer__pager--prev').getBoundingClientRect();
    return Math.round(m.left - p.right);
  });
  ok(`翻页钮紧贴 modal (gap=${gap}px)`, gap >= 0 && gap <= 40);

  await page.screenshot({ path: 'D:/HAN/web/rune-divination/screenshots/pool-drawer.png' });

  // 返回列表
  await page.click('[data-drawer-back]'); await page.waitForTimeout(250);
  const back = await page.evaluate(() => getComputedStyle(document.getElementById('runeLibraryGrid')).display !== 'none');
  ok('返回→列表', back);
  await page.click('#closeRuneLibrary').catch(() => {});

  return { results: R, pass: R.filter(x => x.startsWith('PASS')).length, fail: R.filter(x => x.startsWith('FAIL')).length };
}
