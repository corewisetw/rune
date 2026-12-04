/**
 * UI 管理器（單例模式）
 * 管理所有 UI 相關的操作和狀態
 */
class UIManager {
    constructor() {
        if (UIManager.instance) {
            return UIManager.instance;
        }

        this.currentPage = 'homepage';
        this.elements = this._cacheElements();
        this._rateLimitCountdownTimer = null;

        UIManager.instance = this;
    }

    /**
     * 獲取實例（單例）
     */
    static getInstance() {
        if (!UIManager.instance) {
            UIManager.instance = new UIManager();
        }
        return UIManager.instance;
    }

    /**
     * 緩存 DOM 元素
     */
    _cacheElements() {
        return {
            // 頁面
            homepage: document.getElementById('homepage'),
            drawPage: document.getElementById('drawPage'),
            resultPage: document.getElementById('resultPage'),

            // 導航
            backBtn: document.getElementById('backBtn'),

            // 首頁
            startBtn: document.getElementById('startBtn'),

            // 抽卡頁面
            drawTitle: document.getElementById('drawTitle'),
            drawSubtitle: document.getElementById('drawSubtitle'),
            runesContainer: document.getElementById('runesContainer'),
            selectedCount: document.getElementById('selectedCount'),
            totalCount: document.getElementById('totalCount'),

            // 結果頁面
            resultQuestion: document.getElementById('resultQuestion'),
            selectedRunes: document.getElementById('selectedRunes'),
            interpretationContent: document.getElementById('interpretationContent'),
            loadingIndicator: document.getElementById('loadingIndicator'),

            // 按鈕
            newDivinationBtn: document.getElementById('newDivinationBtn'),
            shareBtn: document.getElementById('shareBtn'),
            navStartBtn: null  // 已移除「開始占卜」navbar 按鈕
        };
    }

