// Server-side allowlist for model instructions. Never use a client-provided
// outputLanguage string in the system prompt.
const OUTPUT_LANGUAGES = Object.freeze({
    'zh-TW': 'Traditional Chinese (繁體中文)',
    en: 'English',
    ja: 'Japanese (日本語)',
});

function getOutputLanguageName(language) {
    const value = String(language || '').trim().toLowerCase();
    if (value === 'ja' || value === 'jp' || value.startsWith('ja-') || value.startsWith('jp-')) {
        return OUTPUT_LANGUAGES.ja;
    }
    if (value === 'en' || value.startsWith('en-')) return OUTPUT_LANGUAGES.en;
    return OUTPUT_LANGUAGES['zh-TW'];
}

module.exports = { getOutputLanguageName };
