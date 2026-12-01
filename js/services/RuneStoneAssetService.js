/**
 * RuneStoneAssetService — single place for stone-set paths, image loading and rendering.
 * Add a set to js/data/rune-stone-assets.js and select it there to replace the artwork.
 */
class RuneStoneAssetService {
    constructor(config = window.RUNE_STONE_ASSET_CONFIG) {
        const set = config?.sets?.[config.activeSet];
        if (!set) throw new Error(`Unknown rune stone asset set: ${config?.activeSet}`);

        this.set = set;
        this.basePath = set.basePath.replace(/\/$/, '');
        this.surfaceColor = set.surfaceColor || '#101a29';
        this.imageScale = set.imageScale || 1;
        this._imagePromises = new Map();
        this._backUrl = this._joinPath(set.back);
    }

    _joinPath(path) {
        return `${this.basePath}/${path.replace(/^\//, '')}`;
    }

    _findRune(runeRef) {
        if (runeRef && typeof runeRef === 'object') return runeRef;
        const ref = String(runeRef ?? '').toLowerCase();
        const runes = typeof RUNES_DATA !== 'undefined' && Array.isArray(RUNES_DATA)
            ? RUNES_DATA
            : [];
        return runes.find(rune =>
            String(rune.id).toLowerCase() === ref || rune.name?.toLowerCase() === ref
        ) || null;
    }

    getBackUrl() {
        return this._backUrl;
    }

    getFrontUrl(runeRef) {
        const rune = this._findRune(runeRef);
        if (!rune) return this._backUrl;

        const filename = this.set.frontPattern
            .replace('{number}', String(rune.id).padStart(2, '0'))
            .replace('{name}', String(rune.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'));
        return this._joinPath(filename);
    }

    applyCssVariables() {
        document.documentElement.style.setProperty('--rune-stone-back-image', `url("${this._backUrl}")`);
        document.documentElement.style.setProperty('--rune-stone-surface-color', this.surfaceColor);
        document.documentElement.style.setProperty('--rune-stone-image-scale', `${this.imageScale * 100}%`);
    }

    _loadImage(url) {
        if (!this._imagePromises.has(url)) {
            this._imagePromises.set(url, new Promise((resolve, reject) => {
                const image = new Image();
                image.onload = () => resolve(image);
                image.onerror = () => reject(new Error(`Unable to load rune stone image: ${url}`));
                image.src = url;
            }));
        }
        return this._imagePromises.get(url);
    }

    _drawContained(ctx, image, width, height) {
        const scale = Math.min(width, height) * this.imageScale;
        const drawWidth = scale * (image.naturalWidth / image.naturalHeight);
        const drawHeight = scale;
        ctx.fillStyle = this.surfaceColor;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    }

    async drawToCanvas(canvas, imageUrl) {
        if (!canvas || !imageUrl) return false;
        try {
            const image = await this._loadImage(imageUrl);
            const ctx = canvas.getContext('2d');
            if (!ctx) return false;
            this._drawContained(ctx, image, canvas.width, canvas.height);
            return true;
        } catch (error) {
            console.warn('[RuneStoneAssetService]', error);
            return false;
        }
    }

    drawRuneToCanvas(canvas, runeRef) {
        return this.drawToCanvas(canvas, this.getFrontUrl(runeRef));
    }

    drawBackToCanvas(canvas) {
        return this.drawToCanvas(canvas, this._backUrl);
    }

    async _createCardDataUrl(imageUrl, width, height) {
        const image = await this._loadImage(imageUrl);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        this._drawContained(canvas.getContext('2d'), image, width, height);
        return canvas.toDataURL('image/png');
    }

    getFrontDataUrl(runeRef, width, height) {
        return this._createCardDataUrl(this.getFrontUrl(runeRef), width, height);
    }

    getBackDataUrl(width, height) {
        return this._createCardDataUrl(this._backUrl, width, height);
    }
}

window.RuneStoneAssetService = RuneStoneAssetService;
