/**
 * i18n — 占卜解讀的顯示標籤
 *
 * AI 輸出 JSON（固定語意 key），前端用這裡的對照表轉成顯示文字。
 * 新增語言：在 LABELS 加一個 key 就好，不用動 prompt 或 AI 邏輯。
 *
 * 語意 key（position）：
 *   past / present / future / overall / guidance
 * 其他 key：
 *   advice / upright / reversed / spread_<type>
 */
const READING_LABELS = {
    'zh-TW': {
        past:     '過去影響',
        present:  '當下狀況',
        future:   '未來趨勢',
        overall:  '總體建議',
        guidance: '符石指引',
        advice:   '建議與行動',
        upright:  '正位',
        reversed: '逆位',
    },
    'zh-CN': {
        past:     '过去影响',
        present:  '当下状况',
        future:   '未来趋势',
        overall:  '总体建议',
        guidance: '符石指引',
        advice:   '建议与行动',
        upright:  '正位',
        reversed: '逆位',
    },
    'en': {
        past:     'Past Influence',
        present:  'Present State',
        future:   'Future Trend',
        overall:  'Overall Guidance',
        guidance: 'Rune Guidance',
        advice:   'Advice & Action',
        upright:  'Upright',
        reversed: 'Reversed',
    },
    'ja': {
        past:     '過去の影響',
        present:  '現在の状況',
        future:   '未来の傾向',
        overall:  '総合的な指針',
        guidance: '符文の導き',
        advice:   'アドバイスと行動',
        upright:  '正位置',
        reversed: '逆位置',
    },
    'ko': {
        past:     '과거의 영향',
        present:  '현재 상황',
        future:   '미래 동향',
        overall:  '종합 지침',
        guidance: '룬의 인도',
        advice:   '조언과 행동',
        upright:  '정방향',
        reversed: '역방향',
    },
    'fr': {
        past:     'Influence Passée',
        present:  'Situation Présente',
        future:   'Tendance Future',
        overall:  'Guidance Globale',
        guidance: 'Guidance des Runes',
        advice:   'Conseils & Actions',
        upright:  'À l\'endroit',
        reversed: 'Inversé',
    },
    'de': {
        past:     'Vergangenheit',
        present:  'Gegenwart',
        future:   'Zukunft',
        overall:  'Gesamtführung',
        guidance: 'Runenführung',
        advice:   'Rat & Handlung',
        upright:  'Aufrecht',
        reversed: 'Umgekehrt',
    },
    'es': {
        past:     'Influencia Pasada',
        present:  'Estado Presente',
        future:   'Tendencia Futura',
        overall:  'Guía General',
        guidance: 'Guía de las Runas',
        advice:   'Consejo y Acción',
        upright:  'Derecho',
        reversed: 'Invertido',
    },
};

const APP_LANGUAGE_STORAGE_KEY = 'rune_divination_language';
const SUPPORTED_APP_LANGUAGES = ['zh-TW', 'en', 'ja'];

function normalizeSelectedLanguage(lang) {
    const base = String(lang || '').toLowerCase().split('-')[0];
    if (base === 'en') return 'en';
    if (base === 'ja') return 'ja';
    return 'zh-TW';
}

function getSelectedLanguage() {
    try {
        if (typeof localStorage !== 'undefined') {
            const stored = localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
            if (stored) return normalizeSelectedLanguage(stored);
        }
    } catch (_) {}
    if (typeof window !== 'undefined' && window.runeLanguage) {
        return normalizeSelectedLanguage(window.runeLanguage);
    }
    return 'zh-TW';
}

function setSelectedLanguage(lang) {
    const selected = normalizeSelectedLanguage(lang);
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, selected);
        }
    } catch (_) {}
    if (typeof window !== 'undefined') window.runeLanguage = selected;
    return selected;
}

/**
 * 取得目前選擇語系對應的解讀標籤集
 * 優先精確匹配（zh-TW），fallback 到語系（zh），再 fallback 到英文
 */
function getLabels(lang) {
    if (!lang) lang = (typeof getSelectedLanguage === 'function')
        ? getSelectedLanguage()
        : ((typeof navigator !== 'undefined') ? navigator.language : 'en');
    if (READING_LABELS[lang])            return READING_LABELS[lang];
    const base = lang.split('-')[0];
    // zh → zh-TW（繁中優先）
    const zhMap = { zh: 'zh-TW' };
    const mapped = zhMap[base] || base;
    return READING_LABELS[mapped] || READING_LABELS[base] || READING_LABELS['en'];
}

/**
 * 偵測目前瀏覽器語系，回傳 prompt 用的語言描述
 */
function getOutputLanguageInstruction(lang) {
    if (!lang) lang = (typeof getSelectedLanguage === 'function')
        ? getSelectedLanguage()
        : ((typeof navigator !== 'undefined') ? navigator.language : 'en');
    const map = {
        'zh-TW': 'Traditional Chinese (繁體中文)',
        'zh-HK': 'Traditional Chinese (繁體中文)',
        'zh-CN': 'Simplified Chinese (简体中文)',
        'zh':    'Traditional Chinese (繁體中文)',
        'en':    'English',
        'ja':    'Japanese (日本語)',
        'ko':    'Korean (한국어)',
        'fr':    'French (Français)',
        'de':    'German (Deutsch)',
        'es':    'Spanish (Español)',
    };
    return map[lang] || map[lang.split('-')[0]] || 'English';
}

if (typeof window !== 'undefined') {
    window.READING_LABELS = READING_LABELS;
    window.getLabels = getLabels;
    window.getOutputLanguageInstruction = getOutputLanguageInstruction;
    window.SUPPORTED_APP_LANGUAGES = SUPPORTED_APP_LANGUAGES;
    window.getSelectedLanguage = getSelectedLanguage;
    window.setSelectedLanguage = setSelectedLanguage;
    window.runeLanguage = getSelectedLanguage();
}
