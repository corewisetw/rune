/**
 * 真隨機工具函數（CSPRNG）
 */
function secureShuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const buf = new Uint32Array(1);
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


/** 素材包卡背路徑（單一真相，兩處共用） */
const RUNE_CARD_BACK_SRC = 'assets/images/card-backs/card-back-01-norse-gold.jpg';

/** 四石陣位置中文對照（單一真相，三處共用） */
const POSITION_MEANINGS = {
    top: '總體建議', left: '過去影響', center: '當下狀況', right: '未來趨勢'
};
/**
 * 應用主入口
 * 初始化所有管理器和服務
 */

class RuneDivinationApp {
    constructor() {
        // 當前會話
        this.currentSession = null;
        
        // 管理器（單例）
        this.ui = UIManager.getInstance();
        this.modal = ModalManager.getInstance();
        this.theme = ThemeManager.getInstance();
        this.cache = new CacheService();
        
        // 服務（[perf] AIInterpreter / RateLimiter 惰載入，showResult() 才初始化）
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

        // [perf] 卡背圖片預載：app init 時就開始抓，洗牌時不再等待
        this._preloadCardBack();

        // 抽屬（圖鑑 / 紀錄 共用 Drawer）
        this.currentRuneIndex = 0;
        this.libraryDrawer = new Drawer({
            modalId: 'runeLibraryModal',
            listId: 'runeLibraryGrid',
            detailId: 'runeLibraryDetail',
            subtitleId: 'runeLibrarySubtitle',
            listHint: '點擊任一符石，查看詳細介紹',
            modal: this.modal,
            pager: { prevId: 'runePrev', nextId: 'runeNext', onNavigate: (d) => this.navigateRune(d) }
        });
        this.historyDrawer = new Drawer({
            modalId: 'historyModal',
            listId: 'historyList',
            detailId: 'historyDetail',
            subtitleId: 'historySubtitle',
            listHint: `最多儲存最近 ${this.cache.MAX_CACHE_SIZE} 局`,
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
            this.canvasFx = new CanvasEffectsManager({ clickSpeedScale: 0.7, clickSizeScale: 0.6, clickOpacity: 0.35 });
            this.canvasFx.setBackground('aurora');
            this.canvasFx.setClickEffect('rune-ascend');
            this.canvasFx.bindClickSelector(null);
            window.canvasFx = this.canvasFx;
        }

        // 卡片 hover 金色光環（preset: aura）
        if (typeof CardHoverAuraCanvas !== 'undefined') {
            this.hoverFx = new CardHoverAuraCanvas({ sizeScale: 0.9, opacity: 0.3, speedScale: 0.5, inset: -2 });
            this.hoverFx.attach('.result-rune-card, .rune-library__item');
        }

        // 並行的粒子特效（effectsManager）已由素材包 CanvasEffectsManager 取代，不再啟用
        
        console.log('✅ 盧恩符石占卜應用已啟動 (OOP 架構)');
        console.log('管理器:', {
            UI: this.ui,
            Modal: this.modal,
            Theme: this.theme,
            Cache: this.cache,
            Effects: this.effects
        });

        // 重整頁面時恢復上次結果（手誤重整不回首頁）
        this._restoreLastResult();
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
            this.ui.showResultPage(this.currentSession);
            this.bindResultRuneClicks();
            const content = document.getElementById('interpretationContent');
            if (content && this.currentSession.interpretation) {
                content.innerHTML = this.currentSession.interpretation;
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
     * [perf] 惰載入 AI 服務：首次 showResult() 時才載入
     */
    async _ensureAIServices() {
        if (this.interpreter && this.rateLimiter) return;
        if (typeof RateLimiter === 'undefined') {
            await this._loadScript('js/services/RateLimiter.js');
        }
        if (typeof AIInterpreter === 'undefined') {
            await this._loadScript('js/services/AIInterpreter.js');
        }
        if (!this.rateLimiter) this.rateLimiter = new RateLimiter({ dailyLimit: 3 });
        if (!this.interpreter) this.interpreter = new AIInterpreter();
    }

    /**
     * [perf] 卡背圖片預載：在 app init 時就開始拉取，避免第一次洗牌時淡白閃變
     */
    _preloadCardBack() {
        const img = new Image();
        img.src = RUNE_CARD_BACK_SRC;
        this._preloadedCardBack = img; // 保存參考防被 GC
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
                this.ui.showToast('盧恩符石占卜 · 結合北歐古老智慧與 AI 解讀');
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
        RUNES_DATA.forEach(rune => {
            const item = document.createElement('div');
            item.className = 'rune-library__item';
            item.innerHTML = `
                <canvas class="rune-library__canvas" width="200" height="300" data-rune-id="${(rune.name || '').toLowerCase()}"></canvas>
                <span class="rune-library__name">${rune.name}</span>
                <span class="rune-library__cname">${rune.chineseName}</span>
            `;
            item.addEventListener('click', () => this.showRuneDetail(rune));
            grid.appendChild(item);
        });
        this._paintRuneCanvases(grid);
    }

    /**
     * 顯示單一符石詳情
     */
    showRuneDetail(rune) {
        this.currentRuneIndex = RUNES_DATA.findIndex(r => r.id === rune.id);
        const total = RUNES_DATA.length;

        const keywords = (rune.keywords || [])
            .map(k => `<span class="rune-detail__tag">${k}</span>`).join('');

        const html = `
            <div class="rune-detail__hero">
                <canvas class="rune-detail__canvas" width="200" height="300" data-rune-id="${(rune.name || '').toLowerCase()}"></canvas>
                <div class="rune-detail__names">
                    <span class="rune-detail__name">${rune.name}</span>
                    <span class="rune-detail__cname">${rune.chineseName}</span>
                    <span class="rune-detail__meaning">${rune.meaning || ''}</span>
                </div>
            </div>
            <div class="rune-detail__keywords">${keywords}</div>
            <div class="rune-detail__orientations">
                <div class="rune-detail__card rune-detail__card--upright">
                    <div class="rune-detail__card-title">⬆️ 正位</div>
                    <p class="rune-detail__card-short">${rune.upright?.short || ''}</p>
                    <p class="rune-detail__card-detail">${rune.upright?.detailed || ''}</p>
                </div>
                <div class="rune-detail__card rune-detail__card--reversed">
                    <div class="rune-detail__card-title">⬇️ 逆位</div>
                    <p class="rune-detail__card-short">${rune.reversed?.short || ''}</p>
                    <p class="rune-detail__card-detail">${rune.reversed?.detailed || ''}</p>
                </div>
            </div>
        `;

        this.libraryDrawer.showDetail(html, {
            backLabel: '← 返回',
            subtitle: `${rune.name}（${rune.chineseName}） · ${this.currentRuneIndex + 1}/${total}`,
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
                    <p>尚無占卜紀錄</p>
                    <p class="history__empty-hint">完成一次占卜後，紀錄會自動儲存在這裡</p>
                </div>`;
            return;
        }

        list.innerHTML = '';

        // 清除按鈕
        const actions = document.createElement('div');
        actions.className = 'history__actions';
        actions.innerHTML = `<button class="history__clear" id="historyClear">清除紀錄</button>`;
        list.appendChild(actions);

        records.forEach(record => {
            const runesHtml = (record.selectedRunes || [])
                .map(r => `<span class="history-rune${r.isReversed ? ' history-rune--rev' : ''}" title="${r.name} · ${r.isReversed ? '逆位' : '正位'}">${r.symbol}</span>`)
                .join('');
            const item = document.createElement('div');
            item.className = 'history__item';
            item.innerHTML = `
                <div class="history__runes">${runesHtml}</div>
                <span class="history__time">${this._formatTime(record.timestamp)}</span>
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
                    clearBtn.textContent = '確定清除？';
                    clearBtn.classList.add('history__clear--pending');
                    timer = setTimeout(() => {
                        pending = false;
                        clearBtn.textContent = '清除紀錄';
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
     * 顯示單筆紀錄詳情
     */
    showHistoryDetail(record) {
        const posMeanings = POSITION_MEANINGS;

        const isFour = record.type === 'four-runes';

        const runesHtml = (record.selectedRunes || []).map(r => {
            const posLabel = posMeanings[r.position] || r.position || '';
            const posClass = isFour && r.position ? ` hd-rune--${r.position}` : '';
            // Wyrd 空白符石只顯示「空白」
            const displayName = r.name === 'Wyrd' ? '空白' : r.chineseName;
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

        const html = `
            <div class="hd-meta">
                <span class="history__time">${this._formatTime(record.timestamp)}</span>
            </div>
            ${record.question ? `<div class="hd-question">${record.question}</div>` : ''}
            ${hasRunes
                ? `<div class="${runesClass}">${runesHtml}</div>`
                : `<div class="hd-empty">（此筆為舊紀錄，無牌陣資料）</div>`
            }
            <div class="hd-interp">
                <div class="interpretation__content">${record.interpretation || '（無解讀內容）'}</div>
            </div>
        `;

        this.historyDrawer.showDetail(html, {
            backLabel: '← 返回',
            subtitle: '單筆紀錄詳情'
        });
    }

    /**
     * 清除所有紀錄
     */
    clearHistory() {
        this.cache.clear();
        this.renderHistoryList();
        this.historyDrawer.showList();
        this.ui.showToast('已清除所有占卜紀錄');
    }

    /**
     * 開始占卜（新流程：Canvas 洗牌展牌 + 自動抽4張）
     */
    startDivination() {
        if (this._isShuffling) return; // 防重入：洗牌中不重複觸發
        this._isShuffling = true;
        this.currentSession = new DivinationSession('four-runes', 'general');

        // 優先用 CardShuffleCanvas（preset: orbit 星辰圓陣慢轉）
        if (typeof CardShuffleCanvas !== 'undefined') {
            // [feat] 洗牌期間拉高 aurora canvas 層級，讓北極星光當背景
            if (this.canvasFx?.bgCanvas) {
                this.canvasFx.bgCanvas.style.zIndex = '9998';
            }
            const shuffleCanvas = this._createFullscreenCanvas();
            // 卡片尺寸：desktop 用 CSS transform 放大，96×144 在螢幕上顯示為 192×288px
            const _vw = window.innerWidth;
            const _isDesk = _vw > 768;
            // mobile 略放大（canvas 1:1）；desktop 保持 96×144（CSS 2× 後 192×288）
            const _cardW = _isDesk ? 96  : Math.min(110, Math.round(_vw * 0.26));
            const _cardH = _isDesk ? 144 : Math.min(Math.round(_cardW * 1.5), 160);

            const shuffler = new CardShuffleCanvas({
                canvas: shuffleCanvas,
                backSrc: RUNE_CARD_BACK_SRC,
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
                this.autoDrawFourRunes();
            });
            return;
        }

        // Fallback: CSS-based ShuffleAnimation
        if (typeof ShuffleAnimation !== 'undefined') {
            const shuffleAnim = new ShuffleAnimation({
                container: document.body,
                duration: 3000,
                onComplete: () => { this._isShuffling = false; this.autoDrawFourRunes(); }
            });
            shuffleAnim.start();
            return;
        }

        // 最後手段
        setTimeout(() => { this._isShuffling = false; this.autoDrawFourRunes(); }, 500);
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

        canvas.style.cssText =
            'position:fixed;top:0;left:0;width:100%;height:100%;' +
            'z-index:9999;pointer-events:none;' + // [feat] 移除背景色，aurora canvas(9998) 透出

            (isDesktop ? 'transform:scale(2);transform-origin:center;' : '');

        canvas.dataset.role = 'shuffle';
        document.body.appendChild(canvas);
        return canvas;
    }

    /**
     * 自動抽 4 張符石
     */
    autoDrawFourRunes() {
        // 檢查符石庫
        if (!this.runesLibrary || this.runesLibrary.length < 4) {
            console.error('符石庫數據不足，無法抽取 4 張卡片');
            this.ui.showToast('載入失敗，請重新整理頁面');
            this.reset();
            return;
        }
        
        // 洗牌（Fisher-Yates + CSPRNG）
        const shuffled = secureShuffle(this.runesLibrary);
        
        // 抽取 4 張
        const drawnRunes = [];
        for (let i = 0; i < 4; i++) {
            const rune = shuffled[i].clone();
            rune.randomizeOrientation(); // 隨機正逆位
            drawnRunes.push(rune);
        }
        
        // 加入會話（注意：addRune 會以 session.positions 覆蓋 rune.position）
        drawnRunes.forEach(rune => {
            this.currentSession.addRune(rune);
        });
        
        // 重設為版面方位（供 result-rune--position-* 佈局 class 使用；
        // 中文位置標籤由 UIManager 的 positionMeanings 對照顯示）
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
     * 顯示結果
     */
    async showResult() {
        if (this._isInterpreting) return; // 防重入：解讀中不重複觸發
        this._isInterpreting = true;
        this.ui.showResultPage(this.currentSession);
        this.bindResultRuneClicks();
        this.ui.showLoading();
        this.ui.scrollToTop();

        // 翻牌動畫（preset: mist）
        this._applyFlipToResultCards();

        // [perf] 惰載入 AI 服務（首次呼叫才載入）
        await this._ensureAIServices();

        try {
            // ── Rate limit 檢查（只在真實 API 模式下計算）────────────────
            if (!this.interpreter.useBackup) {
                if (this.rateLimiter.isExceeded()) {
                    this.ui.showRateLimit(this.rateLimiter.getStatus(), this.kofiUrl);
                    return;
                }
                this.rateLimiter.consume(); // 預扣：呼叫前先扣，防止並發重複
            }

            // 獲取 AI 解讀
            const interpretation = await this.interpreter.interpret(this.currentSession);
            
            // 儲存解讀到會話
            this.currentSession.setInterpretation(interpretation);
            
            // 顯示解讀
            await this.ui.typeWriter(
                document.getElementById('interpretationContent'),
                interpretation
            );
            
            // 儲存到快取
            this.cache.save(this.currentSession.toJSON());
            // 記住本次結果：重整頁面時可恢復，避免手誤回首頁
            sessionStorage.setItem('rune_last_result', JSON.stringify(this.currentSession.toJSON()));
            
        } catch (error) {
            console.error('解讀失敗:', error);
            this.ui.showError('解讀失敗，請稍後再試');
        } finally {
            this.ui.hideLoading();
            this._isInterpreting = false;
        }
    }

    /**
     * 翻牌動畫：結果頁符石卡金光浮現（CardGoldenRiseCanvas，0.8x 速度）
     */
    _applyFlipToResultCards() {
        const EffectClass = typeof CardGoldenRiseCanvas !== 'undefined'
            ? CardGoldenRiseCanvas
            : (typeof CardMistRevealCanvas !== 'undefined' ? CardMistRevealCanvas : null);
        if (!EffectClass || !window.runeRenderer) {
            this._renderResultCanvasesDirectly();
            return;
        }

        const canvases = Array.from(
            document.querySelectorAll('#selectedRunes .result-rune-card__canvas')
        );

        window.runeRenderer.whenReady(() => {
            canvases.forEach((canvas, i) => {
                const runeId = canvas.dataset.runeId;
                if (!runeId) return;
                const isReversed = canvas.dataset.reversed === '1';

                try {
                    // [fix] 只用 CSS rotation，不用 _renderReversedDataURL
                    // 原因：兩者同時用 = 雙重 180° = 360° = 看起來是正位（抵消）
                    const frontSrc = window.runeRenderer.renderDataURL(runeId, canvas.width, canvas.height);

                    const flipCard = new EffectClass({
                        canvas,
                        backSrc: RUNE_CARD_BACK_SRC,
                        frontSrc,
                        speedScale: 1.5,
                        opacity: 1,
                        isReversed // [fix] 傳入逆位旗標，動畫方向修正為視覺一律下到上
                    });

                    const delay = 500 + i * 350;
                    const tid = setTimeout(() => {
                        if (!canvas.isConnected) return;
                        try {
                            // [fix] 旋轉已在 UIManager.showResultPage() 建立 canvas 時就套好
                            // 此處不需要再設，直接翻牌即可
                            flipCard.flip();
                        } catch (e) {
                            console.warn('[翻牌動畫] flip 失敗，直接顯示:', e);
                            window.runeRenderer.renderToCanvas(canvas, runeId);
                            if (isReversed) canvas.style.transform = 'rotate(180deg)';
                        }
                    }, delay);
                    this._flipTimerIds.push(tid);

                } catch (e) {
                    console.warn('[翻牌動畫] 初始化失敗，直接顯示:', e);
                    window.runeRenderer.renderToCanvas(canvas, runeId);
                    if (isReversed) canvas.style.transform = 'rotate(180deg)';
                }
            });
        });
    }

    /**
     * 渲染逆位符石卡的 DataURL（180° 旋轉，讓翻牌動畫揭示時直接呈現逆位）
     * 相較於「翻牌後才旋轉」，此法讓旋轉發生在動畫開始前，不會有突然翻轉的視覺跳動
     */
    _renderReversedDataURL(runeId, w, h) {
        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const ctx = offscreen.getContext('2d');
        // 中心旋轉 180°
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.PI);
        ctx.translate(-w / 2, -h / 2);
        // 在旋轉後的 context 上繪製符石卡（所有 drawImage/fillRect 都跟著旋轉）
        window.runeRenderer.renderToCanvas(offscreen, runeId);
        return offscreen.toDataURL('image/png');
    }

    /**
     * 直接渲染結果頁所有符石 canvas（無動畫，用於恢復或降級）
     */
    _renderResultCanvasesDirectly() {
        if (!window.runeRenderer) return;
        document.querySelectorAll('#selectedRunes .result-rune-card__canvas').forEach(canvas => {
            const runeId = canvas.dataset.runeId;
            if (!runeId) return;
            const isReversed = canvas.dataset.reversed === '1';
            if (isReversed) canvas.style.transform = 'rotate(180deg)';
            window.runeRenderer.whenReady(() => window.runeRenderer.renderToCanvas(canvas, runeId));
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
        const posMeanings = POSITION_MEANINGS;
        const posLabel = posMeanings[rune.position] || rune.position || '';
        const kw = (rune.keywords || []).map(k => `<span class="rune-meaning__tag">${k}</span>`).join('');
        body.innerHTML = `
            <div class="rune-meaning__pos">${posLabel ? posLabel + ' · ' : ''}${this.meaningIndex + 1} / ${total}</div>
            <canvas class="rune-meaning__canvas" width="200" height="300" data-rune-id="${(rune.name || '').toLowerCase()}" data-reversed="${rune.isReversed ? '1' : '0'}"></canvas>
            <div class="rune-meaning__name">${rune.name}（${rune.chineseName}）</div>
            <div class="rune-meaning__orient rune-meaning__orient--${rune.isReversed ? 'reversed' : 'upright'}">${rune.getOrientationText()}</div>
            <div class="rune-meaning__keywords">${kw}</div>
            <div class="rune-meaning__detail">${rune.getDetailedInterpretation()}</div>
        `;
        this._paintRuneCanvases(body);
    }

    /**
     * 將容器內帶 data-rune-id 的 canvas 以 RuneCardRenderer 繪製花邊符石卡
     */
    _paintRuneCanvases(container) {
        if (!container || !window.runeRenderer) return;
        container.querySelectorAll('canvas[data-rune-id]').forEach(c => {
            if (c.dataset.reversed === '1') c.style.transform = 'rotate(180deg)';
            window.runeRenderer.whenReady(() => window.runeRenderer.renderToCanvas(c, c.dataset.runeId));
        });
    }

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
        if (shareBtn) { shareBtn.textContent = '截圖中...'; shareBtn.disabled = true; }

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
                    await navigator.share({ files: [file], title: '盧恩符石占卜結果' });
                } else {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = 'rune-divination.png'; a.click();
                    URL.revokeObjectURL(url);
                    this.ui.showToast('占卜結果圖片已下載！');
                }
            }, 'image/png');
        } catch (err) {
            console.error('截圖失敗', err);
            this.ui.showToast('截圖失敗，請手動截圖');
        } finally {
            if (shareBtn) { shareBtn.textContent = orig; shareBtn.disabled = false; }
        }
    }
}

// 當 DOM 載入完成後初始化應用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new RuneDivinationApp();

    // 將 app 暴露到全局（方便調試）
    window.RuneApp = app;

    console.log('💡 提示：你可以在控制台使用 window.RuneApp 訪問應用實例');
});
