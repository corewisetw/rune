/**
 * AI 解讀服務
 * 負責調用 AI API 或生成備用解讀
 */
class AIInterpreter {
    constructor(apiUrl = null) {
        this.apiUrl = apiUrl || 'http://localhost:3000';
        this.useBackup = !apiUrl;
        this.timeout = 30000; // 30秒超時
    }

    /**
     * 設置 API URL
     */
    setApiUrl(url) {
        this.apiUrl = url;
        this.useBackup = !url;
    }

    /**
     * 獲取解讀
     */
    async interpret(session) {
        try {
            if (this.useBackup) {
                return await this.getBackupInterpretation(session);
            }
            
            return await this.getAIInterpretation(session);
            
        } catch (error) {
            console.error('AI 解讀失敗:', error);
            // 降級到備用解讀
            return await this.getBackupInterpretation(session);
        }
    }

    /**
     * 調用 AI API 獲取解讀
     */
    async getAIInterpretation(session) {
        const prompt = session.generatePrompt();
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        
        try {
            const response = await fetch(`${this.apiUrl}/api/interpret`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt }),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                return data.interpretation;
            } else {
                throw new Error(data.error || '解讀失敗');
            }
            
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    /**
     * 生成備用解讀（不需要 AI API）
     */
    async getBackupInterpretation(session) {
        // 模擬網路延遲
        await this._delay(1500);
        
        const typeConfig = session.getTypeConfig();
        const categoryInfo = session.getCategoryConfig();
        
        let interpretation = `<h4>🔮 整體解讀</h4>\n<p>`;
        
        if (typeConfig.runeCount === 4) {
            interpretation += this._generateFourRunesInterpretation(session, categoryInfo);
        } else if (typeConfig.runeCount === 3) {
            interpretation += this._generateThreeRunesInterpretation(session, categoryInfo);
        } else {
            interpretation += this._generateSingleRuneInterpretation(session, categoryInfo);
        }
        
        interpretation += `</p>\n<h4>💡 建議與行動</h4>\n<p>`;
        interpretation += this._generateAdvice(session);
        interpretation += `</p>`;
        
        return interpretation;
    }

    /**
     * 生成三石陣解讀
     */
    _generateThreeRunesInterpretation(session, categoryInfo) {
        const past = session.selectedRunes[0];
        const present = session.selectedRunes[1];
        const future = session.selectedRunes[2];
        
        let text = `在${categoryInfo.name}方面，`;
        text += `${past.getFullDescription()}揭示了過去的影響：${past.getDetailedInterpretation()}`;
        text += `</p><p>`;
        text += `目前的狀況由${present.getFullDescription()}所代表：${present.getDetailedInterpretation()}`;
        text += `</p><p>`;
        text += `展望未來，${future.getFullDescription()}指引著方向：${future.getDetailedInterpretation()}`;
        
        return text;
    }

    /**
     * 生成四石陣解讀
     */
    _generateFourRunesInterpretation(session, categoryInfo) {
        const [overall, past, present, future] = session.selectedRunes;
        let text = `在${categoryInfo.name}方面，這組四石陣為你揭示：`;
        text += `</p><p><strong>總體建議</strong>——${overall.getFullDescription()}：${overall.getDetailedInterpretation()}`;
        text += `</p><p><strong>過去影響</strong>——${past.getFullDescription()}：${past.getDetailedInterpretation()}`;
        text += `</p><p><strong>當下狀況</strong>——${present.getFullDescription()}：${present.getDetailedInterpretation()}`;
        text += `</p><p><strong>未來趋勢</strong>——${future.getFullDescription()}：${future.getDetailedInterpretation()}`;
        return text;
    }

    /**
     * 生成單石解讀
     */
    _generateSingleRuneInterpretation(session, categoryInfo) {
        const rune = session.selectedRunes[0];
        
        let text = `針對你在${categoryInfo.name}方面的疑問，`;
        text += `${rune.getFullDescription()}給予了明確的指引：${rune.getDetailedInterpretation()}`;
        
        return text;
    }

    /**
     * 生成建議
     */
    _generateAdvice(session) {
        const keywords = session.getAllKeywords();
        
        let advice = '';
        
        if (session.hasKeyword('財富') || session.hasKeyword('成功')) {
            advice = `這是一個充滿機會的時刻。保持積極主動，勇於追求你的目標。`;
        } else if (session.hasKeyword('耐心') || session.hasKeyword('等待')) {
            advice = `現在需要耐心和等待。不要急於求成，讓事情自然發展。`;
        } else if (session.hasKeyword('勇氣') || session.hasKeyword('力量')) {
            advice = `展現你的勇氣和力量。現在是採取行動的時候，相信自己的能力。`;
        } else if (session.hasKeyword('直覺') || session.hasKeyword('智慧')) {
            advice = `傾聽你內在的智慧和直覺。答案已經在你心中，只需要靜心聆聽。`;
        } else if (session.hasKeyword('改變') || session.hasKeyword('轉變')) {
            advice = `改變即將到來，擁抱它而非抗拒。每個結束都是新的開始。`;
        } else {
            advice = `保持開放的心態，傾聽內在的智慧。答案會在適當的時候顯現。`;
        }
        
        advice += `記住，盧恩符石的指引是幫助你看清當下的能量和可能性，最終的選擇權仍在你手中。`;
        
        return advice;
    }

    /**
     * 延遲函數
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 測試 API 連接
     */
    async testConnection() {
        try {
            const response = await fetch(`${this.apiUrl}/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                return {
                    success: true,
                    data: data
                };
            }
            
            return {
                success: false,
                error: `HTTP ${response.status}`
            };
            
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}
