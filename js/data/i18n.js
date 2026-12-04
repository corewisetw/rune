/**
 * Application localization resources and locale registry.
 * To add a locale, register its aliases/metadata here, add APP_UI_COPY and READING_LABELS,
 * then add optional rune content under RUNE_CONTENT_BY_LANGUAGE. The picker is generated from the registry.
 */
const APP_LANGUAGE_STORAGE_KEY = 'rune_divination_language';
const DEFAULT_APP_LANGUAGE = 'zh-TW';
const APP_LANGUAGE_REGISTRY = Object.freeze({
    'zh-TW': {
        label: '繁體中文', htmlLang: 'zh-Hant', aliases: ['zh', 'zh-tw', 'zh-hant', 'zh-hk'],
        outputLanguage: 'Traditional Chinese (繁體中文)', supportsMathPolish: true,
        supportsInterpretationGuard: true, useTableReadings: true,
    },
    en: {
        label: 'English', htmlLang: 'en', aliases: ['en-us', 'en-gb'],
        outputLanguage: 'English', supportsMathPolish: false,
        supportsInterpretationGuard: false, useTableReadings: false,
    },
    ja: {
        label: '日本語', htmlLang: 'ja', aliases: ['jp', 'ja-jp', 'jp-jp'],
        outputLanguage: 'Japanese (日本語)', supportsMathPolish: false,
        supportsInterpretationGuard: false, useTableReadings: false,
    },
});
const SUPPORTED_APP_LANGUAGES = Object.freeze(Object.keys(APP_LANGUAGE_REGISTRY));
let activeAppLanguage = null;

