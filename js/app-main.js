/**
 * 真隨機工具函數（CSPRNG）
 */
function secureShuffle(array) {
    const arr = [...array];
    // [perf] 預分配單一 buffer，避免迭代內每次 new Uint32Array(1) 分配 25 次
    const buf = new Uint32Array(1);
    for (let i = arr.length - 1; i > 0; i--) {
        crypto.getRandomValues(buf);
        const j = buf[0] % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function secureRandomBool() {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] & 1) === 0;
}


/**
 * 應用主入口
 * 初始化所有管理器和服務
 */

class RuneDivinationApp {
    constructor() {
        // 當前會話與 AI 解讀偏好（受全域 app-config 開關限制）
        this.currentSession = null;
        this._aiInterpretationPreferenceKey = 'rune_ai_interpretation_enabled';
        this.aiInterpretationAvailable = globalThis.RUNE_CONFIG?.features?.aiInterpretationEnabled === true;
        const savedAIPreference = this._loadAIInterpretationPreference();
        this.aiInterpretationEnabled = this.aiInterpretationAvailable
            && (savedAIPreference === null ? false : savedAIPreference);
        this._aiInterpretationRunId = 0;
        this._aiInterpretationAbortController = null;

        // 符石素材服務統一管理圖片集、路徑與 Canvas 繪製
        this.stoneAssets = new RuneStoneAssetService();
        this.stoneAssets.applyCssVariables();
        window.runeStoneAssets = this.stoneAssets;
        
        // 管理器（單例）
        this.ui = UIManager.getInstance();
        this.modal = ModalManager.getInstance();
        this.theme = ThemeManager.getInstance();
        this.cache = new CacheService();
        
        // 服務（[perf] AIInterpreter / RateLimiter 惰載入，啟用 AI 解讀時才初始化）
        this.interpreter  = null;
        this.rateLimiter  = null;
        this.kofiUrl      = 'https://ko-fi.com/corewise';
        
        // 符石庫
        this.runesLibrary = this._initializeRunesLibrary();

        // 盧恩符石卡 Canvas 渲染器（素材包 preset 主題色）
        this.runeRenderer = (typeof RuneCardRenderer !== 'undefined')
            ? new RuneCardRenderer({ bgColor: '#142537', borderColor: '#e2be68', symbolColor: '#ebd080', glowOpacity: 0.55 })
            : null;
        window.runeRenderer = this.runeRenderer;

        // 占卜結果牌面在洗牌期間預載，避免結果頁打開後才等圖片。
        this._preloadedRuneFronts = new Map();
        this._preloadCardBack();

        // 抽屬（圖鑑 / 紀錄 共用 Drawer）
        this.currentRuneIndex = 0;
        this.libraryDrawer = new Drawer({
            modalId: 'runeLibraryModal',
            listId: 'runeLibraryGrid',
            detailId: 'runeLibraryDetail',
            subtitleId: 'runeLibrarySubtitle',
            listHint: t('library.subtitle'),
            modal: this.modal,
            pager: { prevId: 'runePrev', nextId: 'runeNext', onNavigate: (d) => this.navigateRune(d) }
        });
        this.historyDrawer = new Drawer({
            modalId: 'historyModal',
            listId: 'historyList',
            detailId: 'historyDetail',
            subtitleId: 'historySubtitle',
            pager: { prevId: 'historyPrev', nextId: 'historyNext', onNavigate: (d) => this.navigateHistory(d) },
            listHint: t('history.subtitle', { count: this.cache.MAX_CACHE_SIZE }),
            modal: this.modal
        });

        // 防重入旗標與翻牌計時器 ID 集合
        this._isShuffling = false;
        this._isInterpreting = false;
        this._flipTimerIds = [];

        // 初始化
        this.init();
    }

    /**
     * 初始化應用
     */
    init() {
        this._bindEvents();

        // 背景 + 點擊特效：依 preset 用素材包 CanvasEffectsManager
        // （浮動符文背景 + 符文升起點擊），取代並行的粒子特效
        if (typeof CanvasEffectsManager !== 'undefined') {
            this.canvasFx = new CanvasEffectsManager({ clickSpeedScale: 0.7, clickSizeScale: 0.8, clickOpacity: 0.40 });
            this.canvasFx.setBackground('aurora');
            // v3: 移除全局點擊特效
            if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
                window.canvasFx = this.canvasFx;
            }
        }

        // 卡片 hover 金色光環（preset: aura）
        // 卡片 hover 貧邊流光繰邊：0.7x 速、濃淡50%
        if (typeof CardHoverAuraCanvas !== 'undefined') {
            this.hoverFx = new CardHoverAuraCanvas({ sizeScale: 0.9, opacity: 0.5, speedScale: 0.7, inset: -2 });
            this.hoverFx.attach('.rune-card-slot, .rune-library__item');
        }

        // 並行的粒子特效（effectsManager）已由素材包 CanvasEffectsManager 取代，不再啟用
        
        // 重整頁面時恢復上次結果（手誤重整不回首頁）
        this._restoreLastResult();

