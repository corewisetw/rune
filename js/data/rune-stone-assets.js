/**
 * Rune stone image sets.
 * To switch artwork, add a set here and change activeSet; application code stays untouched.
 */
window.RUNE_STONE_ASSET_CONFIG = {
    activeSet: 'indigo_sapphire',
    sets: {
        indigo_sapphire: {
            basePath: 'assets/stones',
            cardBack:  'assets/card-back/card-back-norse-prosperity.webp',
            cardBg:    'assets/card-bg/card-front-bg-prosperity-soft.webp',
            cardBackFit: 'cover',
            cardBackgroundBrightness: 1.2,
            frontPattern: 'rune-{number}-{name}.webp',
            frontPatternLibrary: 'rune-{number}-{name}.webp',
            surfaceColor: '#0c1428',
            imageScale: 1.22
        }
    }
};
