/**
 * 盧恩符石卡片類別
 * 代表單一盧恩符石的數據和行為
 */
class RuneCard {
    constructor(data) {
        this.id = data.id;
        this.symbol = data.symbol;
        this.name = data.name;
        this.chineseName = data.chineseName;
        this.meaning = data.meaning;
        this.keywords = data.keywords;
        this.upright = data.upright;
        this.reversed = data.reversed;
        this.reversible = data.reversible !== false;
        this.isReversed = false;
        this.position = null;
    }

    /**
     * 設定符石方向（正位/逆位）
     */
    setOrientation(isReversed) {
        this.isReversed = this.reversible && Boolean(isReversed);
        return this;
    }

    /**
     * 隨機設定符石方向（正位或50%，逆位50%）
     * 使用 CSPRNG（crypto.getRandomValues）確保真隨機
     */
    randomizeOrientation() {
        if (!this.reversible) {
            this.isReversed = false;
            return this;
        }
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        this.isReversed = (buf[0] & 1) === 0;
        return this;
    }

    /**
     * 設定符石位置（過去/現在/未來等）
     */
    setPosition(position) {
        this.position = position;
        return this;
    }

    /**
     * 獲取當前方向的解釋
     */
    getInterpretation(lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const data = typeof getLocalizedRuneContent === 'function'
            ? getLocalizedRuneContent(this, lang)
            : this;
        return this.isReversed ? data.reversed : data.upright;
    }

    /**
     * 獲取簡短解釋
     */
    getShortInterpretation(lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        return this.getInterpretation(lang)?.short ?? '';
    }

    /**
     * 獲取詳細解釋
     */
    getDetailedInterpretation(lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        return this.getInterpretation(lang)?.detailed ?? '';
    }

    /**
     * 獲取方向文字
     */
    getOrientationText(lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        return typeof t === 'function'
            ? t(this.isReversed ? 'rune.reversed' : 'rune.upright', {}, lang)
            : (this.isReversed ? '逆位' : '正位');
    }

    /**
     * 獲取完整描述
     */
    getFullDescription(lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const displayName = typeof getRuneDisplayName === 'function' ? getRuneDisplayName(this, lang) : this.chineseName;
        return `${displayName} - ${this.getOrientationText(lang)}`;
    }

    /**
     * 轉換為簡單物件（用於存儲）
     */
    toJSON() {
        return {
            id: this.id,
            symbol: this.symbol,
            name: this.name,
            chineseName: this.chineseName,
            meaning: this.meaning,
            keywords: this.keywords,
            isReversed: this.isReversed,
            position: this.position
        };
    }

    /**
     * 從 JSON 創建實例
     * toJSON() 未存 upright/reversed，從 RUNES_DATA 補回
     */
    static fromJSON(json) {
        const fullData = (typeof RUNES_DATA !== 'undefined' && Array.isArray(RUNES_DATA))
            ? RUNES_DATA.find(r => r.name === json.name || r.id === json.id)
            : null;
        const rune = new RuneCard({ ...json, ...(fullData || {}) });
        rune.isReversed = json.isReversed;
        rune.position   = json.position;
        return rune;
    }

    /**
     * 克隆符石
     */
    clone() {
        const cloned = new RuneCard(this);
        cloned.isReversed = this.isReversed;
        cloned.position = this.position;
        return cloned;
    }
}
