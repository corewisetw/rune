/**
 * AI 解讀服務
 * 解讀優先順序：
 *   1. 數學通譯 + AI 潤飾（RuneMathEngine → /api/math-interpret）← 最豐富
 *   2. 靜態查表（rune-readings.json）← 備用
 *   3. 內建靜態文字 ← 最後防線
 */
class AIInterpreter {
    constructor(apiUrl = undefined) {
        const configuredUrl = apiUrl === undefined
            ? globalThis.RUNE_CONFIG?.llm?.workerUrl
            : apiUrl;
        const normalizedUrl = this._normalizeApiUrl(configuredUrl);
        this.apiUrl = normalizedUrl || 'http://localhost:3000';
        this.useBackup = !normalizedUrl;
        this.timeout = 30000;
        this._readingsCache = null; // 快取 rune-readings.json
        this.outputGuard = typeof InterpretationGuard !== 'undefined' ? new InterpretationGuard() : null;
    }

    /**
     * 設定 API URL
     */
    setApiUrl(url) {
        const normalizedUrl = this._normalizeApiUrl(url);
        this.apiUrl = normalizedUrl || 'http://localhost:3000';
        this.useBackup = !normalizedUrl;
    }

    _normalizeApiUrl(url) {
        if (typeof url !== 'string' || !url.trim()) return null;
        const normalized = url.trim().replace(/\/+$/, '');
        try {
            const parsed = new URL(normalized);
            return ['http:', 'https:'].includes(parsed.protocol) ? normalized : null;
        } catch {
            return null;
        }
    }

    /**
     * 載入 rune-readings.json（首次才 fetch，之後讀快取）
     */
    async _loadReadings() {
        if (this._readingsCache) return this._readingsCache;
        try {
            // Resolve from the document base so local root and production /rune/ builds both work.
            const res = await fetch('rune-readings.json');
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            this._readingsCache = await res.json();
            return this._readingsCache;
        } catch (e) {
            console.warn('[AIInterpreter] 無法載入 rune-readings.json，改用備用解讀', e.message);
            return null;
        }
    }

    /**
     * 查表解讀（主要路徑）
     * 從 rune-readings.json 取出每顆符石在對應位置的解讀
     */
    async getTableInterpretation(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        if (typeof getLanguageConfig === 'function' && !getLanguageConfig(lang).useTableReadings) return this.getStaticInterpretation(session, lang);
        const readings = await this._loadReadings();
        if (!readings) return null;

        const typeConfig = session.getTypeConfig();
        const posKeys    = typeConfig?.positionKeys || ['guidance'];
        const labels = getLabels(lang);

        // 建立 posKey 對应表（rune index → posKey）
        const runePartsMap = {};
        session.selectedRunes.forEach((rune, i) => {
            const runeKey  = rune.name.toLowerCase();
            const posKey   = posKeys[i] || 'guidance';
            const runeData = readings[runeKey];
            if (!runeData) return;

            const orient      = (rune.isReversed && runeData.reversed) ? 'reversed' : 'upright';
            const text        = runeData[orient]?.[posKey];
            if (!text) return;

            const posLabel = labels[posKey] || posKey;
            const orientLabel = labels[orient];
            runePartsMap[posKey] = `<p><strong>${posLabel}</strong>——${getRuneDisplayName(rune, lang)} · ${orientLabel}：${text}</p>`;
        });

        // 顯示順序：過去 → 當下 → 未來 → 總體建議 → 符文指引
        const displayOrder = posKeys.includes('overall')
            ? ['past', 'present', 'future', 'overall']   // 四石陣
            : posKeys;                                    // 其他不動
        const parts = displayOrder.map(k => runePartsMap[k]).filter(Boolean);

        if (parts.length === 0) return null;

        // 建議與行動（取第一筆符石的 overall 或 guidance 字段）
        const firstRune    = session.selectedRunes[0];
        const firstKey     = firstRune?.name?.toLowerCase();
        const firstData    = firstKey ? readings[firstKey] : null;
        const firstOrient  = (firstRune?.isReversed && firstData?.reversed) ? 'reversed' : 'upright';
        const adviceText   = firstData?.[firstOrient]?.overall || firstData?.[firstOrient]?.guidance;
        if (adviceText) {
            parts.push(`<p><strong>${labels.advice}</strong><br>${adviceText}</p>`);
        }

        return parts.join('\n');
    }

