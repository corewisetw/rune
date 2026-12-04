/**
 * 占卜類型 / 類別配置的「單一真相」在 runes-data.js
 * （DIVINATION_TYPES、CATEGORIES）。本檔於檔末將其暴露為
 * window.DIVINATION_TYPES / window.CATEGORIES，供 getTypeConfig 等讀取。
 */

/**
 * 占卜會話類別
 * 管理單次占卜的所有數據和狀態
 */
class DivinationSession {
    constructor(type, category = 'love') {
        this.id = Date.now();
        this.type = type; // 'three-runes' or 'single-rune'
        this.category = category; // 'love', 'career', 'wealth', 'life'
        this.language = typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW';
        this.question = '';
        this.selectedRunes = [];
        this.maxRunes = this._getMaxRunes();
        this.positions = this._getPositions();
        this.interpretation = null;
        this.timestamp = new Date().toISOString();
        this.status = 'selecting'; // 'selecting', 'interpreting', 'completed'
    }

    /**
     * 獲取該類型占卜的最大符石數量
     */
    _getMaxRunes() {
        const config = window.DIVINATION_TYPES[this.type];
        return config ? config.runeCount : 1;
    }

    /**
     * 獲取符石位置列表
     */
    _getPositions() {
        const config = window.DIVINATION_TYPES[this.type];
        return config ? config.positions : ['指引'];
    }

    /**
     * 設定問題
     */
    setQuestion(question) {
        this.question = question.trim();
        return this;
    }

    /**
     * 添加選中的符石
     */
    addRune(runeCard) {
        if (this.canAddRune()) {
            const position = this.positions[this.selectedRunes.length];
            runeCard.setPosition(position);
            this.selectedRunes.push(runeCard);
            
            if (this.isComplete()) {
                this.status = 'interpreting';
            }
            
            return true;
        }
        return false;
    }

    /**
     * 移除符石
     */
    removeRune(runeId) {
        const index = this.selectedRunes.findIndex(r => r.id === runeId);
        if (index > -1) {
            this.selectedRunes.splice(index, 1);
            
            // 重新分配位置
            this.selectedRunes.forEach((rune, idx) => {
                rune.setPosition(this.positions[idx]);
            });
            
            this.status = 'selecting';
            return true;
        }
        return false;
    }

    /**
     * 檢查是否可以添加更多符石
     */
    canAddRune() {
        return this.selectedRunes.length < this.maxRunes;
    }

    /**
     * 檢查是否選擇完成
     */
    isComplete() {
        return this.selectedRunes.length === this.maxRunes;
    }

    /**
     * 獲取已選擇的符石數量
     */
    getSelectedCount() {
        return this.selectedRunes.length;
    }

    /**
     * 設定 AI 解讀
     */
    setInterpretation(interpretation) {
        this.interpretation = interpretation;
        this.status = 'completed';
        return this;
    }

    /**
     * 獲取特定位置的符石
     */
    getRuneByPosition(position) {
        return this.selectedRunes.find(r => r.position === position);
    }

    /**
     * 獲取所有關鍵字
     */
    getAllKeywords() {
        return this.selectedRunes.flatMap(r => r.keywords);
    }

    /**
     * 檢查是否包含特定關鍵字
     */
    hasKeyword(keyword) {
        return this.getAllKeywords().includes(keyword);
    }

    /**
     * 獲取占卜類型配置
     */
    getTypeConfig() {
        return window.DIVINATION_TYPES[this.type];
    }

    /**
     * 獲取類別配置
     */
    getCategoryConfig() {
        return window.CATEGORIES[this.category];
    }