const APP_UI_COPY = {
    'zh-TW': {
        'meta.title': '盧恩符石占卜 | 免費 AI 解讀 · Rune Divination',
        'meta.description': '免費線上盧恩符石占卜，結合古老北歐符文智慧與 AI 輔助解讀，探索感情、事業與人生指引。',
        'v3.selectorLabel': '選擇語言', 'v3.start': '開始占卜', 'v3.calm': '心已如止水',
        'v3.stars': '抬頭便是整片星空', 'v3.hint': '伸手，抓住屬於你的石頭',
        'v3.past': '過去', 'v3.present': '現在', 'v3.future': '未來', 'v3.overall': '整體',
        'nav.home': '回首頁', 'nav.history': '占卜紀錄', 'nav.library': '盧恩符石圖鑑',
        'common.close': '關閉', 'menu.open': '開啟選單',
        'type.title': '選擇占卜方式', 'type.subtitle': '請選擇適合你的占卜方式',
        'type.three': '三石陣占卜', 'type.threeDescription': '探索過去、現在、未來', 'type.four': '四石陣占卜',
        'type.single': '單石占卜', 'type.singleDescription': '單一符石的指引與建議',
        'question.title': '你想問什麼？', 'question.subtitle': '請輸入你的問題，讓符石為你指引', 'question.general': '綜合',
        'question.love': '感情', 'question.career': '事業', 'question.wealth': '財富', 'question.life': '人生',
        'question.label': '占卜問題（選填）', 'question.placeholder': '例如：我和他的關係會有發展嗎？',
        'question.skip': '不問問題，直接占卜', 'question.submit': '開始占卜',
        'library.title': '盧恩符石圖鑑', 'library.subtitle': '點擊任一符石，查看詳細介紹',
        'pager.previousRune': '上一個（←）', 'pager.nextRune': '下一個（→）',
        'history.title': '占卜紀錄', 'history.subtitle': '最多儲存最近 {count} 局',
        'pager.previousRecord': '上一則（←）', 'pager.nextRecord': '下一則（→）',
        'draw.title': '請選擇 {count} 個符石', 'draw.subtitle': '靜心，讓直覺引導你的選擇',
        'draw.selected': '已選擇', 'result.title': '占卜結果', 'result.question': '問題：{question}',
        'ai.title': 'AI 智慧解讀', 'ai.runeMeaning': '符石牌義', 'ai.enabled': '已開啟', 'ai.disabled': '已關閉',
        'ai.loading': 'AI 正在為你解讀...', 'ai.loadingPlaceholder': '符文解讀中，請稍候片刻…',
        'ai.unlock': '🤖 啟用 AI 解讀', 'ai.unlockRemaining': '🤖 啟用 AI 解讀 · 今日剩 {count} 次', 'ai.unavailable': 'AI 智慧解讀未提供', 'ai.quotaReached': '當日額度已達上限', 'ai.inProgress': 'AI 解讀中…', 'ai.completed': 'AI 解讀完成！',
        'ai.failed': 'AI 解讀失敗，請稍後再試', 'ai.quotaToast': 'AI 解讀額度已用完，請明日再試',
        'ai.quotaTitle': '今日 AI 解讀額度已用完',
        'ai.quotaUsage': '今日 AI 解讀已免費使用 {used} 次，還可免費使用 {remaining} 次。',
        'ai.quotaReset': '將於 {countdown} 後重置', 'ai.tomorrow': '明天再來',
        'ai.quotaNote': '感謝支持，明日額度重置後即可再次免費使用。',
        'ai.support': '支持免費服務', 'ai.inlineHeader': 'AI 智慧解讀（含總體建議、建議與行動）',
        'ai.inlineReset': '今日已達上限，將於 {countdown} 後重置',
        'share.button': '分享結果', 'share.loading': '截圖中...', 'share.downloaded': '占卜結果圖片已下載！',
        'share.failed': '截圖失敗，請手動截圖', 'share.title': '盧恩符石占卜結果',
        'action.again': '再次占卜', 'menu.home': '首頁', 'menu.history': '占卜紀錄',
        'menu.library': '盧恩符石介紹', 'menu.about': '關於我們', 'menu.support': '☕ 贊助我們',
        'footer.support': '贊助我們', 'about.toast': '盧恩符石占卜 · 結合北歐古老智慧與 AI 解讀',
        'drawer.back': '← 返回', 'rune.upright': '正位', 'rune.reversed': '逆位', 'rune.blank': '空白符石', 'rune.item': '符石', 'shuffle.title': '正在洗牌…',
        'rune.uprightTitle': '⬆️ 正位', 'rune.reversedTitle': '⬇️ 逆位',
        'history.empty': '尚無占卜紀錄', 'history.emptyHint': '完成一次占卜後，紀錄會自動儲存在這裡',
        'history.clear': '清除紀錄', 'history.confirmClear': '確定清除？', 'history.noAI': 'AI 未解讀', 'history.legacy': '（此筆為舊紀錄，無牌陣資料）', 'history.detail': '單筆紀錄詳情',
        'history.cleared': '已清除所有占卜紀錄', 'common.loadFailed': '載入失敗，請重新整理頁面',
        'common.interpretationFailed': '解讀失敗，請稍後再試', 'common.hours': '小時',
        'common.minutes': '分鐘', 'common.seconds': '秒', 'position.past': '過去影響',
        'position.present': '當下狀況', 'position.future': '未來趨勢', 'position.overall': '總體建議',
    },
    en: {
        'meta.title': 'Rune Divination | Free AI Reading',
        'meta.description': 'Free online rune divination with ancient Norse wisdom and AI-assisted readings for love, career, and life.',
        'v3.selectorLabel': 'Select language', 'v3.start': 'Begin Divination', 'v3.calm': 'Find stillness within',
        'v3.stars': 'Look up to a sky of stars', 'v3.hint': 'Reach out and choose your stones',
        'v3.past': 'Past', 'v3.present': 'Present', 'v3.future': 'Future', 'v3.overall': 'Overall',
        'nav.home': 'Home', 'nav.history': 'Reading History', 'nav.library': 'Rune Library',
        'common.close': 'Close', 'menu.open': 'Open menu',
        'type.title': 'Choose a Reading', 'type.subtitle': 'Choose the reading that suits you',
        'type.three': 'Three-Rune Spread', 'type.threeDescription': 'Explore the past, present, and future', 'type.four': 'Four-Rune Spread',
        'type.single': 'Single Rune', 'type.singleDescription': 'Guidance and advice from one rune',
        'question.title': 'What would you like to ask?', 'question.subtitle': 'Enter a question and let the runes guide you', 'question.general': 'General',
        'question.love': 'Love', 'question.career': 'Career', 'question.wealth': 'Wealth', 'question.life': 'Life',
        'question.label': 'Your question (optional)', 'question.placeholder': 'For example: Where is this relationship heading?',
        'question.skip': 'Skip the question and begin', 'question.submit': 'Begin Divination',
        'library.title': 'Rune Library', 'library.subtitle': 'Select a rune to learn more',
        'pager.previousRune': 'Previous rune (←)', 'pager.nextRune': 'Next rune (→)',
        'history.title': 'Reading History', 'history.subtitle': 'Up to {count} recent readings',
        'pager.previousRecord': 'Previous reading (←)', 'pager.nextRecord': 'Next reading (→)',
        'draw.title': 'Choose {count} runes', 'draw.subtitle': 'Be still and let your intuition guide you',
        'draw.selected': 'Selected', 'result.title': 'Reading Result', 'result.question': 'Question: {question}',
        'ai.title': 'AI Interpretation', 'ai.runeMeaning': 'Rune Meanings', 'ai.enabled': 'On', 'ai.disabled': 'Off',
        'ai.loading': 'The AI is interpreting your runes...', 'ai.loadingPlaceholder': 'Your reading is being prepared…',
        'ai.unlock': '🤖 Enable AI Interpretation', 'ai.unlockRemaining': '🤖 Enable AI Interpretation · {count} left today', 'ai.unavailable': 'AI interpretation unavailable', 'ai.quotaReached': 'Daily limit reached', 'ai.inProgress': 'AI interpreting…', 'ai.completed': 'AI interpretation complete!',
        'ai.failed': 'AI interpretation failed. Please try again later.', 'ai.quotaToast': 'Daily AI limit reached. Please try again tomorrow.',
        'ai.quotaTitle': 'Daily AI interpretation limit reached',
        'ai.quotaUsage': 'You have used {used} free AI readings today; {remaining} remain.',
        'ai.quotaReset': 'Resets in {countdown}', 'ai.tomorrow': 'Come back tomorrow',
        'ai.quotaNote': 'Thank you for your support. Your free allowance resets tomorrow.',
        'ai.support': 'Support this free service', 'ai.inlineHeader': 'AI Interpretation (Guidance, Advice & Action)',
        'ai.inlineReset': 'Daily limit reached. Resets in {countdown}',
        'share.button': 'Share Result', 'share.loading': 'Taking screenshot…', 'share.downloaded': 'Reading image downloaded!',
        'share.failed': 'Screenshot failed. Please take one manually.', 'share.title': 'Rune Divination Result',
        'action.again': 'Read Again', 'menu.home': 'Home', 'menu.history': 'Reading History',
        'menu.library': 'Rune Guide', 'menu.about': 'About Us', 'menu.support': '☕ Support Us',
        'footer.support': 'Support Us', 'about.toast': 'Rune Divination · Ancient Norse wisdom with AI interpretation',
        'drawer.back': '← Back', 'rune.upright': 'Upright', 'rune.reversed': 'Reversed', 'rune.blank': 'Blank Rune', 'rune.item': 'Rune', 'shuffle.title': 'Shuffling…',
        'rune.uprightTitle': '⬆️ Upright', 'rune.reversedTitle': '⬇️ Reversed',
        'history.empty': 'No readings yet', 'history.emptyHint': 'Your readings will appear here after your first session',
        'history.clear': 'Clear History', 'history.confirmClear': 'Clear history?', 'history.noAI': 'No AI reading', 'history.legacy': '(This is an older record without spread data)', 'history.detail': 'Reading details',
        'history.cleared': 'All reading history cleared', 'common.loadFailed': 'Unable to load. Please refresh the page.',
        'common.interpretationFailed': 'Unable to generate a reading. Please try again later.', 'common.hours': 'hours',
        'common.minutes': 'minutes', 'common.seconds': 'seconds', 'position.past': 'Past Influence',
        'position.present': 'Present State', 'position.future': 'Future Trend', 'position.overall': 'Overall Guidance',
    },
    ja: {
        'meta.title': 'ルーン占い | 無料AIリーディング',
        'meta.description': '北欧の古代ルーンとAIによる無料オンライン占い。恋愛、仕事、人生のヒントを探ります。',
        'v3.selectorLabel': '言語を選択', 'v3.start': '占いを始める', 'v3.calm': '心を静めて',
        'v3.stars': '見上げれば、満天の星空', 'v3.hint': '手を伸ばし、あなたの石を選んでください',
        'v3.past': '過去', 'v3.present': '現在', 'v3.future': '未来', 'v3.overall': '総合',
        'nav.home': 'ホームに戻る', 'nav.history': '占い履歴', 'nav.library': 'ルーン図鑑',
        'common.close': '閉じる', 'menu.open': 'メニューを開く',
        'type.title': '占い方法を選択', 'type.subtitle': 'あなたに合った占い方法をお選びください',
        'type.three': '三石の占い', 'type.threeDescription': '過去・現在・未来を読み解く', 'type.four': '四石の占い',
        'type.single': '一石の占い', 'type.singleDescription': '一つのルーンから導きと助言を得る',
        'question.title': '何を占いますか？', 'question.subtitle': '質問を入力して、ルーンから導きを受けましょう', 'question.general': '総合',
        'question.love': '恋愛', 'question.career': '仕事', 'question.wealth': '金運', 'question.life': '人生',
        'question.label': '占いたいこと（任意）', 'question.placeholder': '例：この人との関係はどう進展しますか？',
        'question.skip': '質問せずに占う', 'question.submit': '占いを始める',
        'library.title': 'ルーン図鑑', 'library.subtitle': 'ルーンを選ぶと詳しい解説を読めます',
        'pager.previousRune': '前のルーン（←）', 'pager.nextRune': '次のルーン（→）',
        'history.title': '占い履歴', 'history.subtitle': '直近{count}件まで保存されます',
        'pager.previousRecord': '前の記録（←）', 'pager.nextRecord': '次の記録（→）',
        'draw.title': 'ルーンを{count}個選んでください', 'draw.subtitle': '心を静め、直感に従って選びましょう',
        'draw.selected': '選択済み', 'result.title': '占い結果', 'result.question': '質問：{question}',
        'ai.title': 'AIリーディング', 'ai.runeMeaning': 'ルーンの意味', 'ai.enabled': 'オン', 'ai.disabled': 'オフ',
        'ai.loading': 'AIがルーンを読み解いています…', 'ai.loadingPlaceholder': 'リーディングを準備しています…',
        'ai.unlock': '🤖 AIリーディングを有効にする', 'ai.unlockRemaining': '🤖 AIリーディングを有効にする · 本日あと{count}回', 'ai.unavailable': 'AIリーディングは利用できません', 'ai.quotaReached': '本日の利用上限に達しました', 'ai.inProgress': 'AIが読み解いています…', 'ai.completed': 'AIリーディングが完了しました！',
        'ai.failed': 'AIリーディングに失敗しました。しばらくしてからお試しください。', 'ai.quotaToast': '本日のAI利用上限に達しました。明日またお試しください。',
        'ai.quotaTitle': '本日のAI利用上限に達しました',
        'ai.quotaUsage': '本日の無料AIリーディングは{used}回利用済みです。残り{remaining}回です。',
        'ai.quotaReset': '{countdown}後にリセット', 'ai.tomorrow': '明日またお越しください',
        'ai.quotaNote': 'ご支援ありがとうございます。無料回数は明日リセットされます。',
        'ai.support': '無料サービスを応援する', 'ai.inlineHeader': 'AIリーディング（総合的な指針・助言と行動）',
        'ai.inlineReset': '本日の上限に達しました。{countdown}後にリセットされます',
        'share.button': '結果を共有', 'share.loading': '画像を作成中…', 'share.downloaded': '占い結果の画像を保存しました！',
        'share.failed': '画像を作成できませんでした。手動でスクリーンショットを撮ってください。', 'share.title': 'ルーン占いの結果',
        'action.again': 'もう一度占う', 'menu.home': 'ホーム', 'menu.history': '占い履歴',
        'menu.library': 'ルーンの紹介', 'menu.about': 'このサイトについて', 'menu.support': '☕ 活動を応援する',
        'footer.support': '応援する', 'about.toast': 'ルーン占い · 北欧の古代の知恵とAIリーディング',
        'drawer.back': '← 戻る', 'rune.upright': '正位置', 'rune.reversed': '逆位置', 'rune.blank': 'ブランクルーン', 'rune.item': 'ルーン', 'shuffle.title': 'シャッフル中…',
        'rune.uprightTitle': '⬆️ 正位置', 'rune.reversedTitle': '⬇️ 逆位置',
        'history.empty': '占い履歴はありません', 'history.emptyHint': '占いをすると、ここに履歴が保存されます',
        'history.clear': '履歴を削除', 'history.confirmClear': '本当に削除しますか？', 'history.noAI': 'AI未読解', 'history.legacy': '（旧データのため、スプレッド情報がありません）', 'history.detail': '占いの詳細',
        'history.cleared': '占い履歴をすべて削除しました', 'common.loadFailed': '読み込みに失敗しました。ページを再読み込みしてください。',
        'common.interpretationFailed': '読み解きに失敗しました。しばらくしてからお試しください。', 'common.hours': '時間',
        'common.minutes': '分', 'common.seconds': '秒', 'position.past': '過去の影響',
        'position.present': '現在の状況', 'position.future': '未来の傾向', 'position.overall': '総合的な指針',
    },
};

