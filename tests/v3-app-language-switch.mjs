// Verify one-click localization of the V3 entry and the app's generated UI.
// Run: node pool-run.mjs tests/v3-app-language-switch.mjs
async (page) => {
  const PORT = 'http://localhost:8009';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  const originalLanguage = await page.evaluate(() => localStorage.getItem('rune_divination_language'));
  await page.evaluate(() => localStorage.setItem('rune_divination_language', 'ja'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.RuneApp && window.v3Controller, { timeout: 10000 });
  await page.addScriptTag({ url: PORT + '/js/services/AIInterpreter.js' });

  const llmClientConfig = await page.evaluate(() => {
    const originalConfig = window.RUNE_CONFIG;
    const offline = new AIInterpreter();
    window.RUNE_CONFIG = { ...originalConfig, llm: { workerUrl: 'https://rune-llm.example.workers.dev///' } };
    const configured = new AIInterpreter();
    window.RUNE_CONFIG = originalConfig;
    const explicitOffline = new AIInterpreter(null);
    return {
      configuredUrl: configured.apiUrl,
      configuredUsesWorker: !configured.useBackup,
      defaultUsesBackup: offline.useBackup,
      explicitNullUsesBackup: explicitOffline.useBackup,
      configuredFeaturesEnabled: originalConfig.features.aiInterpretationEnabled,
    };
  });

  const japaneseEntry = await page.evaluate(() => ({
    language: getSelectedLanguage(),
    htmlLang: document.documentElement.lang,
    start: document.querySelector('#v3-start-btn').getAttribute('aria-label'),
    startText: document.querySelector('#v3-start-btn').innerText.trim(),
    hint: document.querySelector('#v3-hint').textContent.trim(),
    pastAlt: document.querySelector('#v3-slot-img-0').alt,
    navHistory: document.querySelector('#navHistoryBtn').textContent.trim(),
    questionPlaceholder: document.querySelector('#questionInput').placeholder,
    title: document.title,
    description: document.querySelector('meta[name="description"]').content,
    historySubtitle: document.querySelector('#historySubtitle').textContent.trim(),
    drawSelected: document.querySelector('[data-i18n="draw.selected"]').textContent.trim(),
    languageOptions: [...document.querySelector('#v3-language-select').options].map(option => ({ value: option.value, label: option.textContent })),
    supportedLanguages: [...SUPPORTED_APP_LANGUAGES],
    languageRegistryLabels: Object.fromEntries(Object.entries(APP_LANGUAGE_REGISTRY).map(([value, config]) => [value, config.label])),
    runeLocalePacks: Object.fromEntries(Object.entries(window.RUNE_CONTENT_BY_LANGUAGE).map(([locale, content]) => [locale, Object.keys(content).length])),
    missingUiKeys: [...document.querySelectorAll('[data-i18n]')]
      .map(element => element.dataset.i18n)
      .filter(key => !APP_UI_COPY.ja[key]),
    missingJapaneseDictionaryKeys: Object.keys(APP_UI_COPY['zh-TW']).filter(key => !APP_UI_COPY.ja[key]),
    missingAttributeKeys: [...document.querySelectorAll('[data-i18n-title], [data-i18n-aria-label], [data-i18n-placeholder], [data-i18n-alt], [data-i18n-content]')]
      .flatMap(element => ['title', 'aria-label', 'placeholder', 'alt', 'content']
        .map(attr => element.dataset[`i18n${attr.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()).replace(/^./, first => first.toUpperCase())}`])
        .filter(Boolean))
      .filter(key => !APP_UI_COPY.ja[key]),
  }));

  await page.locator('#v3-language-select').selectOption('zh-TW');
  const traditionalChinese = await page.evaluate(() => ({
    language: getSelectedLanguage(),
    start: document.querySelector('#v3-start-btn').innerText.trim(),
    navHistory: document.querySelector('#navHistoryBtn').textContent.trim(),
  }));
  await page.locator('#v3-language-select').selectOption('en');
  const englishResultLabels = await page.evaluate(async () => {
    const session = new DivinationSession('four-runes', 'general');
    RUNES_DATA.slice(0, 4).forEach(rune => session.addRune(new RuneCard(rune)));
    ['left', 'center', 'right', 'top'].forEach((position, index) => {
      session.selectedRunes[index].position = position;
    });
    window.RuneApp.currentSession = session;
    window.v3Controller._renderResultStones();
    const v3 = [...document.querySelectorAll('#selectedRunes .v3-spread__position')].map(el => el.textContent.trim());
    window.RuneApp.ui.renderSelectedRunes(session.selectedRunes, true);
    const standard = [...document.querySelectorAll('#selectedRunes .result-rune__position')].map(el => el.textContent.trim());
    const localizedContent = RUNES_DATA.every(rune => {
      const content = getLocalizedRuneContent(rune, 'en');
      return content.meaning === window.RUNE_CONTENT_BY_LANGUAGE.en[rune.name.toLowerCase()].upright.short
        && content.upright.detailed === window.RUNE_CONTENT_BY_LANGUAGE.en[rune.name.toLowerCase()].upright.detailed
        && content.reversed.detailed === window.RUNE_CONTENT_BY_LANGUAGE.en[rune.name.toLowerCase()].reversed.detailed
        && !/[\u3400-\u9fff]/.test(content.meaning + content.upright.detailed + content.reversed.detailed);
    });
    const interpretation = await new AIInterpreter(null).getTableInterpretation(session, 'en');
    return { language: getSelectedLanguage(), v3, standard, localizedContent, interpretation };
  });
  await page.locator('#v3-language-select').selectOption('ja');
  const aiFallback = await page.evaluate(() => {
    const session = new DivinationSession('four-runes', 'general');
    RUNES_DATA.slice(0, 4).forEach(rune => session.addRune(new RuneCard(rune)));
    return {
      html: new AIInterpreter(null).getStaticInterpretation(session),
      outputLanguage: getOutputLanguageInstruction('JP'),
    };
  });

  const explicitLanguageParameters = await page.evaluate(() => ({
    currentLanguage: getSelectedLanguage(),
    chineseStart: t('v3.start', {}, 'zh-TW'),
    japaneseStart: t('v3.start', {}, 'ja'),
    japaneseRuneName: getRuneDisplayName(RUNES_DATA[0], 'ja'),
    japaneseOutputLanguage: getLanguageConfig('JP').outputLanguage,
    japaneseDisablesChineseMathPolish: !getLanguageConfig('ja').supportsMathPolish,
  }));

  const aiRequest = await page.evaluate(async () => {
    const session = new DivinationSession('four-runes', 'general');
    RUNES_DATA.slice(0, 4).forEach(rune => session.addRune(new RuneCard(rune)));
    let captured = null;
    const originalFetch = window.fetch;
    window.fetch = async (_url, options) => {
      captured = JSON.parse(options.body);
      const positions = session.getTypeConfig().positionKeys.map((key, index) => ({
        key,
        rune: getRuneDisplayName(session.selectedRunes[index]),
        upright: true,
        text: '日本語での解釈です。',
      }));
      return {
        ok: true,
        json: async () => ({ success: true, interpretation: JSON.stringify({ positions, advice: '今できることから進みましょう。' }) }),
      };
    };
    try {
      const html = await new AIInterpreter('https://api.example.test').getAIInterpretation(session, 'ja');
      return { ...captured, html, sessionLanguage: session.language, storedSessionLanguage: session.toJSON().language };
    } finally {
      window.fetch = originalFetch;
    }
  });

  const generated = await page.evaluate(() => {
    const localizedRuneCoverage = RUNES_DATA.every(rune => {
      const localized = getLocalizedRuneContent(rune);
      return localized.meaning.includes('ルーンです')
        && localized.keywords.length > 0
        && localized.upright.detailed.includes('正位置では')
        && localized.reversed.detailed.includes('逆位置では');
    });
    const spreadSession = new DivinationSession('four-runes', 'general');
    RUNES_DATA.slice(0, 4).forEach(rune => spreadSession.addRune(new RuneCard(rune)));
    window.RuneApp.currentSession = spreadSession;
    window.v3Controller._renderResultStones();
    const v3SpreadText = document.querySelector('#selectedRunes').innerText;
    window.RuneApp.ui.showDrawPage({ getTypeConfig: () => ({ runeCount: 4 }) });
    const drawTitle = document.querySelector('#drawTitle').textContent;
    window.RuneApp.openRuneLibrary();
    window.RuneApp.showRuneDetail(RUNES_DATA[0]);
    const runeDetail = document.querySelector('#runeLibraryDetail').innerText;
    return {
      drawTitle,
      runeDetail,
      localizedRuneCoverage,
      v3SpreadText,
      runeOrientation: new RuneCard({
        id: 1, name: 'Fehu', chineseName: '財富', upright: {}, reversed: {},
      }).setOrientation(true).getOrientationText(),
    };
  });

  const legacyHistory = await page.evaluate(() => {
    const runes = RUNES_DATA.slice(0, 4).map((rune, index) => ({
      ...rune, isReversed: false, position: ['top', 'left', 'center', 'right'][index],
    }));
    window.RuneApp.showHistoryDetail({
      id: 'language-regression', type: 'four-runes', category: 'general', language: 'zh-TW',
      selectedRunes: runes, interpretation: '<p>財富增長，測試既有繁中解讀</p>', timestamp: Date.now(),
    });
    return document.querySelector('#historyDetail').innerText;
  });
  const persistedJapanese = await page.evaluate(() => ({
    stored: localStorage.getItem('rune_divination_language'),
    jpAlias: normalizeSelectedLanguage('JP'),
  }));
  const checks = {
    japanesePreferenceRestored: japaneseEntry.language === 'ja',
    htmlUsesJapaneseLocale: japaneseEntry.htmlLang === 'ja',
    japaneseV3Start: japaneseEntry.start === '占いを始める' && japaneseEntry.startText === '占いを始める',
    japaneseV3StoneLabels: japaneseEntry.hint.includes('石') && japaneseEntry.pastAlt === '過去',
    japaneseLegacyNavigation: japaneseEntry.navHistory === '占い履歴',
    japaneseQuestionPlaceholder: japaneseEntry.questionPlaceholder.includes('例：'),
    japaneseMetadata: japaneseEntry.title.includes('ルーン占い') && japaneseEntry.description.includes('北欧'),
    japaneseCountInterpolation: japaneseEntry.historySubtitle.includes('5') && japaneseEntry.drawSelected === '選択済み',
    allStaticTranslationsExist: japaneseEntry.missingUiKeys.length === 0 && japaneseEntry.missingAttributeKeys.length === 0 && japaneseEntry.missingJapaneseDictionaryKeys.length === 0,
    localeRegistryDrivesPicker: JSON.stringify(japaneseEntry.languageOptions) === JSON.stringify(japaneseEntry.supportedLanguages.map(value => ({ value, label: japaneseEntry.languageRegistryLabels[value] }))),
    eachLocaleHasSeparateCompleteRuneFile: ['zh-TW', 'en', 'ja'].every(locale => japaneseEntry.runeLocalePacks[locale] === 25),
    selectedLanguageIsPassedAsParameter: explicitLanguageParameters.currentLanguage === 'ja' && explicitLanguageParameters.chineseStart === '開始占卜' && explicitLanguageParameters.japaneseStart === '占いを始める' && explicitLanguageParameters.japaneseRuneName === 'フェフ',
    localeConfigOwnsAiSettings: explicitLanguageParameters.japaneseOutputLanguage === 'Japanese (日本語)' && explicitLanguageParameters.japaneseDisablesChineseMathPolish,
    canSwitchToTraditionalChinese: traditionalChinese.language === 'zh-TW' && traditionalChinese.start === '開始占卜' && traditionalChinese.navHistory === '占卜紀錄',
    englishV3ResultLabels: englishResultLabels.language === 'en' && JSON.stringify(englishResultLabels.v3) === JSON.stringify(['Past', 'Present', 'Future', 'Overall']),
    englishStandardResultLabels: englishResultLabels.language === 'en' && JSON.stringify(englishResultLabels.standard) === JSON.stringify(['Past Influence', 'Present State', 'Future Trend', 'Overall Guidance']),
    englishRuneContentUsesSharedLocaleData: englishResultLabels.localizedContent,
    englishReadingAvoidsChineseTableFallback: englishResultLabels.interpretation.includes('Past Influence') && englishResultLabels.interpretation.includes('Upright') && englishResultLabels.interpretation.includes('Uruz carries the primal life force') && !/[\u3400-\u9fff]/.test(englishResultLabels.interpretation),
    japaneseSelectionPersistedAndJPRecognized: persistedJapanese.stored === 'ja' && persistedJapanese.jpAlias === 'ja',
    japaneseDynamicDrawTitle: generated.drawTitle === 'ルーンを4個選んでください',
    japaneseV3ResultSpread: generated.v3SpreadText.includes('過去') && generated.v3SpreadText.includes('フェフ'),
    japaneseInterpretationFallback: aiFallback.html.includes('過去の影響') && aiFallback.html.includes('正位置') && !aiFallback.html.includes('財富增長'),
    jpAliasUsesJapanesePrompt: aiFallback.outputLanguage === 'Japanese (日本語)',
    aiRequestExplicitlyTargetsJapanese: aiRequest.language === 'ja' && !Object.hasOwn(aiRequest, 'outputLanguage') && aiRequest.prompt.includes('required output language is Japanese (日本語)') && aiRequest.prompt.includes('Write ALL text fields in Japanese (日本語)') && aiRequest.prompt.includes('Spread: 四石の占い  |  Category: 総合'),
    aiResponseUsesJapaneseLabelsAndContent: aiRequest.html.includes('過去の影響') && aiRequest.html.includes('日本語での解釈です') && !aiRequest.html.includes('總體建議'),
    sessionKeepsItsLocale: aiRequest.sessionLanguage === 'ja' && aiRequest.storedSessionLanguage === 'ja',
    allRuneContentHasJapaneseFallback: generated.localizedRuneCoverage,
    legacyHistoryUsesJapaneseFallback: legacyHistory.includes('過去の影響') && legacyHistory.includes('正位置') && !legacyHistory.includes('財富增長'),
    japaneseRuneDetails: generated.runeDetail.includes('フェフ') && generated.runeDetail.includes('正位置') && !generated.runeDetail.includes('財富增長'),
    japaneseRuneOrientation: generated.runeOrientation === '逆位置',
    clientUsesConfiguredWorkerUrl: llmClientConfig.configuredUrl === 'https://rune-llm.example.workers.dev' && llmClientConfig.configuredUsesWorker && llmClientConfig.defaultUsesBackup && llmClientConfig.explicitNullUsesBackup && !llmClientConfig.configuredFeaturesEnabled,
    noPageErrors: errors.length === 0,
  };
  const failed = Object.entries(checks).filter(([, pass]) => !pass).map(([name]) => name);
  await page.evaluate(value => {
    if (value === null) localStorage.removeItem('rune_divination_language');
    else localStorage.setItem('rune_divination_language', value);
  }, originalLanguage);
  return { pass: failed.length === 0, checks, failed, llmClientConfig, japaneseEntry, traditionalChinese, englishResultLabels, aiFallback, explicitLanguageParameters, aiRequest, legacyHistory, persistedJapanese, generated, errors };
}