    /**
     * 生成提示詞
     * @param {string} [lang] - 瀏覽器語系，例如 'zh-TW'、'en'、'ja'
     *
     * 設計原則：輸出 JSON（共同語言層）
     *   • positions[].key  固定英文語意 key（past/present/future/overall/guidance）
     *   • positions[].text 內容依 lang 決定顯示語言
     *   前端用 i18n.js getLabels() 把 key 轉成任何語言的顯示標籤
     *   → 新增語言只需改 i18n.js，不用動 prompt
     */
    generatePrompt(lang) {
        const selectedLanguage = lang || (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : this.language || 'zh-TW');
        const typeConfig = this.getTypeConfig();
        const posKeys    = typeConfig.positionKeys || ['guidance'];
        const outputLang = (typeof getOutputLanguageInstruction === 'function')
            ? getOutputLanguageInstruction(selectedLanguage)
            : 'Traditional Chinese (繁體中文)';

        // ── 系統角色（英文寫，格式指令更精確）────────────────────────
        let prompt = `You are a warm, insightful rune divination reader. The required output language is ${outputLang}. Write every part of your response in this language only; do not switch languages.\n\n`;

        // ── 占卜資料（依本次語系提供給 AI）────────────────────────────
        const typeLabelKey = { 'three-runes': 'type.three', 'single-rune': 'type.single', 'four-runes': 'type.four' }[this.type];
        const spreadLabel = typeof t === 'function' && typeLabelKey
            ? t(typeLabelKey, {}, selectedLanguage)
            : typeConfig.name;
        const categoryLabel = typeof t === 'function'
            ? t(`question.${this.category}`, {}, selectedLanguage)
            : this.getCategoryConfig().name;
        prompt += `Spread: ${spreadLabel}  |  Category: ${categoryLabel}\n`;
        if (this.question) prompt += `Question: ${this.question}\n`;
        prompt += '\nRunes drawn:\n';
        this.selectedRunes.forEach((rune, i) => {
            prompt += `[${posKeys[i]}] ${rune.getFullDescription(selectedLanguage)}\n`;
            prompt += `  meaning: ${rune.getShortInterpretation(selectedLanguage)}\n\n`;
        });

        // ── JSON schema（key 固定，text 語言由 outputLang 控制）──────
        const schema = JSON.stringify({
            positions: posKeys.map(k => ({
                key:     k,
                rune:    '<rune name>',
                upright: true,
                text:    '<interpretation in target language>'
            })),
            advice: '<actionable advice in target language>'
        }, null, 2);

        prompt += `
Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
${schema}

Rules:
- "key" must be exactly one of: ${posKeys.join(', ')}
- "upright": true if upright position, false if reversed
- Write ALL text fields in ${outputLang}
- Warm, insightful tone — 300–500 words total across all text fields
- Do NOT add any keys outside the schema`;

        return prompt;
    }

    /**
     * 轉換為 JSON（用於存儲）
     */
    toJSON() {
        return {
            id: this.id,
            type: this.type,
            category: this.category,
            question: this.question,
            selectedRunes: this.selectedRunes.map(r => r.toJSON()),
            interpretation: this.interpretation,
            language: this.language || (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW'),
            timestamp: this.timestamp,
            status: this.status
        };
    }

    /**
     * 從 JSON 恢復實例
     */
    static fromJSON(json) {
        const session = new DivinationSession(json.type, json.category);
        session.id = json.id;
        session.question = json.question;
        session.selectedRunes = json.selectedRunes.map(r => RuneCard.fromJSON(r));
        session.interpretation = json.interpretation;
        session.language = typeof normalizeSelectedLanguage === 'function'
            ? normalizeSelectedLanguage(json.language || (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW'))
            : (json.language || 'zh-TW');
        session.timestamp = json.timestamp;
        session.status = json.status;
        return session;
    }

    /**
     * 重置會話
     */
    reset() {
        this.selectedRunes = [];
        this.question = '';
        this.interpretation = null;
        this.status = 'selecting';
        return this;
    }
}

// 暴露到全域
if (typeof window !== 'undefined') {
    window.DivinationSession = DivinationSession;
    window.DIVINATION_TYPES = DIVINATION_TYPES;
    window.CATEGORIES = CATEGORIES;
}

// 暴露到全域
if (typeof window !== 'undefined') {
    window.DivinationSession = DivinationSession;
    window.DIVINATION_TYPES = DIVINATION_TYPES;
    window.CATEGORIES = CATEGORIES;
}