    // ══════════════════════════════════════════════════════════
    // 數學通譯路徑（RuneMathEngine → 結構化草稿 → AI 潤飾）
    // ══════════════════════════════════════════════════════════

    /**
     * session.selectedRunes → math engine spread 格式
     * position mapping: top→overall, left→past, center→present, right→future
     */
    _sessionToSpread(session) {
        const posMap = { top: 'overall', left: 'past', center: 'present', right: 'future' };
        const spread = {};
        for (const rune of session.selectedRunes) {
            const posKey = posMap[rune.position];
            if (posKey) {
                spread[posKey] = {
                    id: rune.id,
                    orientation: rune.isReversed ? 'reversed' : 'upright'
                };
            }
        }
        // 四個位置都要有才算完整
        return (spread.overall && spread.past && spread.present && spread.future) ? spread : null;
    }

    /**
     * 數學通譯草稿（純 client-side，不需 AI）
     * 回傳結構化草稿字串，或 null（engine 未載入）
     */
    _buildMathDraft(session) {
        if (typeof RuneMathEngine === 'undefined') return null;
        const spread = this._sessionToSpread(session);
        if (!spread) return null;
        const spreadId = session.selectedRunes.map(r => `${r.id}-${r.isReversed?'r':'u'}`).join('_');
        try {
            return RuneMathEngine.buildMathDraft(spread, spreadId);
        } catch (e) {
            console.warn('[RuneMathEngine] buildMathDraft 失敗', e);
            return null;
        }
    }