const READING_LABELS = {
    'zh-TW': { past: '過去影響', present: '當下狀況', future: '未來趨勢', overall: '總體建議', guidance: '符石指引', advice: '建議與行動', upright: '正位', reversed: '逆位' },
    'zh-CN': { past: '过去影响', present: '当下状况', future: '未来趋势', overall: '总体建议', guidance: '符石指引', advice: '建议与行动', upright: '正位', reversed: '逆位' },
    en: { past: 'Past Influence', present: 'Present State', future: 'Future Trend', overall: 'Overall Guidance', guidance: 'Rune Guidance', advice: 'Advice & Action', upright: 'Upright', reversed: 'Reversed' },
    ja: { past: '過去の影響', present: '現在の状況', future: '未来の傾向', overall: '総合的な指針', guidance: 'ルーンの導き', advice: 'アドバイスと行動', upright: '正位置', reversed: '逆位置' },
    ko: { past: '과거의 영향', present: '현재 상황', future: '미래 동향', overall: '종합 지침', guidance: '룬의 인도', advice: '조언과 행동', upright: '정방향', reversed: '역방향' },
    fr: { past: 'Influence Passée', present: 'Situation Présente', future: 'Tendance Future', overall: 'Guidance Globale', guidance: 'Guidance des Runes', advice: 'Conseils & Actions', upright: 'À l’endroit', reversed: 'Inversé' },
    de: { past: 'Vergangenheit', present: 'Gegenwart', future: 'Zukunft', overall: 'Gesamtführung', guidance: 'Runenführung', advice: 'Rat & Handlung', upright: 'Aufrecht', reversed: 'Umgekehrt' },
    es: { past: 'Influencia Pasada', present: 'Estado Presente', future: 'Tendencia Futura', overall: 'Guía General', guidance: 'Guía de las Runas', advice: 'Consejo y Acción', upright: 'Derecho', reversed: 'Invertido' },
};

