/**
 * Rune stone image sets.
 * To switch artwork, add a set here and change activeSet; application code stays untouched.
 */
window.RUNE_STONE_ASSET_CONFIG = {
    activeSet: 'indigo_sapphire',
    sets: {
        indigo_sapphire: {
            basePath: 'assets/images/rune-stones',
            cardBack: 'assets/images/card-backs/card-back-norse-prosperity.jpg',
            cardBackFit: 'cover',
            frontPattern: 'front/rune-{number}-{name}.webp',
            frontPatternLibrary: 'front/rune-{number}-{name}.webp',
            surfaceColor: '#101a29',
            imageScale: 1.22        // 正面符石仍使用 contain 置中
        }
    }
};