    /**
     * 數學草稿 → 後端 AI 潤飾 → 350-480 字散文
     * 失敗或無後端時回傳 null，讓外層改走查表路徑
     */
    async getMathInterpretation(session, signal, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const draft = this._buildMathDraft(session);
        if (!draft) return null;

        // 無後端：草稿不直接顯示，回傳 null 讓外層走查表
        if (this.useBackup) return null;

        // 有後端：小型 AI 只負責把數學結果寫成散文；內容是否合格由本機機械守門判定。
        if (!this.outputGuard) {
            console.warn('[AIInterpreter] InterpretationGuard 未載入，使用純演算法 fallback');
            return this._algorithmicFallback(session, lang);
        }

        const requestPolish = async (sourceDraft) => {
            const controller = new AbortController();
            const abortFromCaller = () => controller.abort();
            if (signal?.aborted) abortFromCaller();
            else signal?.addEventListener('abort', abortFromCaller, { once: true });
            const tid = setTimeout(() => controller.abort(), this.timeout);
            try {
                const res = await fetch(`${this.apiUrl}/api/math-interpret`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ draft: sourceDraft }),
                    signal: controller.signal
                });
                if (!res.ok) {
                    const errorBody = await res.json().catch(() => ({}));
                    const requestId = errorBody.requestId ? ` (requestId: ${errorBody.requestId})` : '';
                    const error = new Error(`${errorBody.error || `HTTP ${res.status}`}${requestId}`);
                    error.code = errorBody.code;
                    throw error;
                }
                const data = await res.json();
                if (!data.success || !data.interpretation) throw new Error(data.error || 'AI 未回傳解讀');
                return data.interpretation;
            } finally {
                clearTimeout(tid);
                signal?.removeEventListener('abort', abortFromCaller);
            }
        };

        try {
            let raw = await requestPolish(draft);
            let checked = this.outputGuard.evaluate(raw, session);
            if (!checked.requiresRetry) return checked.html;

            // 僅針對機械檢出的違規重試一次，不要求 AI 自行判斷品質。
            const violations = checked.issues.map(issue => `- ${issue.code}: ${issue.detail}`).join('\n');
            const retryDraft = `${draft}\n\n【本次輸出未通過機械檢查，請重新撰寫】\n${violations}\n只輸出三段繁體中文純散文，350～450 字、6～18 句；保留四顆符石各自至少一個關鍵詞，不得出現系統詞、旁白或條列。`;
            raw = await requestPolish(retryDraft);
            checked = this.outputGuard.evaluate(raw, session);
            if (!checked.requiresRetry) return checked.html;

            console.warn('[AIInterpreter] 二次潤飾仍未通過機械檢查，退回純演算法解讀', checked.issues);
        } catch (e) {
            if (e.code === 'FEATURE_DISABLED') return null;
            if (e.name !== 'AbortError') {
                console.warn('[AIInterpreter] math-interpret 失敗，退回純演算法解讀', e.message);
            }
        }
        return this._algorithmicFallback(session, lang);
    }

    /** 純 client-side fallback：不呼叫 AI，僅由抽到的符石與其關鍵詞組合成三段散文。 */
    _algorithmicFallback(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const languageConfig = typeof getLanguageConfig === 'function' ? getLanguageConfig(lang) : null;
        if (languageConfig && !languageConfig.supportsInterpretationGuard) return this.getStaticInterpretation(session, lang);
        return this.outputGuard
            ? this.outputGuard.fallback(session)
            : this.getStaticInterpretation(session, lang);
    }

    /**
     * 把結構化草稿轉成可讀 HTML（API 不可用時的 fallback 顯示）
     */
    _mathDraftToHtml(draft) {
        if (!draft) return '';
        // 草稿分成「結構分析」與「牌面素材」兩個主要區塊，轉為 HTML
        const lines = draft.split('\n').filter(l => l.trim());
        const parts = [];
        let section = null; // [fix] 初始 null 而非 ''，避免開頭空標題被 push
        for (const line of lines) {
            if (line.startsWith('【')) {
                // 章節標題（只有上一個 section 不為 null 時才 push）
                if (section !== null) parts.push(`<p><strong>${section}</strong></p>`);
                section = line.replace(/[【】]/g, '').trim();
            } else if (line.startsWith('- ')) {
                parts.push(`<p>${line.substring(2)}</p>`);
            }
        }
        return parts.join('\n');
    }

    // ══════════════════════════════════════════════════════════
    // 主入口
    // ══════════════════════════════════════════════════════════

    /**
     * 獲取解讀
     *
     * 無 API：直接走查表（rune-readings.json）
     * 有 API：數學引擎+AI 潤飾 → 失敗 → 查表（rune-readings.json）
     * 查表也失敗：最後備用（符文卡內建資料）
     */
    async interpret(session, { signal, language } = {}) {
        const requestedLanguage = language || (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : session.language || 'zh-TW');
        const lang = typeof normalizeSelectedLanguage === 'function'
            ? normalizeSelectedLanguage(requestedLanguage)
            : requestedLanguage;
        session.language = lang;
        const languageConfig = typeof getLanguageConfig === 'function' ? getLanguageConfig(lang) : null;
        const supportsMathPolish = languageConfig ? languageConfig.supportsMathPolish : lang === 'zh-TW';

        // 無後端：跳過數學引擎草稿，直接查表
        if (this.useBackup) {
            const tableResult = await this.getTableInterpretation(session, lang);
            if (signal?.aborted) return '';
            if (tableResult) return tableResult;
            return await this.getBackupInterpretation(session, lang);
        }

        // 有後端：1.數學引擎+AI  2.一般 AI  3.失敗則走查表
        try {
            // Math polish is opt-in per locale; other languages use the language-aware AI endpoint.
            if (session.type === 'four-runes' && supportsMathPolish && typeof RuneMathEngine !== 'undefined') {
                const mathResult = await this.getMathInterpretation(session, signal, lang);
                if (mathResult) return mathResult;
            }
            const aiResult = await this.getAIInterpretation(session, lang, signal);
            if (aiResult) return aiResult;
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.warn('[AIInterpreter] API 失敗，改走 rune-readings.json 查表', error.message);
            }
        }

        if (signal?.aborted) return '';
        // API 完全失敗 → 查表（與無後端路徑相同結果）
        const tableResult = await this.getTableInterpretation(session, lang);
        if (tableResult) return tableResult;
        return await this.getBackupInterpretation(session, lang);
    }

    /**
     * 將 AI 回傳的 JSON 渲染成 HTML
     * 標籤由 i18n.js getLabels() 提供，與 AI 輸出內容完全分離
     */
    _escapeHtml(value) {
        return String(value).replace(/[&<>\"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;',
        }[char]));
    }

    renderJSON(json, lang) {
        const labels = (typeof getLabels === 'function')
            ? getLabels(lang)
            : { past:'Past', present:'Present', future:'Future', overall:'Overall',
                guidance:'Guidance', advice:'Advice', upright:'Upright', reversed:'Reversed' };
        const allowedKeys = new Set(['past', 'present', 'future', 'overall', 'guidance']);
        if (!json || !Array.isArray(json.positions) || json.positions.length < 1 || json.positions.length > 4) return null;
        if (json.positions.some(p => !p || !allowedKeys.has(p.key) || typeof p.rune !== 'string'
            || typeof p.text !== 'string' || typeof p.upright !== 'boolean')) return null;
        if (json.advice !== undefined && typeof json.advice !== 'string') return null;

        const parts = json.positions.map(p => {
            const label  = labels[p.key] || p.key;
            const orient = p.upright ? labels.upright : labels.reversed;
            return `<p><strong>${label}</strong>——${this._escapeHtml(p.rune)} · ${orient}：${this._escapeHtml(p.text)}</p>`;
        });
        if (json.advice) {
            parts.push(`<p><strong>${labels.advice}</strong><br>${this._escapeHtml(json.advice)}</p>`);
        }
        return parts.join('\n');
    }

    /**
     * 調用 AI API 獲取解讀，解析 JSON 後用 i18n 渲染
     */
    async getAIInterpretation(session, lang, signal) {
        const prompt = session.generatePrompt(lang);
        
        const controller = new AbortController();
        const abortFromCaller = () => controller.abort();
        if (signal?.aborted) abortFromCaller();
        else signal?.addEventListener('abort', abortFromCaller, { once: true });
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        
        try {
            const response = await fetch(`${this.apiUrl}/api/interpret`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt, language: lang }),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                const errorBody = await response.json().catch(() => ({}));
                const requestId = errorBody.requestId || response.headers.get('X-Request-ID');
                throw new Error(`HTTP error! status: ${response.status}${requestId ? ` (requestId: ${requestId})` : ''}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                // AI 回傳 JSON 字串 → 解析 → i18n 渲染
                try {
                    const raw     = data.interpretation.trim();
                    const jsonStr = raw.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
                    const parsed  = JSON.parse(jsonStr);
                    return this.renderJSON(parsed, lang);
                } catch (parseErr) {
                    // Never inject an untrusted raw model response as HTML; let interpret() use its local fallback.
                    console.warn('[AIInterpreter] AI JSON 無效，改用本地備用牌義', parseErr.message);
                    return null;
                }
            } else {
                throw new Error(data.error || '解讀失敗');
            }
            
        } catch (error) {
            clearTimeout(timeoutId);
            signal?.removeEventListener('abort', abortFromCaller);
            throw error;
        } finally {
            signal?.removeEventListener('abort', abortFromCaller);
        }
    }

    /**
     * 生成備用解讀（不需要 AI API，含模擬延遲）
     */
    /**
     * 生成備用解讀（AI 完全失敗時的結果頁備案）
     * 與 getStaticInterpretation 相同：只有符文固有含義，不含總體建議 / 建議與行動
     * 「內部用 AI model 或數學草稿」是準您的內層實現細節，不應和 rate limit 連在一起
     */
    async getBackupInterpretation(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        await this._delay(1500);
        return this.getStaticInterpretation(session, lang);
    }

    /**
     * 同步生成符文固有含義（不呼叫 AI、無延遲）
     *
     * 規則：
     *   「進行中」的展開含義（過去/當下/未來/符文指引）= 符文固有資料 → 顯示
     *   「總體建議」（overall）和「建議與行動」  = 需 AI 綜合解讀  → 不顯示
     *
     * 用於：rate limit 時存入歷史 / AI 失敗时的備案內容
     */
    getStaticInterpretation(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const typeConfig = session.getTypeConfig();
        const categoryInfo = session.getCategoryConfig();
        let parts = [];
        if (typeConfig.runeCount === 4) {
            // 只取 past/present/future，跳過 overall（總體建議需 AI 綜合）
            const [, past, present, future] = session.selectedRunes;
            const labels = getLabels(lang);
            parts = [
                `<strong>${labels.past}</strong>——${past.getFullDescription(lang)}：${past.getDetailedInterpretation(lang)}`,
                `<strong>${labels.present}</strong>——${present.getFullDescription(lang)}：${present.getDetailedInterpretation(lang)}`,
                `<strong>${labels.future}</strong>——${future.getFullDescription(lang)}：${future.getDetailedInterpretation(lang)}`,
            ];
        } else if (typeConfig.runeCount === 3) {
            parts = this._generateThreeRunesInterpretation(session, lang);
        } else {
            parts = this._generateSingleRuneInterpretation(session, categoryInfo, lang);
        }
        return parts.map(p => `<p>${p}</p>`).join('\n');
    }

    /**
     * 生成三石陣解讀
     */
    _generateThreeRunesInterpretation(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const [past, present, future] = session.selectedRunes;
        const labels = getLabels(lang);
        return [
            `<strong>${labels.past}</strong>——${past.getFullDescription(lang)}：${past.getDetailedInterpretation(lang)}`,
            `<strong>${labels.present}</strong>——${present.getFullDescription(lang)}：${present.getDetailedInterpretation(lang)}`,
            `<strong>${labels.future}</strong>——${future.getFullDescription(lang)}：${future.getDetailedInterpretation(lang)}`,
        ];
    }

    /**
     * 生成四石陣解讀
     */
    _generateFourRunesInterpretation(session, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const [overall, past, present, future] = session.selectedRunes;
        const labels = getLabels(lang);
        return [
            `<strong>${labels.overall}</strong>——${overall.getFullDescription(lang)}：${overall.getDetailedInterpretation(lang)}`,
            `<strong>${labels.past}</strong>——${past.getFullDescription(lang)}：${past.getDetailedInterpretation(lang)}`,
            `<strong>${labels.present}</strong>——${present.getFullDescription(lang)}：${present.getDetailedInterpretation(lang)}`,
            `<strong>${labels.future}</strong>——${future.getFullDescription(lang)}：${future.getDetailedInterpretation(lang)}`,
        ];
    }

    /**
     * 生成單石解讀
     */
    _generateSingleRuneInterpretation(session, categoryInfo, lang = (typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW')) {
        const rune = session.selectedRunes[0];
        const categoryLabel = typeof t === 'function' ? t(`question.${session.category}`, {}, lang) : categoryInfo?.name;
        const context = categoryLabel ? `${categoryLabel}：` : '';
        const guidance = getLabels(lang).guidance;
        return [
            `${context}${rune.getFullDescription(lang)}・${guidance}：${rune.getDetailedInterpretation(lang)}`
        ];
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