function normalizeSelectedLanguage(lang) {
    const value = String(lang || '').trim().toLowerCase().replace(/_/g, '-');
    for (const [locale, config] of Object.entries(APP_LANGUAGE_REGISTRY)) {
        const aliases = [locale, ...config.aliases].map(alias => alias.toLowerCase());
        if (aliases.includes(value) || aliases.includes(value.split('-')[0])) return locale;
    }
    return DEFAULT_APP_LANGUAGE;
}

function getLanguageConfig(lang = getSelectedLanguage()) {
    return APP_LANGUAGE_REGISTRY[normalizeSelectedLanguage(lang)];
}

function getSelectedLanguage() {
    if (activeAppLanguage) return activeAppLanguage;
    try {
        const stored = typeof localStorage !== 'undefined' && localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
        if (stored) return normalizeSelectedLanguage(stored);
    } catch (_) {}
    if (typeof window !== 'undefined' && window.runeLanguage) return normalizeSelectedLanguage(window.runeLanguage);
    return DEFAULT_APP_LANGUAGE;
}

function setSelectedLanguage(lang) {
    const selected = normalizeSelectedLanguage(lang);
    activeAppLanguage = selected;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, selected); } catch (_) {}
    if (typeof window !== 'undefined') window.runeLanguage = selected;
    return selected;
}

