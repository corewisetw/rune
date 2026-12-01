async (page) => {
  const PORT = 'http://localhost:8011';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/runes/fehu.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.orient-card--up .orient-detail');

  const previousLanguage = await page.evaluate(() => localStorage.getItem('rune_ui_lang'));
  try {
    await page.locator('.lang-btn[data-lang="en"]').click();
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await page.waitForTimeout(300);
    const english = await page.evaluate(() => ({
      labels: [...document.querySelectorAll('.orient-label')].map(el => el.textContent.trim()),
      short: [...document.querySelectorAll('.orient-short')].map(el => el.textContent.trim()),
      detail: [...document.querySelectorAll('.orient-detail')].map(el => el.textContent.trim()),
    }));

    await page.locator('.lang-btn[data-lang="zh-TW"]').click();
    await page.waitForFunction(() => document.documentElement.lang === 'zh-Hant');
    await page.waitForTimeout(300);
    const chinese = await page.locator('.orient-card--up .orient-short').textContent();

    const hasCjk = [...english.short, ...english.detail].some(text => /[\u3400-\u9fff]/.test(text));
    const pass = english.labels[0] === '▲ Upright'
      && english.labels[1] === '▽ Reversed'
      && english.short[0] === 'Abundance and new opportunities'
      && english.short[1] === 'Financial strain and careless spending'
      && english.detail.every(text => text.length > 30)
      && !hasCjk
      && /財富/.test(chinese || '');

    return { pass, english, chineseRestored: /財富/.test(chinese || '') };
  } finally {
    await page.evaluate(previous => {
      if (previous === null) localStorage.removeItem('rune_ui_lang');
      else localStorage.setItem('rune_ui_lang', previous);
    }, previousLanguage);
  }
}
