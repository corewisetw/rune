/**
 * Rune stone image sets.
 * To switch artwork, add a set here and change activeSet; application code stays untouched.
 */
window.RUNE_STONE_ASSET_CONFIG = {
    activeSet: 'indigo_sapphire',
    sets: {
        indigo_sapphire: {
            basePath: 'assets/rune-stones',
            back: 'back/stone-back-indigo_sapphire.webp',
            frontPattern: 'front/rune-{number}-{name}.webp',
            surfaceColor: '#101a29',
            imageScale: 1.22
        }
    }
};