function t(key, values = {}, lang = getSelectedLanguage()) {
    const language = normalizeSelectedLanguage(lang);
    const template = APP_UI_COPY[language]?.[key] ?? APP_UI_COPY[DEFAULT_APP_LANGUAGE][key] ?? key;
    return String(template).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

const RUNE_CONTENT_JA = {
    Fehu: ['フェフ', ['財産', '豊かさ', '循環'], '努力の成果を受け取り、豊かさを分かち合いましょう'],
    Uruz: ['ウルズ', ['生命力', '強さ', '回復'], '内なる力を信じ、心身を整えて前へ進みましょう'],
    Thurisaz: ['スリサズ', ['防御', '試練', '慎重さ'], '障害の意味を見極め、焦らず慎重に行動しましょう'],
    Ansuz: ['アンスズ', ['知恵', '対話', 'ひらめき'], '人の言葉に耳を傾け、得た気づきを伝えましょう'],
    Raidho: ['ライド', ['旅', '進展', '調和'], '進む方向を確かめ、自分の歩調で進みましょう'],
    Kenaz: ['ケナズ', ['創造性', '学び', '情熱'], '好奇心と情熱を活かし、新しい可能性を形にしましょう'],
    Gebo: ['ゲボ', ['贈り物', '協力', '対等さ'], '与えることと受け取ることの調和を大切にしましょう'],
    Wunjo: ['ウンジョ', ['喜び', '調和', '達成'], '小さな喜びを分かち合い、心地よい関係を育てましょう'],
    Hagalaz: ['ハガラズ', ['変化', '試練', '解放'], '予想外の変化を受け止め、不要なものを手放しましょう'],
    Nauthiz: ['ナウシズ', ['必要性', '忍耐', '制約'], '限られた条件を見つめ直し、必要なことから着実に進めましょう'],
    Isa: ['イサ', ['静止', '集中', '内省'], '立ち止まる時間を活かし、心を澄ませて状況を見つめましょう'],
    Jera: ['イェラ', ['収穫', '周期', '積み重ね'], 'これまでの積み重ねを信じ、成果が実る時を待ちましょう'],
    Eihwaz: ['エイワズ', ['忍耐', '変容', '保護'], '変化の過程を受け入れ、長い目で目標に向かいましょう'],
    Perthro: ['ペルスロ', ['偶然', '可能性', '未知'], 'まだ見えない可能性に心を開き、柔軟に選択しましょう'],
    Algiz: ['アルギズ', ['保護', '直感', '境界'], '直感を尊重し、自分を守るための境界を保ちましょう'],
    Sowilo: ['ソウェイル', ['希望', '成功', '活力'], '目標に光を当て、自信を持って一歩を踏み出しましょう'],
    Tiwaz: ['ティワズ', ['正義', '勇気', '目標'], '信念と誠実さを持ち、勇気ある選択をしましょう'],
    Berkano: ['ベルカナ', ['成長', '癒やし', '始まり'], '新しい芽を大切に育て、焦らず成長を見守りましょう'],
    Ehwaz: ['エーワズ', ['信頼', '協力', '移動'], '信頼できる相手と歩調を合わせ、共に前進しましょう'],
    Mannaz: ['マンナズ', ['自己理解', '人間関係', '共同体'], '自分と周囲のつながりを見つめ、助け合いを受け入れましょう'],
    Laguz: ['ラグズ', ['感情', '直感', '流れ'], '感情の流れを受け入れ、内なる直感に耳を傾けましょう'],
    Ingwaz: ['イングワズ', ['実り', '内なる力', '完結'], '内側で育った力を信じ、次の段階へ進む準備をしましょう'],
    Dagaz: ['ダガズ', ['転換', '光', '目覚め'], '視点を切り替え、新しい局面の訪れを受け入れましょう'],
    Othala: ['オサラ', ['ルーツ', '継承', '居場所'], '自分のルーツを大切にし、受け継いだ価値を未来へつなぎましょう'],
    Wyrd: ['ウィルド', ['運命', '未知', '可能性'], 'まだ定まっていない未来に心を開き、自分の選択を重ねましょう'],
};
const RUNE_CONTENT_BY_LANGUAGE = Object.freeze({ ja: RUNE_CONTENT_JA });
const RUNE_NAMES_BY_LANGUAGE = Object.fromEntries(Object.entries(RUNE_CONTENT_BY_LANGUAGE).map(([language, content]) => [
    language,
    Object.fromEntries(Object.entries(content).map(([key, [name]]) => [key, name])),
]));

function getRuneDisplayName(rune, lang = getSelectedLanguage()) {
    const language = normalizeSelectedLanguage(lang);
    const localizedName = RUNE_NAMES_BY_LANGUAGE[language]?.[rune?.name];
    if (localizedName) return localizedName;
    return language === DEFAULT_APP_LANGUAGE ? (rune?.chineseName || rune?.name || '') : (rune?.name || '');
}

function getLocalizedRuneContent(rune, lang = getSelectedLanguage()) {
    const language = normalizeSelectedLanguage(lang);
    if (language === 'en') {
        const orientation = typeof window !== 'undefined'
            ? window.RUNES_ORIENTATION_EN?.[rune?.name?.toLowerCase()]
            : null;
        if (orientation) {
            return {
                ...rune,
                displayName: rune.name,
                meaning: orientation.upright.short,
                keywords: [],
                upright: orientation.upright,
                reversed: orientation.reversed,
            };
        }
        const unavailable = {
            short: 'English interpretation unavailable.',
            detailed: 'An English interpretation for this rune is not available yet.',
        };
        return { ...rune, displayName: rune?.name || '', meaning: unavailable.short, keywords: [], upright: unavailable, reversed: unavailable };
    }
    const content = RUNE_CONTENT_BY_LANGUAGE[language];
    if (!content) return rune;
    const [name, keywords, theme] = content[rune?.name] || [rune?.name || 'ルーン', ['導き', '可能性'], '自分の直感を信じ、今できることから始めましょう'];
    return {
        ...rune,
        displayName: name,
        meaning: `${keywords.join('・')}を象徴するルーンです。`,
        keywords,
        upright: {
            short: `${keywords[0]}が前向きに働くときです。`,
            detailed: `正位置では、${theme}。周囲との調和を保ちながら、無理のない一歩を重ねていきましょう。`,
        },
        reversed: {
            short: `${keywords[0]}の力が滞りやすい状態です。`,
            detailed: `逆位置では、${theme}。焦って結論を出さず、今の状況や自分の本当の望みを見直してみましょう。`,
        },
    };
}

function getPositionLabel(position, lang = getSelectedLanguage()) {
    const positionKeys = { top: 'overall', left: 'past', center: 'present', right: 'future' };
    const aliases = {
        '過去': 'past', '過去影響': 'past', '過去の影響': 'past',
        '現在': 'present', '當下': 'present', '當下狀況': 'present', '現在の状況': 'present',
        '未來': 'future', '未來趨勢': 'future', '未来': 'future', '未来の傾向': 'future',
        '整體': 'overall', '總體建議': 'overall', '総合': 'overall', '総合的な指針': 'overall',
        '指引': 'guidance', '符石指引': 'guidance', 'ルーンの導き': 'guidance',
    };
    const key = positionKeys[position] || aliases[position];
    if (key === 'guidance') return getLabels(lang).guidance;
    return key ? t(`position.${key}`, {}, lang) : (position || '');
}

function formatCountdown(seconds, lang = getSelectedLanguage()) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const remainder = total % 60;
    return `${hours} ${t('common.hours', {}, lang)} ${minutes} ${t('common.minutes', {}, lang)} ${remainder} ${t('common.seconds', {}, lang)}`;
}

