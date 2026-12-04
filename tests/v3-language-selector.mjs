// tests/v3-language-selector.mjs
// 驗證 v3 開始畫面語系選單、畫面文字更新、選擇保存與行動版位置。
// 跑法：node pool-run.mjs tests/v3-language-selector.mjs
async (page) => {
  const PORT = 'http://localhost:8006';
  const LANGUAGE_KEY = 'rune_divination_language';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.v3Controller && !!window.RuneApp);
  const originalLanguage = await page.evaluate((key) => {
    const stored = localStorage.getItem(key);
    localStorage.removeItem(key);
    return stored;
  }, LANGUAGE_KEY);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.v3Controller && !!window.RuneApp);

  const captureAiLanguage = () => page.evaluate(async () => {
    await window.RuneApp._ensureAIServices();
    const interpreter = window.RuneApp.interpreter;
    const previousBackupMode = interpreter.useBackup;
    interpreter.useBackup = false;
    interpreter.getAIInterpretation = async (_session, language) => language;
    try {
      return await interpreter.interpret({ type: 'single-rune' });
    } finally {
      interpreter.useBackup = previousBackupMode;
      delete interpreter.getAIInterpretation;
    }
  });

  const options = await page.locator('#v3-language-select option').evaluateAll(items =>
    items.map(option => ({ value: option.value, label: option.textContent.trim() }))
  );
  const initialLang = await page.locator('#v3-language-select').inputValue();
  const initialDefault = await page.locator('#v3-start-btn .v3-breathing__text').textContent();

  await page.locator('#v3-language-select').selectOption('en');
  const english = await page.evaluate(() => ({
    htmlLang: document.documentElement.lang,
    selected: getSelectedLanguage(),
    persisted: localStorage.getItem('rune_divination_language'),
    outputLanguage: getOutputLanguageInstruction(),
    start: document.querySelector('#v3-start-btn .v3-breathing__text').textContent,
    hint: document.getElementById('v3-hint').textContent,
    past: document.querySelector('[data-slot="0"] .v3-picked__label').textContent,
    selectLabel: document.getElementById('v3-language-select').getAttribute('aria-label'),
  }));
  const englishAiLanguage = await captureAiLanguage();

  await page.locator('#v3-language-select').selectOption('ja');
  const japanese = await page.evaluate(() => ({
    htmlLang: document.documentElement.lang,
    selected: getSelectedLanguage(),
    outputLanguage: getOutputLanguageInstruction(),
    start: document.querySelector('#v3-start-btn .v3-breathing__text').textContent,
    hint: document.getElementById('v3-hint').textContent,
    overall: document.querySelector('[data-slot="3"] .v3-picked__label').textContent,
    starfield: document.querySelector('.v3-starfield-text__sub').textContent,
  }));
  const japaneseAiLanguage = await captureAiLanguage();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.v3Controller && !!window.RuneApp);
  const persistsAfterReload = await page.evaluate(() =>
    getSelectedLanguage() === 'ja'
      && document.documentElement.lang === 'ja'
      && document.querySelector('#v3-start-btn .v3-breathing__text').textContent === '占いを始める'
  );

  await page.setViewportSize({ width: 375, height: 667 });
  const mobileInBounds = await page.locator('#v3-language-select').evaluate(select => {
    const rect = select.getBoundingClientRect();
    return rect.left >= 0 && rect.top >= 0
      && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight
      && rect.left > window.innerWidth / 2 && rect.top > window.innerHeight / 2;
  });

  const pass = options.length === 3
    && options.map(option => option.value).join(',') === 'zh-TW,en,ja'
    && options.map(option => option.label).join(',') === '繁體中文,English,日本語'
    && initialLang === 'zh-TW'
    && initialDefault === '開始占卜'
    && english.htmlLang === 'en'
    && english.selected === 'en'
    && english.persisted === 'en'
    && english.outputLanguage === 'English'
    && englishAiLanguage === 'en'
    && english.start === 'Begin Divination'
    && english.hint === 'Reach out and choose your stones'
    && english.past === 'Past'
    && english.selectLabel === 'Select language'
    && japanese.htmlLang === 'ja'
    && japanese.selected === 'ja'
    && japanese.outputLanguage === 'Japanese (日本語)'
    && japaneseAiLanguage === 'ja'
    && japanese.start === '占いを始める'
    && japanese.hint === '手を伸ばし、石を選んでください'
    && japanese.overall === '総合'
    && japanese.starfield === '見上げれば、満天の星空'
    && persistsAfterReload
    && mobileInBounds;

  await page.evaluate(({ key, value }) => {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }, { key: LANGUAGE_KEY, value: originalLanguage });

  return {
    pass,
    options,
    initialLang,
    english,
    japanese,
    englishAiLanguage,
    japaneseAiLanguage,
    persistsAfterReload,
    mobileInBounds,
  }
}