        // 從 Worker 動態取得 AI 開關狀態（不阻塞頁面載入）
        void this._fetchWorkerConfig();
    }

    /**
     * 從 Cloudflare Worker GET /api/config 取得管理者設定的 AI 開關狀態。
     * 非同步背景執行；失敗時安靜降級（AI 保持關閉）。
     */
    async _fetchWorkerConfig() {
        const workerUrl = globalThis.RUNE_CONFIG?.llm?.workerUrl;
        if (!workerUrl) return;
        try {
            const res = await fetch(`${workerUrl}/api/config`, {
                signal: AbortSignal.timeout(5000),
            });
            if (!res.ok) return;
            const data = await res.json();
            const adminEnabled = data.aiEnabled === true;
            this.aiInterpretationAvailable = adminEnabled;
            // 保留使用者儲存的偏好；新客人預設 false（需主動開啟）
            const saved = this._loadAIInterpretationPreference();
            this.aiInterpretationEnabled = adminEnabled && (saved === null ? false : saved);
            // 更新 interpreter API 目標
            if (this.interpreter) this.interpreter.setApiUrl(workerUrl);
            this._syncAIInterpretationToggle();
        } catch {
            // 網路失敗 / timeout → AI 保持關閉，不影響占卜主流程
        }
    }

    /** 讀取使用者偏好；未設定時交由 app-config.js 決定初始狀態。 */
    _loadAIInterpretationPreference() {
        try {
            const saved = localStorage.getItem(this._aiInterpretationPreferenceKey);
            return saved === null ? null : saved === 'true';
        } catch {
            return false;
        }
    }

    _syncAIInterpretationToggle() {
        const toggle = document.getElementById('aiInterpretationToggle');
        const control = toggle?.closest('.ai-interpretation-toggle');
        const status = document.getElementById('aiInterpretationStatus');
        const title = document.getElementById('interpretationTitle');
        if (control) control.hidden = !this.aiInterpretationAvailable;
        if (toggle) {
            toggle.checked = this.aiInterpretationEnabled;
            toggle.disabled = !this.aiInterpretationAvailable;
        }
        if (status) status.textContent = t(this.aiInterpretationEnabled ? 'ai.enabled' : 'ai.disabled');
        if (title) title.textContent = t(this.aiInterpretationEnabled ? 'ai.title' : 'ai.runeMeaning');
    }

    _showStaticRuneMeanings(session = this.currentSession) {
        this.ui.hideLoading();
        const content = document.getElementById('interpretationContent');
        if (!content) return;

        const fragment = document.createDocumentFragment();
        const runes = [...(session?.selectedRunes || [])];
        if (session?.type === 'four-runes') {
            const positionOrder = ['left', 'center', 'right', 'top'];
            const positionRank = rune => {
                const rank = positionOrder.indexOf(rune.position);
                return rank < 0 ? positionOrder.length : rank;
            };
            runes.sort((a, b) => positionRank(a) - positionRank(b));
        }

        const language = session?.language || getSelectedLanguage();
        const positionKeys = session?.type === 'four-runes'
            ? ['past', 'present', 'future', 'overall']
            : session?.type === 'three-runes' ? ['past', 'present', 'future'] : ['guidance'];
        runes.forEach((rune, index) => {
            const paragraph = document.createElement('p');
            const heading = document.createElement('strong');
            const position = getPositionLabel(rune.position, language)
                || getLabels(language)[positionKeys[index]]
                || `${t('rune.item', {}, language)} ${index + 1}`;
            const description = rune.getFullDescription?.(language) || getRuneDisplayName(rune, language) || `${t('rune.item', {}, language)} ${index + 1}`;
            const meaning = rune.getDetailedInterpretation?.(language)
                || rune.getShortInterpretation?.(language)
                || '';

            heading.textContent = `${position}——${description}`;
            paragraph.append(heading, document.createTextNode(`：${meaning}`));
            fragment.appendChild(paragraph);
        });
        content.replaceChildren(fragment);
    }

    setAIInterpretationEnabled(enabled) {
        const requested = Boolean(enabled);
        this.aiInterpretationEnabled = this.aiInterpretationAvailable && requested;
        this._syncAIInterpretationToggle();
        try {
            localStorage.setItem(this._aiInterpretationPreferenceKey, String(this.aiInterpretationEnabled));
        } catch {}

        if (!this.aiInterpretationEnabled) {
            this._aiInterpretationRunId += 1;
            this._aiInterpretationAbortController?.abort();
            this._aiInterpretationAbortController = null;
            this._isInterpreting = false;
            this._showStaticRuneMeanings();
            return;
        }

        if (!this.currentSession) return;
        if (this.currentSession.interpretation && !this.currentSession.isStaticInterp) {
            this.ui.hideLoading();
            this.ui.showInterpretation(this.currentSession.interpretation);
            return;
        }
        void this._runAIInterpretation(this.currentSession);
    }

    /**
     * 重整頁面後恢復上次占卜結果（存於 sessionStorage）
     */
    _restoreLastResult() {
        try {
            const raw = sessionStorage.getItem('rune_last_result');
            if (!raw) return;
            const json = JSON.parse(raw);
            this.currentSession = DivinationSession.fromJSON(json);
            this.currentSession.isStaticInterp = Boolean(json.isStaticInterp);
            this.ui.showResultPage(this.currentSession);
            this.bindResultRuneClicks();
            this._syncAIInterpretationToggle();
            const content = document.getElementById('interpretationContent');

            if (!this.aiInterpretationEnabled) {
                this._showStaticRuneMeanings(this.currentSession);
            } else if (content && this.currentSession.interpretation) {
                if (json.isStaticInterp) {
                    // 恢復 rate-limited 結果：檢查 quota 是否仍超限
                    const quotaKey  = window.RUNE_CONFIG?.usageLimits?.storageKey || 'rune_quota';
                    const limit     = window.RUNE_CONFIG?.usageLimits?.dailyFreeInterpretations || 3;
                    const quotaRaw  = localStorage.getItem(quotaKey);
                    const quota     = quotaRaw ? JSON.parse(quotaRaw) : null;
                    const today     = new Date().toLocaleDateString('sv-SE');
                    const exceeded  = quota?.date === today && quota?.count >= limit;

                    if (exceeded) {
                        // 額度仍超限：重建 inline lock（直接計算倒數，不需要 AI 服務）
                        const getCountdown = () => {
                            const now = new Date();
                            const tom = new Date(now);
                            tom.setDate(tom.getDate() + 1);
                            tom.setHours(0, 0, 0, 0);
                            const s = Math.max(0, Math.ceil((tom - now) / 1000));
                            return formatCountdown(s);
                        };
                        this.ui.showInlineRateLimit(
                            this.currentSession.interpretation,
                            this.kofiUrl,
                            getCountdown
                        );
                    } else {
                        // 額度已重置（隔天），只顯示靜態解讀
                        content.innerHTML = this.currentSession.interpretation;
                    }
                } else {
                    content.innerHTML = this.currentSession.interpretation;
                }
            }

            this.ui.hideLoading();
            // 恢復後直接渲染符石正面（使用者已看過翻牌，不重跑）
            this._renderResultCanvasesDirectly();
        } catch (e) {
            console.warn('恢復上次結果失敗:', e);
            sessionStorage.removeItem('rune_last_result');
        }
    }

    /**
     * 初始化符石庫
     */
    _initializeRunesLibrary() {
        return RUNES_DATA.map(data => new RuneCard(data));
    }

    /**
     * [perf] 動態載入 script（重複呼叫安全）
     */
    _loadScript(src) {
        if (document.querySelector(`script[src="${src}"]`)) return Promise.resolve();
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src; s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    /**
     * [perf] 惰載入 AI 服務：使用者首次開啟 AI 解讀時才載入
     */
    async _ensureAIServices() {
        if (this.interpreter && this.rateLimiter) return;
        if (typeof RateLimiter === 'undefined') {
            await this._loadScript('js/services/RateLimiter.js');
        }
        if (typeof InterpretationGuard === 'undefined') {
            await this._loadScript('js/services/InterpretationGuard.js');
        }
        if (typeof AIInterpreter === 'undefined') {
            await this._loadScript('js/services/AIInterpreter.js');
        }
        if (!this.rateLimiter) this.rateLimiter = new RateLimiter();
        if (!this.interpreter) this.interpreter = new AIInterpreter();
    }

    /**
     * [perf] 卡背圖片預載：在 app init 時就開始拉取，避免第一次洗牌時淡白閃變
     */
    _preloadCardBack() {
        // 洗牌 Canvas 用 URL（同步）
        this._cardBackUrl = this.stoneAssets.getBackUrl();
        // 翻牌 Canvas 用已解碼的 DataURL 圖片，結果頁開啟前即可直接繪製。
        this._preloadedCardBack = this.stoneAssets.getBackDataUrl(400, 596)
            .then(src => this._decodeImage(src))
            .catch(() => this._cardBackUrl);
    }

    _decodeImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('占卜牌面圖片解碼失敗'));
            image.src = src;
            if (image.complete) {
                if (image.naturalWidth > 0) resolve(image);
                else reject(new Error('占卜牌面圖片解碼失敗'));
            }
        });
    }

    _preloadRuneFront(runeRef, isReversed = false, width = null, height = null) {
        if (!this.stoneAssets) return Promise.resolve(null);
        const runeId = typeof runeRef === 'object'
            ? String(runeRef.name || runeRef.id || '').toLowerCase()
            : String(runeRef || '').toLowerCase();
        const reversed = typeof runeRef === 'object' ? Boolean(runeRef.isReversed) : Boolean(isReversed);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const imageWidth = width || 400 * dpr;
        const imageHeight = height || 596 * dpr;
        const key = `${runeId}:${reversed ? 1 : 0}:${imageWidth}x${imageHeight}`;
        if (!this._preloadedRuneFronts.has(key)) {
            const imagePromise = this.stoneAssets
                .getCompositeFrontDataUrl(runeId, imageWidth, imageHeight, reversed)
                .then(src => this._decodeImage(src));
            this._preloadedRuneFronts.set(key, imagePromise);
        }
        return this._preloadedRuneFronts.get(key);
    }

    /**
     * 綁定所有事件
     */
    _bindEvents() {
        // 開始按鈕 - 直接進入洗牌動畫
        document.getElementById('startBtn')?.addEventListener('click', () => {
            this.startDivination();
        });

        // 類型選擇
        document.querySelectorAll('[data-type]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.handleTypeSelection(type);
            });
        });

        // 類別標籤
        document.querySelectorAll('[data-category]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleCategorySelection(e);
            });
        });

        // 提交問題
        document.getElementById('submitQuestion')?.addEventListener('click', () => {
            this.handleQuestionSubmit();
        });

        // 跳過問題選項
        document.getElementById('skipQuestion')?.addEventListener('change', (e) => {
            const textarea = document.getElementById('questionInput');
            if (!textarea) return;
            textarea.disabled = e.target.checked;
            if (e.target.checked) textarea.value = '';
        });

        // 返回按鈕
        document.getElementById('backBtn')?.addEventListener('click', () => {
            this.handleBack();
        });

        // 再次占卜
        document.getElementById('newDivinationBtn')?.addEventListener('click', () => {
            this.reset();
        });

        document.getElementById('aiInterpretationToggle')?.addEventListener('change', (e) => {
            this.setAIInterpretationEnabled(e.currentTarget.checked);
        });

        // 分享按鈕
        document.getElementById('shareBtn')?.addEventListener('click', () => {
            this.shareResult();
        });

        // 選單按鈕
        document.getElementById('menuBtn')?.addEventListener('click', () => {
            this.openSideMenu();
        });

        document.getElementById('closeSideMenu')?.addEventListener('click', () => {
            this.closeSideMenu();
        });

        document.getElementById('sideMenuOverlay')?.addEventListener('click', () => {
            this.closeSideMenu();
        });

        // 側邊選單連結導航
        document.querySelectorAll('.side-menu__link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleSideMenuNav(e.currentTarget);
            });
        });

        // 桌面版 navbar 導航按鈕（navStartBtn 已移除）
        document.getElementById('navHistoryBtn')?.addEventListener('click', () => this.openHistory());
        document.getElementById('navIntroBtn')?.addEventListener('click', () => this.openRuneLibrary());

        // 符石含義 modal 的左右輪詢切換鈕
        document.getElementById('runeMeaningPrev')?.addEventListener('click', () => this.navigateRuneMeaning(-1));
        document.getElementById('runeMeaningNext')?.addEventListener('click', () => this.navigateRuneMeaning(1));

        // 圖鑑詳情 / 符石含義：鍵盤左右方向鍵切換
        document.addEventListener('keydown', (e) => {
            const rm = document.getElementById('runeMeaningModal');
            if (rm && rm.classList.contains('modal--active')) {
                if (e.key === 'ArrowLeft') { e.preventDefault(); this.navigateRuneMeaning(-1); }
                else if (e.key === 'ArrowRight') { e.preventDefault(); this.navigateRuneMeaning(1); }
                return;
            }
            if (this.historyDrawer?.isDetailOpen()) {
                if (e.key === 'ArrowLeft')  { e.preventDefault(); this.navigateHistory(-1); }
                else if (e.key === 'ArrowRight') { e.preventDefault(); this.navigateHistory(1); }
                return;
            }
            if (!this.libraryDrawer || !this.libraryDrawer.isDetailOpen()) return;
            if (e.key === 'ArrowLeft') { e.preventDefault(); this.navigateRune(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); this.navigateRune(1); }
        });
    }

    /**
     * 開啟側邊選單
     */
    openSideMenu() {
        document.getElementById('sideMenu')?.classList.add('side-menu--active');
    }

    /**
     * 關閉側邊選單
     */
    closeSideMenu() {
        document.getElementById('sideMenu')?.classList.remove('side-menu--active');
    }

    /**
     * 處理側邊選單導航
     */
    handleSideMenuNav(link) {
        // 更新高亮狀態
        document.querySelectorAll('.side-menu__link').forEach(l =>
            l.classList.remove('side-menu__link--active')
        );
        link.classList.add('side-menu__link--active');

        const action = link.dataset.action;
        this.closeSideMenu();

        switch (action) {
            case 'home':
                this.reset();
                this.ui.scrollToTop();
                break;

            case 'intro':
                this.openRuneLibrary();
                break;

            case 'history':
                this.openHistory();
                break;

            case 'about':
                this.ui.showToast(t('about.toast'));
                break;
        }
    }

    /**
     * 開啟盧恩符石圖鑑（抽屬）
     */
    openRuneLibrary() {
        this.renderRuneLibraryGrid();
        this.libraryDrawer.open();
    }

    /**
     * 渲染符石網格列表
     */
    renderRuneLibraryGrid() {
        const grid = document.getElementById('runeLibraryGrid');
        if (!grid) return;
        grid.innerHTML = '';
        const assets = this.stoneAssets;
        RUNES_DATA.forEach(rune => {
            const item = document.createElement('div');
            item.className = 'rune-library__item';
            const runeId = (rune.name || '').toLowerCase();
            item.innerHTML = `
                <div class="rune-card-slot rune-card-slot--revealed">
                    <img src="${assets?.getCardBgUrl() || ''}" alt="" class="rune-card-bg">
                    <img src="${assets?.getFrontLibraryUrl(runeId) || ''}" alt="${getRuneDisplayName(rune)}" class="rune-card-stone">
                </div>
                <span class="rune-library__name">${getRuneDisplayName(rune)}</span>
                <span class="rune-library__cname">${rune.symbol || ''}</span>
            `;
            item.addEventListener('click', () => this.showRuneDetail(rune));
            grid.appendChild(item);
        });
    }

    /**
     * 顯示單一符石詳情
     */
    showRuneDetail(rune) {
        this.currentRuneIndex = RUNES_DATA.findIndex(r => r.id === rune.id);
        const total = RUNES_DATA.length;

        const localizedRune = getLocalizedRuneContent(rune);
        const keywords = (localizedRune.keywords || [])
            .map(k => `<span class="rune-detail__tag">${k}</span>`).join('');

        const html = `
            <div class="rune-detail__hero">
                <div class="rune-card-slot rune-card-slot--revealed" style="width:140px;">
                    <img src="${this.stoneAssets?.getCardBgUrl() || ''}" alt="" class="rune-card-bg">
                    <img src="${this.stoneAssets?.getFrontLibraryUrl((rune.name||'').toLowerCase()) || ''}" alt="${getRuneDisplayName(rune)}" class="rune-card-stone">
                </div>
                <div class="rune-detail__names">
                    <span class="rune-detail__name">${getRuneDisplayName(rune)}</span>
                    <span class="rune-detail__cname">${rune.symbol || ''}</span>
                    <span class="rune-detail__meaning">${localizedRune.meaning || ''}</span>
                </div>
            </div>
            <div class="rune-detail__keywords">${keywords}</div>
            <div class="rune-detail__orientations">
                <div class="rune-detail__card rune-detail__card--upright">
                    <div class="rune-detail__card-title">${t('rune.uprightTitle')}</div>
                    <p class="rune-detail__card-short">${localizedRune.upright?.short || ''}</p>
                    <p class="rune-detail__card-detail">${localizedRune.upright?.detailed || ''}</p>
                </div>
                <div class="rune-detail__card rune-detail__card--reversed">
                    <div class="rune-detail__card-title">${t('rune.reversedTitle')}</div>
                    <p class="rune-detail__card-short">${localizedRune.reversed?.short || ''}</p>
                    <p class="rune-detail__card-detail">${localizedRune.reversed?.detailed || ''}</p>
                </div>
            </div>
        `;

        this.libraryDrawer.showDetail(html, {
            backLabel: t('drawer.back'),
            subtitle: `${getRuneDisplayName(rune)} · ${this.currentRuneIndex + 1}/${total}`,
            // counter 移除：subtitle 已顯示名稱+順序，不需重複
        });
        this._paintRuneCanvases(document.getElementById('runeLibraryDetail'));
    }

    /**
     * 左右切換符石（循環）
     */
    navigateRune(direction) {
        const len = RUNES_DATA.length;
        if (typeof this.currentRuneIndex !== 'number') this.currentRuneIndex = 0;
        const next = (this.currentRuneIndex + direction + len) % len;
        this.showRuneDetail(RUNES_DATA[next]);
    }

    /**
     * 開啟占卜紀錄（抽屬）
     */
    openHistory() {
        this.renderHistoryList();
        this.historyDrawer.open();
    }

    /**
     * 格式化時間
     */
    _formatTime(ts) {
        try {
            const d = new Date(ts);
            const p = n => String(n).padStart(2, '0');
            return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
        } catch (e) { return ''; }
    }

    /**
     * 渲染紀錄列表
     */
    renderHistoryList() {
        const list = document.getElementById('historyList');
        if (!list) return;
        const records = this.cache.load();

        if (!records.length) {
            list.innerHTML = `
                <div class="history__empty">
                    <div class="history__empty-icon">📜</div>
                    <p>${t('history.empty')}</p>
                    <p class="history__empty-hint">${t('history.emptyHint')}</p>
                </div>`;
            return;
        }

        list.innerHTML = '';

        // 清除按鈕
        const actions = document.createElement('div');
        actions.className = 'history__actions';
        actions.innerHTML = `<button class="history__clear" id="historyClear">${t('history.clear')}</button>`;
        list.appendChild(actions);

        records.forEach(record => {
            const runesHtml = (record.selectedRunes || [])
                .map(r => `<span class="history-rune${r.isReversed ? ' history-rune--rev' : ''}" title="${getRuneDisplayName(r)} · ${t(r.isReversed ? 'rune.reversed' : 'rune.upright')}">${r.symbol}</span>`)
                .join('');
            const item = document.createElement('div');
            item.className = 'history__item';
            const badge = (record.isStaticInterp || !record.interpretation)
                ? `<span class="history__no-ai"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> ${t('history.noAI')}</span>`
                : '';
            item.innerHTML = `
                <div class="history__runes">${runesHtml}</div>
                <div class="history__meta">
                    ${badge}
                    <span class="history__time">${this._formatTime(record.timestamp)}</span>
                </div>
            `;
            item.addEventListener('click', () => this.showHistoryDetail(record));
            list.appendChild(item);
        });

        const clearBtn = document.getElementById('historyClear');
        if (clearBtn) {
            let pending = false, timer = null;
            clearBtn.addEventListener('click', () => {
                if (!pending) {
                    pending = true;
                    clearBtn.textContent = t('history.confirmClear');
                    clearBtn.classList.add('history__clear--pending');
                    timer = setTimeout(() => {
                        pending = false;
                        clearBtn.textContent = t('history.clear');
                        clearBtn.classList.remove('history__clear--pending');
                    }, 3000);
                } else {
                    clearTimeout(timer);
                    this.clearHistory();
                }
            });
        }
    }

    /**
     * 檢查今日剩餘額度（不需要載入 RateLimiter 服務）
     */
    _getQuotaRemaining() {
        const key   = window.RUNE_CONFIG?.usageLimits?.storageKey || 'rune_quota';
        const limit = window.RUNE_CONFIG?.usageLimits?.dailyFreeInterpretations || 3;
        const raw   = localStorage.getItem(key);
        const quota = raw ? JSON.parse(raw) : null;
        const today = new Date().toLocaleDateString('sv-SE');
        const used  = (quota?.date === today) ? (quota.count || 0) : 0;
        return Math.max(0, limit - used);
    }

    /**
     * 用戶主動發起：對歷史紀錄啟用 AI 解讀（用 1 次額度，解讀整筆）
     */
    async _unlockHistoryRecord(record) {
        if (!this.aiInterpretationAvailable || !this.aiInterpretationEnabled) return;
        const btn = document.getElementById('hdAiUnlockBtn');
        if (btn) { btn.disabled = true; btn.textContent = t('ai.inProgress'); }

        try {
            await this._ensureAIServices();

            if (this.rateLimiter.isExceeded()) {
                this.ui.showToast(t('ai.quotaToast'));
                if (btn) { btn.disabled = false; btn.textContent = t('ai.unlock'); }
                return;
            }

            this.rateLimiter.consume(); // 1 筆用 1 次額度

            // 從歷史資料重建 session
            const session = DivinationSession.fromJSON(record);

            // 取得完整 AI 解讀
            const interpretation = await this.interpreter.interpret(session);

            // 更新快取
            const updated = { interpretation, isStaticInterp: false };
            this.cache.update(record.id, updated);

            // 重新顯示詳情（用更新後的記錄）
            const freshRecord = { ...record, ...updated };
            this.showHistoryDetail(freshRecord);
            this.ui.showToast(t('ai.completed'));

        } catch (e) {
            console.error('AI 解讀失敗:', e);
            this.ui.showToast(t('ai.failed'));
            if (btn) { btn.disabled = false; btn.textContent = t('ai.unlock'); }
        }
    }

    /**
     * 顯示單筆紀錄詳情
     */
    /**
     * 歷史紀錄左右翻頁
     */
    navigateHistory(direction) {
        const records = this.cache.load();
        if (!records.length) return;
        const len = records.length;
        this.currentHistoryIndex = (((this.currentHistoryIndex ?? 0) + direction) % len + len) % len;
        this.showHistoryDetail(records[this.currentHistoryIndex]);
    }

    showHistoryDetail(record) {
        // 追蹤目前在第幾筆（供 navigateHistory 使用）
        const records = this.cache.load();
        const idx = records.findIndex(r => r.id === record.id);
        if (idx >= 0) this.currentHistoryIndex = idx;

        const isFour = record.type === 'four-runes';
        const currentLanguage = getSelectedLanguage();
        const recordLanguage = normalizeSelectedLanguage(record.language || DEFAULT_APP_LANGUAGE);
        const canUseAI = this.aiInterpretationAvailable && this.aiInterpretationEnabled;

        const runesHtml = (record.selectedRunes || []).map(r => {
            const posLabel = getPositionLabel(r.position, currentLanguage) || r.position || '';
            const posClass = isFour && r.position ? ` hd-rune--${r.position}` : '';
            // Wyrd 空白符石只顯示「空白」
            const displayName = r.name === 'Wyrd' ? t('rune.blank', {}, currentLanguage) : getRuneDisplayName(r, currentLanguage);
            return `
                <div class="hd-rune${posClass}">
                    <div class="hd-rune__card">
                        <span class="hd-rune__sym${r.isReversed ? ' hd-rune__sym--rev' : ''}">${r.symbol}</span>
                    </div>
                    ${posLabel ? `<div class="hd-rune__pos">${posLabel}</div>` : ''}
                    <div class="hd-rune__name">${displayName}</div>
                </div>`;
        }).join('');

        const hasRunes = (record.selectedRunes || []).length > 0;
        const runesClass = isFour ? 'hd-runes hd-runes--four' : 'hd-runes';
        const historyInterpretation = currentLanguage !== recordLanguage && hasRunes
            ? record.selectedRunes.map((rune, index) => {
                const localized = getLocalizedRuneContent(rune, currentLanguage);
                const orientKey = rune.isReversed ? 'reversed' : 'upright';
                const order = record.selectedRunes.length === 4
                    ? ['overall', 'past', 'present', 'future']
                    : record.selectedRunes.length === 3 ? ['past', 'present', 'future'] : ['guidance'];
                const labels = getLabels(currentLanguage);
                const position = getPositionLabel(rune.position, currentLanguage) || labels[order[index]] || labels.guidance;
                return `<p><strong>${position}</strong>——${getRuneDisplayName(rune, currentLanguage)}・${t(`rune.${orientKey}`, {}, currentLanguage)}：${localized[orientKey].detailed}</p>`;
            }).join('')
            : record.interpretation;

        const html = `
            ${record.question ? `<div class="hd-question">${record.question}</div>` : ''}
            ${hasRunes
                ? `<div class="${runesClass}">${runesHtml}</div>`
                : `<div class="hd-empty">${t('history.legacy')}</div>`
            }
            ${(() => {
                // 倒數計算（與結果頁 / _restoreLastResult 相同公式）
                const getCountdown = () => {
                    const now = new Date(), tom = new Date(now);
                    tom.setDate(tom.getDate() + 1); tom.setHours(0, 0, 0, 0);
                    const s = Math.max(0, Math.ceil((tom - now) / 1000));
                    return formatCountdown(s);
                };
                const SVG_LOCK    = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
                const SVG_SPARKLE = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`;
                const SVG_COFFEE  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/></svg>`;
                const SVG_CLOCK   = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

                const kofiBtn = this.kofiUrl
                    ? `<a class="interp-ai-gate__kofi" href="${this.kofiUrl}" target="_blank" rel="noopener noreferrer">${SVG_COFFEE}\u00a0${t('ai.support')}</a>`
                    : '';
                const remaining = this._getQuotaRemaining();

                // 統一 AI 閘隕區塊（單一鎖，被選性加入啟用按鈕）
                const aiGate = (withUnlock) => `
                    <div class="interp-ai-gate">
                        <div class="interp-ai-gate__header">
                            ${SVG_LOCK}
                            <span>${t('ai.inlineHeader')}</span>
                        </div>
                        <div class="interp-ai-gate__meta">
                            ${SVG_CLOCK}
                            ${t('ai.inlineReset', { countdown: `<time class="interp-ai-gate__countdown" data-hd-countdown>${getCountdown()}</time>` })}
                            ${kofiBtn}
                        </div>
                        ${withUnlock && remaining > 0
                            ? `<button class="interp-ai-gate__unlock" id="hdAiUnlockBtn">${SVG_SPARKLE}\u00a0${t('ai.unlockRemaining', { count: remaining })}</button>`
                            : ''}
                    </div>`;

                let content = '';
                if (record.interpretation) {
                    const gate = canUseAI && record.isStaticInterp ? aiGate(true) : '';
                    content = `<div class="interpretation__content">${historyInterpretation}</div>${gate}`;
                } else if (canUseAI) {
                    // 舊版空白紀錄：僅在 AI 可用時顯示解鎖入口
                    content = `<div class="interp-ai-gate">
                        <div class="interp-ai-gate__header">${SVG_LOCK}<span>${t('ai.unavailable')}</span></div>
                        <div class="interp-ai-gate__meta">${SVG_CLOCK}\u00a0${t('ai.quotaReached')}</div>
                        ${remaining > 0 ? `<button class="interp-ai-gate__unlock" id="hdAiUnlockBtn">${SVG_SPARKLE}\u00a0${t('ai.unlockRemaining', { count: remaining })}</button>` : ''}
                    </div>`;
                }
                return content ? `<div class="hd-interp">${content}</div>` : '';
            })()}
        `;

        const total = this.cache.load().length;
        const idxNow = this.currentHistoryIndex ?? 0;
        this.historyDrawer.showDetail(html, {
            backLabel: t('drawer.back'),
            subtitle: t('history.detail'),
            counter: `${idxNow + 1} / ${total}`
        });

        // 啟用 AI 解讀按鈕
        const unlockBtn = document.getElementById('hdAiUnlockBtn');
        if (unlockBtn) {
            unlockBtn.addEventListener('click', () => this._unlockHistoryRecord(record));
        }

        // 僅在 AI 閘門存在時維護倒數；AI 關閉時不建立無用 timer。
        if (this._hdCountdownTimer) {
            clearInterval(this._hdCountdownTimer);
            this._hdCountdownTimer = null;
        }
        if (document.querySelector('#historyDetail [data-hd-countdown]')) {
            this._hdCountdownTimer = setInterval(() => {
                const els = document.querySelectorAll('#historyDetail [data-hd-countdown]');
                if (!els.length) { clearInterval(this._hdCountdownTimer); this._hdCountdownTimer = null; return; }
                const now = new Date(), tom = new Date(now);
                tom.setDate(tom.getDate() + 1); tom.setHours(0, 0, 0, 0);
                const s = Math.max(0, Math.ceil((tom - now) / 1000));
                const txt = formatCountdown(s);
                els.forEach(el => { if (el.isConnected) el.textContent = txt; });
            }, 1000);
        }
    }

    /**
     * 清除所有紀錄
     */
    clearHistory() {
        this.cache.clear();
        this.renderHistoryList();
        this.historyDrawer.showList();
        this.ui.showToast(t('history.cleared'));
    }

    /**
     * 開始占卜（新流程：Canvas 洗牌展牌 + 自動抽4張）
     */
    startDivination() {
        if (this._isShuffling) return; // 防重入：洗牌中不重複觸發
        if (!this.runesLibrary || this.runesLibrary.length < 4) {
            this.ui.showToast(t('common.loadFailed'));
            return;
        }
        this._isShuffling = true;
        this.currentSession = new DivinationSession('four-runes', 'general');
        this._preloadedRuneFronts.clear();
        const drawnRunes = this._prepareDrawnRunes();

        // 優先用 CardShuffleCanvas（preset: orbit 星辰圓陣慢轉）
        if (typeof CardShuffleCanvas !== 'undefined') {
            // [feat] 洗牌期間拉高 aurora canvas 層級，讓北極星光當背景
            if (this.canvasFx?.bgCanvas) {
                this.canvasFx.bgCanvas.style.zIndex = '9998';
            }
            const backSrc = this._cardBackUrl;
            const shuffleCanvas = this._createFullscreenCanvas();
            // 卡片尺寸：desktop 用 CSS transform 放大，96×144 在螢幕上顯示為 192×288px
            const _vw = window.innerWidth;
            const _isDesk = _vw > 768;
            // mobile 略放大（canvas 1:1）；desktop 保持 96×144（CSS 2× 後 192×288）
            const _cardW = _isDesk ? 96  : Math.min(110, Math.round(_vw * 0.26));
            const _cardH = _isDesk ? 144 : Math.min(Math.round(_cardW * 1.5), 160);

            const shuffler = new CardShuffleCanvas({
                canvas: shuffleCanvas,
                backSrc,
                cardW: _cardW,
                cardH: _cardH,
                speedScale: 1
            });
            shuffler.playAndSpread4('orbit', () => {
                // [feat] 洗牌結束：還原 aurora 層級
                if (this.canvasFx?.bgCanvas) {
                    this.canvasFx.bgCanvas.style.zIndex = '-1';
                }
                this._isShuffling = false;
                shuffleCanvas.remove();
                this.autoDrawFourRunes(drawnRunes);
            });
            return;
        }

        // Fallback: CSS-based ShuffleAnimation
        if (typeof ShuffleAnimation !== 'undefined') {
            const shuffleAnim = new ShuffleAnimation({
                container: document.body,
                duration: 3000,
                onComplete: () => { this._isShuffling = false; this.autoDrawFourRunes(drawnRunes); }
            });
            shuffleAnim.start();
            return;
        }

        // 最後手段
        setTimeout(() => { this._isShuffling = false; this.autoDrawFourRunes(drawnRunes); }, 500);
    }

    /**
     * 建立全螢幕 Canvas 覆蓋層（洗牌動畫用）
     */
    _createFullscreenCanvas() {
        const canvas = document.createElement('canvas');
        const isDesktop = window.innerWidth > 768;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssScale = isDesktop ? 2 : 1; // CSS transform 放大倍率
        const lw = window.innerWidth;
        const lh = window.innerHeight;

        // 物理屬元素 = CSS 視窗 × CSS倍率 × DPR
        // → CSS transform 2× 後對每個 visual pixel 正好有一個個 canvas pixel，完全清晰
        canvas.width  = Math.round(lw * cssScale * dpr);
        canvas.height = Math.round(lh * cssScale * dpr);

        // 告知 CardShuffleCanvas 邀輯坐標基準（CSS viewport 尺寸）
        canvas._logicalW = lw;
        canvas._logicalH = lh;
        canvas._visualScale = cssScale;

        canvas.style.cssText =
            'position:fixed;top:0;left:0;width:100%;height:100%;' +
            'z-index:9999;pointer-events:none;' + // [feat] 移除背景色，aurora canvas(9998) 透出

            (isDesktop ? 'transform:scale(2);transform-origin:center;' : '');

        canvas.dataset.role = 'shuffle';
        document.body.appendChild(canvas);
        return canvas;
    }

    /**
     * 洗牌開始時就決定抽中的牌，讓對應牌面可在動畫期間預載。
     */
    _prepareDrawnRunes() {
        const shuffled = secureShuffle(this.runesLibrary);
        return shuffled.slice(0, 4).map(runeData => {
            const rune = runeData.clone();
            rune.randomizeOrientation();
            this._preloadRuneFront(rune).catch(error => {
                console.warn('[預載占卜牌面]', error);
            });
            return rune;
        });
    }

    /**
     * 自動抽 4 張符石
     */
    autoDrawFourRunes(drawnRunes = null) {
        // 檢查符石庫
        if (!this.runesLibrary || this.runesLibrary.length < 4) {
            console.error('符石庫數據不足，無法抽取 4 張卡片');
            this.ui.showToast(t('common.loadFailed'));
            this.reset();
            return;
        }
        
        // 若由其他舊流程直接呼叫，仍可自行抽牌並開始預載。
        const selectedRunes = drawnRunes || this._prepareDrawnRunes();

        // 加入會話（注意：addRune 會以 session.positions 覆蓋 rune.position）
        selectedRunes.forEach(rune => {
            this.currentSession.addRune(rune);
        });
        
        // 重設為版面方位（供 result-rune--position-* 佈局 class 使用；
        // 顯示標籤由 i18n position resources 轉譯）
        ['top', 'left', 'center', 'right'].forEach((pos, i) => {
            if (this.currentSession.selectedRunes[i]) {
                this.currentSession.selectedRunes[i].position = pos;
            }
        });
        
        // 顯示結果頁面
        this.showResult();
    }

    /**
     * 處理占卜類型選擇（舊流程，保留但不再使用）
     */
    handleTypeSelection(type) {
        const category = document.querySelector('[data-category].form-tab--active')?.dataset.category || 'love';
        this.currentSession = new DivinationSession(type, category);
        
        this.modal.hide('typeModal');
        this.modal.show('questionModal');
    }

    /**
     * 處理類別選擇
     */
    handleCategorySelection(e) {
        document.querySelectorAll('[data-category]').forEach(b => 
            b.classList.remove('form-tab--active')
        );
        e.target.classList.add('form-tab--active');
        
        if (this.currentSession) {
            this.currentSession.category = e.target.dataset.category;
        }
    }

    /**
     * 處理問題提交
     */
    handleQuestionSubmit() {
        const skipQuestion = document.getElementById('skipQuestion').checked;
        const questionInput = document.getElementById('questionInput');
        
        if (!skipQuestion && questionInput.value.trim()) {
            this.currentSession.setQuestion(questionInput.value);
        }
        
        this.modal.hide('questionModal');
        this.startDrawing();
    }

    /**
     * 開始抽卡
     */
    startDrawing() {
        this.ui.showDrawPage(this.currentSession);
        this.renderRuneOptions();
    }

    /**
     * 渲染符石選項
     */
    renderRuneOptions() {
        // 洗牌（Fisher-Yates + CSPRNG）
        const shuffled = secureShuffle(this.runesLibrary);
        
        this.ui.renderRuneOptions(shuffled, (rune, element) => {
            this.handleRuneSelection(rune, element);
        });
    }

    /**
     * 處理符石選擇
     */
    handleRuneSelection(runeData, element) {
        // 檢查是否已選擇
        const isSelected = element.classList.contains('rune-card--selected');
        
        if (isSelected) {
            // 取消選擇
            this.ui.unmarkRuneAsSelected(element);
            this.currentSession.removeRune(runeData.id);
            this.ui.enableAllRunes();
        } else {
            // 選擇符石
            if (this.currentSession.canAddRune()) {
                // 創建新的符石實例（避免修改原始數據）
                const rune = runeData.clone();
                
                // 隨機決定正位或逆位（CSPRNG）
                const isReversed = secureRandomBool();
                rune.setOrientation(isReversed);
                
                // 添加到會話
                this.currentSession.addRune(rune);
                this.ui.markRuneAsSelected(element);
                
                // 如果達到上限，禁用其他符石
                if (!this.currentSession.canAddRune()) {
                    this.ui.disableUnselectedRunes();
                }
            }
        }
        
        // 更新計數
        this.ui.updateSelectedCount(this.currentSession.getSelectedCount());
        
        // 如果選擇完成，自動進入結果頁
        if (this.currentSession.isComplete()) {
            setTimeout(() => {
                this.showResult();
            }, 500);
        }
    }

    /**
     * 顯示占卜結果；只有使用者開啟 AI 解讀時才載入 AI 服務或消耗額度。
     */
    async showResult() {
        if (this._isInterpreting) return; // 防止重複開啟結果頁
        this._isInterpreting = true;
        const session = this.currentSession;
        const selectedRunes = session?.selectedRunes || [];
        await Promise.allSettled([
            this._preloadedCardBack,
            ...selectedRunes.map(rune => this._preloadRuneFront(rune))
        ]);
        if (this.currentSession !== session) {
            this._isInterpreting = false;
            return;
        }

        this.ui.showResultPage(session);
        this.bindResultRuneClicks();
        this._syncAIInterpretationToggle();
        this.ui.hideLoading();
        this.ui.scrollToTop();
        this._applyFlipToResultCards();
        this._isInterpreting = false;

        if (!this.aiInterpretationEnabled) {
            this._showStaticRuneMeanings(session);
            // AI 關閉時也要存入歷史（只有 AI 路徑會跟存）
            try {
                this.cache.save(session.toJSON());
                sessionStorage.setItem('rune_last_result', JSON.stringify(session.toJSON()));
            } catch (e) { console.warn('[history] 儲存失敗', e); }
            return;
        }
        if (session.interpretation && !session.isStaticInterp) {
            this.ui.showInterpretation(session.interpretation);
            return;
        }
        await this._runAIInterpretation(session);
    }

    async _runAIInterpretation(session = this.currentSession) {
        if (!this.aiInterpretationEnabled || !session || this._isInterpreting) return;
        const language = getSelectedLanguage();
        session.language = language;
        const runId = ++this._aiInterpretationRunId;
        const abortController = new AbortController();
        this._aiInterpretationAbortController = abortController;
        const isCurrentRun = () => this.aiInterpretationEnabled
            && this._aiInterpretationRunId === runId
            && this.currentSession === session;

        this._isInterpreting = true;
        this.ui.showLoading();
        try {
            // [perf] 只有使用者明確開啟時才惰載入 AI 服務。
            await this._ensureAIServices();
            if (!isCurrentRun()) return;

            // ── 每日免費次數：前三次允許，第 4 次起鎖定。
            if (this.rateLimiter.isExceeded()) {
                let staticInterp = '';
                try {
                    staticInterp = this.interpreter.getStaticInterpretation(session, language);
                } catch (e) { /* 失敗則留空 */ }
                if (!isCurrentRun()) return;

                this.ui.showInlineRateLimit(
                    staticInterp,
                    this.kofiUrl,
                    () => this.rateLimiter.getResetCountdown()
                );

                session.setInterpretation(staticInterp);
                session.isStaticInterp = true;
                const rateData = { ...session.toJSON(), isStaticInterp: true };
                this.cache.save(rateData);
                sessionStorage.setItem('rune_last_result', JSON.stringify(rateData));
                return;
            }
            const interpretation = await this.interpreter.interpret(session, { signal: abortController.signal, language });
            if (!isCurrentRun()) return;
            this.rateLimiter.consume();

            session.setInterpretation(interpretation);
            session.isStaticInterp = false;
            await this.ui.typeWriter(
                document.getElementById('interpretationContent'),
                interpretation
            );
            if (!isCurrentRun()) return;

            this.cache.save(session.toJSON());
            sessionStorage.setItem('rune_last_result', JSON.stringify(session.toJSON()));
        } catch (error) {
            if (isCurrentRun()) {
                console.error('解讀失敗:', error);
                this.ui.showError(t('common.interpretationFailed'));
            }
        } finally {
            if (this._aiInterpretationRunId === runId) {
                this._aiInterpretationAbortController = null;
                this.ui.hideLoading();
                this._isInterpreting = false;
            }
        }
    }

    /**
     * 翻牌動畫：CardGoldenRiseCanvas 金光浮現 1.2x；完成後保留同一張 Canvas 正面，避免背景切換
     */
    _applyFlipToResultCards() {
        if (typeof CardGoldenRiseCanvas === 'undefined' || !this.stoneAssets) {
            this._renderResultCanvasesDirectly();
            return;
        }
        const canvases = Array.from(
            document.querySelectorAll('#selectedRunes .rune-card-slot__canvas')
        );
        canvases.forEach((canvas, i) => {
            const runeId = canvas.dataset.runeId;
            if (!runeId) return;
            const isReversed = canvas.dataset.reversed === '1';
            const slot = canvas.closest('.rune-card-slot');

            Promise.all([
                this._preloadedCardBack,
                this._preloadRuneFront(runeId, isReversed, canvas.width, canvas.height)
            ]).then(([backImage, frontImage]) => {
                if (!canvas.isConnected) return;
                const flipCard = new CardGoldenRiseCanvas({
                    canvas,
                    backImage: typeof backImage === 'string' ? undefined : backImage,
                    backSrc: typeof backImage === 'string' ? backImage : undefined,
                    frontImage,
                    speedScale: 1.2,
                    opacity: 1
                });
                const tid = setTimeout(() => {
                    if (!canvas.isConnected) return;
                    flipCard.flip(() => {
                        // 1. CSS front face 開始淡入（opacity 0→1, 0.2s）
                        if (slot) slot.classList.add('rune-card-slot--flipped');
                        canvas.dataset.flipComplete = 'true';
                        // 2. 等 CSS 淡入完成後收起 canvas：
                        //    CSS front face 有 brightness(1.2) + 响應式佈局，
                        //    viewport 變化時 CSS 自動跟著，不會變暗
                        setTimeout(() => {
                            if (canvas.isConnected) canvas.style.visibility = 'hidden';
                        }, 320); // 稍長於 opacity transition 0.2s
                    });
                }, i * 300);
                this._flipTimerIds.push(tid);
            }).catch(err => {
                console.warn('[翻牌] 素材載入失敗', err);
                if (slot) slot.classList.add('rune-card-slot--flipped');
            });
        });
    }

    /**
     * 直接顯示正面（無動畫，用於恢復或降級）
     */
    _renderResultCanvasesDirectly() {
        document.querySelectorAll('#selectedRunes .rune-card-slot').forEach(slot => {
            const canvas = slot.querySelector('.rune-card-slot__canvas');
            if (canvas) canvas.style.visibility = 'hidden';
            slot.classList.add('rune-card-slot--flipped');
        });
    }

    /**
     * 綁定結果頁符石點擊 → 開啟含義 modal
     */
    bindResultRuneClicks() {
        document.querySelectorAll('#selectedRunes .result-rune').forEach((el, i) => {
            el.addEventListener('click', () => this.openRuneMeaning(i));
        });
    }

    /**
     * 開啟「本次占卜·符石含義」modal
     */
    openRuneMeaning(index) {
        this.meaningIndex = index;
        this.renderRuneMeaning();
        this.modal.show('runeMeaningModal');
    }

    /**
     * 渲染當前符石含義
     */
    renderRuneMeaning() {
        const runes = this.currentSession?.selectedRunes || [];
        const rune = runes[this.meaningIndex];
        const body = document.getElementById('runeMeaningBody');
        if (!rune || !body) return;
        const total = runes.length;
        const language = this.currentSession?.language || getSelectedLanguage();
        const posLabel = getPositionLabel(rune.position, language);
        const localizedRune = getLocalizedRuneContent(rune, language);
        const kw = (localizedRune.keywords || []).map(k => `<span class="rune-meaning__tag">${k}</span>`).join('');
        body.innerHTML = `
            <div class="rune-meaning__pos">${posLabel ? posLabel + ' · ' : ''}${this.meaningIndex + 1} / ${total}</div>
            <div class="rune-card-slot rune-card-slot--revealed" style="width:140px;">
                <img src="${this.stoneAssets?.getCardBgUrl() || ''}" alt="" class="rune-card-bg">
                <img src="${this.stoneAssets?.getFrontLibraryUrl((rune.name||'').toLowerCase()) || ''}" alt="${getRuneDisplayName(rune, language)}" class="rune-card-stone${rune.isReversed ? ' is-reversed' : ''}">
            </div>
            <div class="rune-meaning__name">${getRuneDisplayName(rune, language)} · ${rune.symbol || ''}</div>
            <div class="rune-meaning__orient rune-meaning__orient--${rune.isReversed ? 'reversed' : 'upright'}">${rune.getOrientationText(language)}</div>
            <div class="rune-meaning__keywords">${kw}</div>
            <div class="rune-meaning__detail">${rune.getDetailedInterpretation(language)}</div>
        `;
        this._paintRuneCanvases(body);
    }

    // _paintRuneCanvases 已由 img-based 分層結構取代，保留空函別防舊程式呢用
    _paintRuneCanvases(container) {}

    /**
     * 左右輪詢本次占卜的符石（循環）
     */
    navigateRuneMeaning(direction) {
        const len = this.currentSession?.selectedRunes?.length || 0;
        if (!len) return;
        this.meaningIndex = ((this.meaningIndex ?? 0) + direction + len) % len;
        this.renderRuneMeaning();
    }

    /**
     * 重置應用狀態並回首頁
     */
    reset() {
        // [fix] 清理所有占用中的狀態，避免二次占卜時被舊狀態綁架
        this._flipTimerIds.forEach(id => clearTimeout(id)); // 取消任何尚未觸發的翻牌 timer
        this._flipTimerIds = [];           // 清空，下次占卜重新累積
        this._aiInterpretationRunId += 1; // 讓舊的 AI 回應失效
        this._aiInterpretationAbortController?.abort();
        this._aiInterpretationAbortController = null;
        this._isInterpreting = false;      // 斷開 AI 解讀防重入旗標，不然第二次 showResult() 一進去就 return
        this._isShuffling = false;
        this.currentSession = null;
        this.meaningIndex = 0;
        sessionStorage.removeItem('rune_last_result');
        this.ui.showPage('homepage');
    }

    /**
     * 處理返回
     */
    handleBack() {
        const currentPage = this.ui.currentPage;
        // 新流程（洗牌自動抽）沒有中間的 drawPage 步驟，
        // 無論從 drawPage 或 resultPage 返回都直接回首頁並重置
        if (currentPage === 'drawPage' || currentPage === 'resultPage') {
            this.reset();
        }
    }

    /**
     * 分享結果
     */
    async shareResult() {
        if (!this.currentSession) return;

        const shareBtn = document.getElementById('shareBtn');
        const orig = shareBtn?.textContent;
        if (shareBtn) { shareBtn.textContent = t('share.loading'); shareBtn.disabled = true; }

        try {
            // [perf] 惰載入 html2canvas：首次點分享時才發起請求，不阻塞首屏
            if (typeof html2canvas === 'undefined') {
                await new Promise((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
                    s.onload = resolve;
                    s.onerror = reject;
                    document.head.appendChild(s);
                });
            }
            const target = document.getElementById('resultPage');
            const canvas = await html2canvas(target, {
                backgroundColor: '#0a0a0f',
                scale: 2,
                useCORS: true,
                allowTaint: true,
                ignoreElements: el => el.id === 'shareBtn' || el.id === 'newDivinationBtn'
            });
            canvas.toBlob(async (blob) => {
                const file = new File([blob], 'rune-divination.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({ files: [file], title: t('share.title') });
                } else {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = 'rune-divination.png'; a.click();
                    URL.revokeObjectURL(url);
                    this.ui.showToast(t('share.downloaded'));
                }
            }, 'image/png');
        } catch (err) {
            console.error('截圖失敗', err);
            this.ui.showToast(t('share.failed'));
        } finally {
            if (shareBtn) { shareBtn.textContent = orig; shareBtn.disabled = false; }
        }
    }
}

// 當 DOM 載入完成後初始化應用
let app;
document.addEventListener('DOMContentLoaded', () => {
    // ── V3 沉浸式控制器（若 HTML 中存在 #v3-shell）
    if (document.getElementById('v3-shell') &&
        typeof ImmersiveController !== 'undefined') {
        window.v3Controller = new ImmersiveController();
    }

    app = new RuneDivinationApp();

    // ── 將 app 注入 v3 控制器
    if (window.v3Controller) {
        window.v3Controller.attachApp(app);
    }

    // 僅本機開發環境暴露實例供回歸測試；正式網站不掛出內部狀態。
    if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
        window.RuneApp = app;
    }
});