function renderLanguageOptions(picker) {
    const options = document.createDocumentFragment();
    for (const [locale, config] of Object.entries(APP_LANGUAGE_REGISTRY)) {
        const option = document.createElement('option');
        option.value = locale;
        option.textContent = config.label;
        options.appendChild(option);
    }
    picker.replaceChildren(options);
}

function applyTranslations(language = getSelectedLanguage()) {
    const selected = normalizeSelectedLanguage(language);
    activeAppLanguage = selected;
    document.documentElement.lang = APP_LANGUAGE_REGISTRY[selected].htmlLang;
    document.querySelectorAll('[data-i18n]').forEach(element => {
        let values = {};
        try { values = JSON.parse(element.dataset.i18nValues || '{}'); } catch (_) {}
        const value = t(element.dataset.i18n, values, selected);
        if (element.dataset.i18nHtml === 'true') element.innerHTML = value;
        else element.textContent = value;
    });
    const attrs = ['title', 'aria-label', 'placeholder', 'alt', 'content'];
    for (const attr of attrs) {
        const attrKey = attr.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        const dataKey = `i18n${attrKey[0].toUpperCase()}${attrKey.slice(1)}`;
        const attrSlug = attr.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
        document.querySelectorAll(`[data-i18n-${attrSlug}]`).forEach(element => {
            element.setAttribute(attr, t(element.dataset[dataKey]));
        });
    }
    const picker = document.getElementById('v3-language-select');
    if (picker) {
        renderLanguageOptions(picker);
        picker.value = selected;
    }
    return selected;
}

function getLabels(lang = getSelectedLanguage()) {
    const value = String(lang || DEFAULT_APP_LANGUAGE).toLowerCase();
    const base = value.split('-')[0];
    return READING_LABELS[value]
        || READING_LABELS[base]
        || READING_LABELS[normalizeSelectedLanguage(value)]
        || READING_LABELS[DEFAULT_APP_LANGUAGE];
}

function getOutputLanguageInstruction(lang = getSelectedLanguage()) {
    return getLanguageConfig(lang).outputLanguage;
}

if (typeof window !== 'undefined') {
    Object.assign(window, {
        APP_UI_COPY, READING_LABELS, APP_LANGUAGE_REGISTRY, SUPPORTED_APP_LANGUAGES,
        getLanguageConfig, getLabels, getOutputLanguageInstruction, getSelectedLanguage,
        setSelectedLanguage, applyTranslations, t, getRuneDisplayName,
        getLocalizedRuneContent, getPositionLabel, formatCountdown,
        runeLanguage: getSelectedLanguage(),
    });
}
