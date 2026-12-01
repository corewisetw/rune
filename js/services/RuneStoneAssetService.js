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
        this.cardBackgroundBrightness = set.cardBackgroundBrightness ?? 1;
        this._imagePromises = new Map();
        // cardBack（全路徑）優先；無則退回 stone back
        this._backUrl = set.cardBack ?? this._joinPath(set.back);
        this._backFit = set.cardBackFit ?? 'contain';
        // cardBg：翻牌後底層背景圖
        this._cardBgUrl = set.cardBg ?? this._backUrl;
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

    getBackUrl() { return this._backUrl; }
    getCardBgUrl() { return this._cardBgUrl; }

    /** 占卜翻牌用（高清，預設 frontPattern） */
    getFrontUrl(runeRef) {
        return this._buildFrontUrl(runeRef, this.set.frontPattern);
    }

    /** 圖鑑/Modal 用（輕量，使用 frontPatternLibrary 若定義） */
    getFrontLibraryUrl(runeRef) {
        return this._buildFrontUrl(runeRef, this.set.frontPatternLibrary ?? this.set.frontPattern);
    }

    _buildFrontUrl(runeRef, pattern) {
        const rune = this._findRune(runeRef);
        if (!rune) return this._backUrl;
        const filename = pattern
            .replace('{number}', String(rune.id).padStart(2, '0'))
            .replace('{name}', String(rune.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'));
        return this._joinPath(filename);
    }

    applyCssVariables() {
        const backImageUrl = new URL(this._backUrl, document.baseURI).href;
        document.documentElement.style.setProperty('--rune-stone-back-image', `url("${backImageUrl}")`);
        document.documentElement.style.setProperty('--rune-stone-surface-color', this.surfaceColor);
        document.documentElement.style.setProperty('--rune-card-background-brightness', this.cardBackgroundBrightness);
        // cover 模式（卡腕图）用 CSS cover；contain 模式（石頭图）保持比例
        const bgSize = this._backFit === 'cover' ? 'cover' : `${this.imageScale * 100}% auto`;
        document.documentElement.style.setProperty('--rune-stone-image-scale', bgSize);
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

    /** 符石正面：置中 + imageScale 縮放（透明邊緩可超出） */
    _drawContained(ctx, image, width, height) {
        const scale = Math.min(width, height) * this.imageScale;
        const drawWidth = scale * (image.naturalWidth / image.naturalHeight);
        const drawHeight = scale;
        ctx.fillStyle = this.surfaceColor;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    }

    /** 卡腕背面：object-fit cover（置中裁切，不留白） */
    _drawCover(ctx, image, width, height) {
        const imgW = image.naturalWidth, imgH = image.naturalHeight;
        const scale = Math.max(width / imgW, height / imgH);
        const drawW = imgW * scale, drawH = imgH * scale;
        ctx.fillStyle = this.surfaceColor;
        ctx.fillRect(0, 0, width, height);
        ctx.save();
        ctx.filter = `brightness(${this.cardBackgroundBrightness})`;
        ctx.drawImage(image, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
        ctx.restore();
    }

    _drawToFit(ctx, image, width, height, fit) {
        if (fit === 'cover') this._drawCover(ctx, image, width, height);
        else this._drawContained(ctx, image, width, height);
    }

    async drawToCanvas(canvas, imageUrl, fit = 'contain') {
        if (!canvas || !imageUrl) return false;
        try {
            const image = await this._loadImage(imageUrl);
            const ctx = canvas.getContext('2d');
            if (!ctx) return false;
            this._drawToFit(ctx, image, canvas.width, canvas.height, fit);
            return true;
        } catch (error) {
            console.warn('[RuneStoneAssetService]', error);
            return false;
        }
    }

    /** 占卜翻牌：用高清 PNG */
    drawRuneToCanvas(canvas, runeRef) {
        return this.drawToCanvas(canvas, this.getFrontUrl(runeRef));
    }

    /** 圖鑑/Modal：用輕量 WebP */
    drawRuneLibraryToCanvas(canvas, runeRef) {
        return this.drawToCanvas(canvas, this.getFrontLibraryUrl(runeRef));
    }

    drawBackToCanvas(canvas) {
        return this.drawToCanvas(canvas, this._backUrl, this._backFit);
    }

    async _createCardDataUrl(imageUrl, width, height, fit = 'contain') {
        const image = await this._loadImage(imageUrl);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        this._drawToFit(canvas.getContext('2d'), image, width, height, fit);
        return canvas.toDataURL('image/png');
    }

    /** 占卜翻牌 DataURL：高清 PNG */
    getFrontDataUrl(runeRef, width, height) {
        return this._createCardDataUrl(this.getFrontUrl(runeRef), width, height);
    }

    /**
     * 合成正面 DataURL：底層 cardBg + 上層去背符石，供 Canvas 翻牌特效使用
     */
    async getCompositeFrontDataUrl(runeRef, width, height, isReversed = false) {
        const bgUrl = this._cardBgUrl;
        const stoneUrl = this.getFrontUrl(runeRef);
        const [bgImage, stoneImage] = await Promise.all([
            this._loadImage(bgUrl),
            this._loadImage(stoneUrl)
        ]);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        // 底層：bg cover 填滿
        this._drawCover(ctx, bgImage, width, height);
        // 上層：符石置中 82%，加陰影
        const sw = width * 0.82;
        ctx.save();
        ctx.filter = 'drop-shadow(0 6px 11px rgba(0,0,0,0.72))';
        if (isReversed) {
            ctx.translate(width / 2, height / 2);
            ctx.rotate(Math.PI);
            ctx.drawImage(stoneImage, -sw / 2, -sw / 2, sw, sw);
        } else {
            ctx.drawImage(stoneImage, (width - sw) / 2, (height - sw) / 2, sw, sw);
        }
        ctx.restore();
        return canvas.toDataURL('image/png');
    }

    getBackDataUrl(width, height) {
        return this._createCardDataUrl(this._backUrl, width, height, this._backFit);
    }
}

window.RuneStoneAssetService = RuneStoneAssetService;
