/**
 * 占卜類型配置
 */
// 占卜類型配置
if (!window.DIVINATION_TYPES) {
    window.DIVINATION_TYPES = {
        'single-rune': {
            name: '單石占卜',
            runeCount: 1,
            positions: ['指引']
        },
        'three-runes': {
            name: '三石陣占卜',
            runeCount: 3,
            positions: ['過去', '現在', '未來']
        },
        'four-runes': {
            name: '四石陣占卜',
            runeCount: 4,
            positions: ['總體建議', '過去影響', '當下狀況', '未來趋勢']
        }
    };
}

// 問題類別配置
if (!window.CATEGORIES) {
    window.CATEGORIES = {
        'love': { name: '感情', icon: '❤️' },
        'career': { name: '事業', icon: '💼' },
        'wealth': { name: '財富', icon: '💰' },
        'life': { name: '人生', icon: '🌟' },
        'general': { name: '綜合', icon: '🔮' }
    };
}

// 直接使用 window 引用，避免 const 重複聲明問題

/**
 * 占卜會話類別
 * 管理單次占卜的所有數據和狀態
 */
class DivinationSession {
    constructor(type, category = 'love') {
        this.id = Date.now();
        this.type = type; // 'three-runes' or 'single-rune'
        this.category = category; // 'love', 'career', 'wealth', 'life'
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
     * 設置問題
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
     * 設置 AI 解讀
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
     * 生成提示詞（用於 AI 解讀）
     */
    generatePrompt() {
        const typeConfig = this.getTypeConfig();
        const categoryInfo = this.getCategoryConfig();
        
        let prompt = `你是一位專業的盧恩符石占卜師。\n\n`;
        prompt += `占卜類型：${typeConfig.name}\n`;
        prompt += `問題類別：${categoryInfo.name}\n`;
        
        if (this.question) {
            prompt += `問題：${this.question}\n`;
        }
        
        prompt += `\n抽到的符石：\n`;
        
        this.selectedRunes.forEach((rune) => {
            prompt += `${rune.position}：${rune.getFullDescription()}\n`;
            prompt += `含義：${rune.getShortInterpretation()}\n\n`;
        });
        
        prompt += `請根據以上資訊，提供一個整體的、有洞察力的解讀。解讀應該：\n`;
        prompt += `1. 連貫地解釋各個符石之間的關係\n`;
        prompt += `2. 針對問題類別提供具體建議\n`;
        prompt += `3. 語氣溫暖、鼓勵，同時保持專業\n`;
        prompt += `4. 長度約300-500字\n`;
        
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