    /**
     * 顯示頁面
     */
    showPage(pageName) {
        if (pageName !== 'resultPage') this._clearRateLimitCountdown();

        // 隱藏所有頁面
        this.elements.homepage.style.display = 'none';
        this.elements.drawPage.style.display = 'none';
        this.elements.resultPage.style.display = 'none';

        // 顯示指定頁面（結果頁加淡入動畫）
        const pageElement = this.elements[pageName];
        if (pageElement) {
            if (pageName === 'resultPage') {
                pageElement.style.opacity = '0';
                pageElement.style.display = 'block';
                pageElement.style.transition = 'opacity 0.6s ease';
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    pageElement.style.opacity = '1';
                }));
            } else {
                pageElement.style.transition = '';
                pageElement.style.opacity = '';
                pageElement.style.display = 'block';
            }
            this.currentPage = pageName;
        }

        // 更新返回按鈕
        this.updateBackButton();
    }

    /**
     * 更新返回按鈕顯示
     */
    updateBackButton() {
        const isHome = this.currentPage === 'homepage';
        if (this.elements.backBtn) {
            this.elements.backBtn.style.display = isHome ? 'none' : 'block';
        }
        // 桌面 navbar「開始占卜」首頁時隱藏
        // navStartBtn 已移除，不需更新
    }

    /**
     * 顯示抽卡頁面
     */
    showDrawPage(session) {
        this.showPage('drawPage');

        const typeConfig = session.getTypeConfig();
        this.elements.drawTitle.textContent = t('draw.title', { count: typeConfig.runeCount });
        this.elements.drawSubtitle.textContent = t('draw.subtitle');
        this.elements.totalCount.textContent = typeConfig.runeCount;
        this.updateSelectedCount(0);
    }

    /**
     * 顯示結果頁面
     */
    showResultPage(session) {
        this.showPage('resultPage');

        // 顯示問題（空白則隱藏）
        if (session.question && session.question.trim()) {
            this.elements.resultQuestion.textContent = t('result.question', { question: session.question });
            this.elements.resultQuestion.style.display = '';
        } else {
            this.elements.resultQuestion.style.display = 'none';
        }

        // 判斷是否為 4 張卡片佈局
        const isFourSpread = session.type === 'four-runes';

        // 顯示符石
        this.renderSelectedRunes(session.selectedRunes, isFourSpread);

        // 新展開時清空解讀區並補佔位，避免使用者以為區塊是空的
        if (this.elements.interpretationContent) {
            this.elements.interpretationContent.innerHTML =
                `<p class="interpretation__placeholder">${t('ai.loadingPlaceholder')}</p>`;
        }
    }

    /**
     * 更新已選擇數量
     */
    updateSelectedCount(count) {
        this.elements.selectedCount.textContent = count;
    }

    /**
     * 渲染盧恩符石供選擇
     */
    renderRuneOptions(runes, onSelect) {
        const container = this.elements.runesContainer;
        container.innerHTML = '';

        runes.forEach((rune) => {
            const runeItem = this._createRuneElement(rune, onSelect);
            container.appendChild(runeItem);
        });
    }

    /**
     * 創建符石 DOM 元素
     */
    _createRuneElement(rune, onSelect) {
        const runeItem = document.createElement('div');
        runeItem.className = 'rune-card';
        runeItem.dataset.runeId = rune.id;
        runeItem.innerHTML = `<div class="rune-card__back">ᚱ</div>`;

        runeItem.addEventListener('click', () => onSelect(rune, runeItem));

        return runeItem;
    }

    /**
     * 標記符石為已選擇
     */
    markRuneAsSelected(runeElement) {
        runeElement.classList.add('rune-card--selected');
    }

    /**
     * 取消符石選擇標記
     */
    unmarkRuneAsSelected(runeElement) {
        runeElement.classList.remove('rune-card--selected');
    }

    /**
     * 禁用未選擇的符石
     */
    disableUnselectedRunes() {
        const allRunes = this.elements.runesContainer.querySelectorAll('.rune-card');
        allRunes.forEach(item => {
            if (!item.classList.contains('rune-card--selected')) {
                item.classList.add('rune-card--disabled');
            }
        });
    }

    /**
     * 啟用所有符石
     */
    enableAllRunes() {
        const allRunes = this.elements.runesContainer.querySelectorAll('.rune-card');
        allRunes.forEach(item => item.classList.remove('rune-card--disabled'));
    }

    /**
     * 渲染選中的符石（結果頁面）
     */
    renderSelectedRunes(runes, isFourSpread = false) {
        const container = this.elements.selectedRunes;
        container.innerHTML = '';

        // 如果是 4 張卡片佈局，添加特殊 class
        if (isFourSpread) {
            container.classList.add('selected-runes--four-spread');
        } else {
            container.classList.remove('selected-runes--four-spread');
        }

        runes.forEach(rune => {
            const runeDiv = this._createSelectedRuneElement(rune, isFourSpread);
            container.appendChild(runeDiv);
        });
    }

    /**
     * 創建選中的符石元素（結果顯示）
     */
    _createSelectedRuneElement(rune, isFourSpread = false) {
        const runeDiv = document.createElement('div');
        runeDiv.className = 'result-rune';

        // 如果是 4 張卡片佈局，添加位置 class
        if (isFourSpread && rune.position) {
            runeDiv.classList.add(`result-rune--position-${rune.position}`);
        }

        // 位置意義對照
        const positionMeanings = {
            top: t('position.overall'), left: t('position.past'),
            center: t('position.present'), right: t('position.future'),
        };

        const positionLabel = isFourSpread && rune.position
            ? positionMeanings[rune.position] || getPositionLabel(rune.position) || rune.position
            : getPositionLabel(rune.position) || rune.position || '';

        // ── 分層疊圖卡片結構 ──
        const assets = window.runeStoneAssets;
        const runeId = (rune.name || '').toLowerCase();

        const slot = document.createElement('div');
        slot.className = 'rune-card-slot';
        slot.dataset.runeId = runeId;
        if (rune.isReversed) slot.dataset.reversed = '1';

        // ── 群組容器：canvas + 圖層在同一座標系，viewport 變化時一起動 ──
        const group = document.createElement('div');
        group.className = 'rune-card-slot__group';

        // 翻牌動畫 canvas（CardGoldenRiseCanvas 在此繪製卡背→金光浮現→符石）
        const canvas = document.createElement('canvas');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = 400, ch = Math.round(400 * 1192 / 800); // 400×596
        canvas.width  = cw * dpr;
        canvas.height = ch * dpr;
        canvas.className = 'rune-card-slot__canvas';
        canvas.dataset.runeId = runeId;
        if (rune.isReversed) canvas.dataset.reversed = '1';

        // ResizeObserver：翻牌動畫期間若 viewport 變化，同步更新 bitmap 尺寸
        // （翻牌完成後 canvas 會被隱藏，趣後 CSS front face 接手，不再需要重繪）
        if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver(entries => {
                const entry = entries[0];
                if (!entry || canvas.style.visibility === 'hidden') return;
                const { width, height } = entry.contentRect;
                if (width < 1 || height < 1) return;
                const newDpr = Math.min(window.devicePixelRatio || 1, 2);
                const newW = Math.round(width  * newDpr);
                const newH = Math.round(height * newDpr);
                if (newW === canvas.width && newH === canvas.height) return;
                // 翻牌完成前更新 bitmap（動畫結束後 canvas 已隱藏，不再進入）
                canvas.width  = newW;
                canvas.height = newH;
                const flipInst = canvas._flipCard;
                if (flipInst && !flipInst.isAnimating) flipInst.render(0);
            });
            ro.observe(canvas);
        }

        // 翻牌完成後展示的分層 img（初始隐藏）
        const frontFace = document.createElement('div');
        frontFace.className = 'rune-card-slot__front';

        const bgImg = new Image();
        bgImg.src = assets?.getCardBgUrl() || 'assets/card-bg/card-front-bg-prosperity-soft.webp';
        bgImg.alt = '';
        bgImg.className = 'rune-card-bg';

        const stoneImg = new Image();
        stoneImg.src = assets?.getFrontUrl(runeId) || '';
        stoneImg.alt = getRuneDisplayName(rune);
        stoneImg.className = 'rune-card-stone' + (rune.isReversed ? ' is-reversed' : '');

        frontFace.appendChild(bgImg);
        frontFace.appendChild(stoneImg);
        group.appendChild(canvas);
        group.appendChild(frontFace);
        slot.appendChild(group);
        runeDiv.appendChild(slot);
        const info = document.createElement('div');
        info.innerHTML = `
            ${positionLabel ? `<div class="result-rune__position">${positionLabel}</div>` : ''}
            <div class="result-rune__meaning">${getRuneDisplayName(rune)} - ${rune.getOrientationText()}</div>
        `;
        while (info.firstChild) runeDiv.appendChild(info.firstChild);

        // 頂部符石加連接小點，視覺連結下方三張
        if (isFourSpread && rune.position === 'top') {
            const dot = document.createElement('div');
            dot.className = 'result-spread__connector-dot';
            dot.textContent = '✦ ✦ ✦';
            runeDiv.appendChild(dot);
        }

        return runeDiv;
    }

    /**
     * 顯示載入指示器
     */
    showLoading() {
        this.elements.loadingIndicator.classList.remove('interpretation__loading--hidden');
    }

    /**
     * 隱藏載入指示器
     */
    hideLoading() {
        this.elements.loadingIndicator.classList.add('interpretation__loading--hidden');
    }

    /**
     * 顯示解讀內容
     */
    showInterpretation(content) {
        this._clearRateLimitCountdown();
        this.elements.interpretationContent.innerHTML = content;
    }

    /**
     * 顯示錯誤訊息
     */
    showError(message) {
        this._clearRateLimitCountdown();
        this.elements.interpretationContent.innerHTML = `
            <div class="error-message">
                <p>⚠️ ${message}</p>
            </div>
        `;
    }

    _clearRateLimitCountdown() {
        if (this._rateLimitCountdownTimer === null) return;
        clearInterval(this._rateLimitCountdownTimer);
        this._rateLimitCountdownTimer = null;
    }

    /**
     * 顯示每日次數上限訊息
     * @param {{ used, remaining, resetsIn }} quota
     * @param {string} [kofiUrl]
     * @param {() => string} [getResetCountdown]
     */
    showRateLimit({ used, remaining, resetsIn }, kofiUrl = '', getResetCountdown = null) {
        this._clearRateLimitCountdown();
        this.hideLoading();
        const kofiBtn = kofiUrl
            ? `<a class="rate-limit__kofi" href="${kofiUrl}" target="_blank" rel="noopener noreferrer">${t('ai.support')}</a>`
            : '';
        this.elements.interpretationContent.innerHTML = `
            <section class="rate-limit" aria-labelledby="rateLimitTitle">
                <div class="rate-limit__heading">
                    <h3 class="rate-limit__title" id="rateLimitTitle">${t('ai.quotaTitle')}</h3>
                </div>
                <p class="rate-limit__usage">
                    ${t('ai.quotaUsage', { used: `<strong>${used}</strong>`, remaining: `<strong>${remaining}</strong>` })}
                </p>
                <p class="rate-limit__reset">
                    <span class="rate-limit__reset-icon" aria-hidden="true">◷</span>
                    ${t('ai.quotaReset', { countdown: `<time class="rate-limit__countdown" data-rate-limit-countdown>${resetsIn}</time>` })}
                </p>
                <div class="rate-limit__actions">
                    ${kofiBtn}
                    <button class="rate-limit__tomorrow" type="button" onclick="location.reload()">${t('ai.tomorrow')}</button>
                </div>
                <p class="rate-limit__note">${t('ai.quotaNote')}</p>
            </section>
        `;

        const countdown = this.elements.interpretationContent.querySelector('[data-rate-limit-countdown]');
        if (!countdown || typeof getResetCountdown !== 'function') return;

        const updateCountdown = () => {
            if (!countdown.isConnected) {
                this._clearRateLimitCountdown();
                return;
            }
            countdown.textContent = getResetCountdown();
        };
        updateCountdown();
        this._rateLimitCountdownTimer = setInterval(updateCountdown, 1000);
    }

    /**
     * 在解讀區顯示靜態解讀 + 統一 AI 閘道區塊（含總體建議、建議與行動）
     * @param {string}     staticHtml        符文固有含義 HTML
     * @param {string}     kofiUrl
     * @param {()=>string} getResetCountdown
     */
    showInlineRateLimit(staticHtml, kofiUrl, getResetCountdown) {
        this._clearRateLimitCountdown();
        this.hideLoading();

        const IC = {
            lock:   '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
            clock:  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
            coffee: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/></svg>',
        };
        const kofiBtn = kofiUrl
            ? '<a class="interp-ai-gate__kofi" href="' + kofiUrl + '" target="_blank" rel="noopener noreferrer">' + IC.coffee + ' ' + t('ai.support') + '</a>'
            : '';

        this.elements.interpretationContent.innerHTML = staticHtml + '<div class="interp-ai-gate"><div class="interp-ai-gate__header">' + IC.lock + '<span>' + t('ai.inlineHeader') + '</span></div><div class="interp-ai-gate__meta">' + IC.clock + t('ai.inlineReset', { countdown: '<time class="interp-ai-gate__countdown" data-rate-limit-countdown></time>' }) + kofiBtn + '</div></div>';

        const countdown = this.elements.interpretationContent.querySelector('[data-rate-limit-countdown]');
        if (!countdown || typeof getResetCountdown !== 'function') return;
        const update = () => {
            if (!countdown.isConnected) { this._clearRateLimitCountdown(); return; }
            countdown.textContent = getResetCountdown();
        };
        update();
        this._rateLimitCountdownTimer = setInterval(update, 1000);
    }
    /**
     * 打字機效果顯示文字
     */
    async typeWriter(element, html, speed = 10) {
        // 簡化版本：直接顯示
        element.innerHTML = html;

        // 如果需要真正的打字機效果，可以實現逐字顯示
        // 這裡為了用戶體驗，直接顯示完整內容
    }

    /**
     * 顯示成功訊息（Toast）
     */
    showToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * 滾動到頂部
     */
    scrollToTop(smooth = true) {
        window.scrollTo({
            top: 0,
            behavior: smooth ? 'smooth' : 'auto'
        });
    }

    /**
     * 滾動到元素
     */
    scrollToElement(element, offset = 0) {
        const y = element.getBoundingClientRect().top + window.pageYOffset + offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }
}
