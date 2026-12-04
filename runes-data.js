// Rune identities and spread configuration. Localized meanings live in js/data/rune-content/<locale>.js.
const RUNES_CORE_DATA = [
    {
        "id": 1,
        "symbol": "ᚠ",
        "name": "Fehu"
    },
    {
        "id": 2,
        "symbol": "ᚢ",
        "name": "Uruz"
    },
    {
        "id": 3,
        "symbol": "ᚦ",
        "name": "Thurisaz"
    },
    {
        "id": 4,
        "symbol": "ᚨ",
        "name": "Ansuz"
    },
    {
        "id": 5,
        "symbol": "ᚱ",
        "name": "Raidho"
    },
    {
        "id": 6,
        "symbol": "ᚲ",
        "name": "Kenaz"
    },
    {
        "id": 7,
        "symbol": "ᚷ",
        "name": "Gebo",
        "reversible": false
    },
    {
        "id": 8,
        "symbol": "ᚹ",
        "name": "Wunjo"
    },
    {
        "id": 9,
        "symbol": "ᚺ",
        "name": "Hagalaz",
        "reversible": false
    },
    {
        "id": 10,
        "symbol": "ᚾ",
        "name": "Nauthiz",
        "reversible": false
    },
    {
        "id": 11,
        "symbol": "ᛁ",
        "name": "Isa",
        "reversible": false
    },
    {
        "id": 12,
        "symbol": "ᛃ",
        "name": "Jera",
        "reversible": false
    },
    {
        "id": 13,
        "symbol": "ᛇ",
        "name": "Eihwaz",
        "reversible": false
    },
    {
        "id": 14,
        "symbol": "ᛈ",
        "name": "Perthro"
    },
    {
        "id": 15,
        "symbol": "ᛉ",
        "name": "Algiz"
    },
    {
        "id": 16,
        "symbol": "ᛋ",
        "name": "Sowilo",
        "reversible": false
    },
    {
        "id": 17,
        "symbol": "ᛏ",
        "name": "Tiwaz"
    },
    {
        "id": 18,
        "symbol": "ᛒ",
        "name": "Berkano"
    },
    {
        "id": 19,
        "symbol": "ᛖ",
        "name": "Ehwaz"
    },
    {
        "id": 20,
        "symbol": "ᛗ",
        "name": "Mannaz"
    },
    {
        "id": 21,
        "symbol": "ᛚ",
        "name": "Laguz"
    },
    {
        "id": 22,
        "symbol": "ᛜ",
        "name": "Ingwaz",
        "reversible": false
    },
    {
        "id": 23,
        "symbol": "ᛞ",
        "name": "Dagaz",
        "reversible": false
    },
    {
        "id": 24,
        "symbol": "ᛟ",
        "name": "Othala"
    },
    {
        "id": 25,
        "symbol": "◯",
        "name": "Wyrd",
        "reversible": false
    }
];

const RUNE_CONTENT_ZH_TW = typeof module !== 'undefined' && module.exports
    ? require('./js/data/rune-content/zh-TW.js')
    : (typeof window !== 'undefined' ? window.RUNE_CONTENT_BY_LANGUAGE?.['zh-TW'] || {} : {});

const RUNES_DATA = RUNES_CORE_DATA.map(rune => ({
    ...rune,
    ...(RUNE_CONTENT_ZH_TW[rune.name.toLowerCase()] || {}),
}));

const DIVINATION_TYPES = {
    'three-runes': {
        name: '三石陣占卜',
        runeCount: 3,
        positions: ['過去', '現在', '未來'],
        positionKeys: ['past', 'present', 'future'],
        description: '透過三塊符石了解事件的過去、現在和未來'
    },
    'single-rune': {
        name: '單石占卜',
        runeCount: 1,
        positions: ['指引'],
        positionKeys: ['guidance'],
        description: '單一符石的指引與建議'
    },
    'four-runes': {
        name: '四石陣占卜',
        runeCount: 4,
        positions: ['過去', '現在', '未來', '整體'],
        positionKeys: ['past', 'present', 'future', 'overall'],
        description: '透過四塊符石，綜觀總體建議與過去、現在、未來'
    }
};

const CATEGORIES = {
    love: { name: '感情', icon: '💕', color: '#ff6b9d' },
    career: { name: '事業', icon: '💼', color: '#4a90e2' },
    wealth: { name: '財富', icon: '💰', color: '#f5a623' },
    life: { name: '人生', icon: '🌟', color: '#7ed321' },
    general: { name: '綜合', icon: '🔮', color: '#9b59b6' }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RUNES_DATA, DIVINATION_TYPES, CATEGORIES };
}
