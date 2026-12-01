/**
 * Rune stone image sets.
 * To switch artwork, add a set here and change activeSet; application code stays untouched.
 */
window.RUNE_STONE_ASSET_CONFIG = {
    activeSet: 'indigo_sapphire',
    sets: {
        indigo_sapphire: {
            basePath: 'assets/rune-stones',
            back: 'back/stone-back-indigo_sapphire.webp',  // 保留備用（石頭背面）
            cardBack: 'assets/images/card-backs/card-back-norse-prosperity.jpg', // 實際卡背
            cardBackFit: 'cover',   // 矩形卡背：填滿整張卡
            frontPattern: 'front/card-stone/rune-{number}-{name}.png',         // 占卜翻牌：高清 PNG
            frontPatternLibrary: 'front/stone/rune-{number}-{name}.webp',          // 圖鑑/Modal：輕量 WebP
            surfaceColor: '#101a29',
            imageScale: 1.22        // 正面符石仍使用 contain 置中
        }
    }
};
