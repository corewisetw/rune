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
        this.elements.drawTitle.textContent = `請選擇 ${typeConfig.runeCount} 個符石`;
        this.elements.drawSubtitle.textContent = '靜心，讓直覺引導你的選擇';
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
            this.elements.resultQuestion.textContent = `問題：${session.question}`;
            this.elements.resultQuestion.style.display = '';
        } else {
            this.elements.resultQuestion.style.display = 'none';
        }
        
        // 判斷是否為 4 張卡片佈局
        const isFourSpread = session.type === 'four-runes';
        
        // 顯示符石
        this.renderSelectedRunes(session.selectedRunes, isFourSpread);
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
        const positionMeanings = window.POSITION_MEANINGS || { top: '總體建議', left: '過去影響', center: '當下狀況', right: '未來趨勢' };
        
        const positionLabel = isFourSpread && rune.position 
            ? positionMeanings[rune.position] || rune.position
            : rune.position || '';
        
        // RuneCardRenderer 畫花邊符石卡（canvas）
        const card = document.createElement('div');
        card.className = 'result-rune-card';
        // 逆位加橘紅光環，與正位金色光環區分
        if (rune.isReversed) card.classList.add('result-rune-card--reversed');
        const canvas = document.createElement('canvas');
        // canvas 解析度依螢幕縮放（配合 CSS clamp(90px,15vw,200px)×1.5）
        const _cw = Math.round(Math.min(Math.max(90, window.innerWidth * 0.15), 200));
        canvas.width = _cw * 2;   // ×2 高解析
        canvas.height = _cw * 3;
        canvas.className = 'result-rune-card__canvas';
        const runeId = (rune.name || '').toLowerCase();
        canvas.dataset.runeId = runeId;
        if (rune.isReversed) {
            canvas.dataset.reversed = '1';
            // [fix] 建立時就立即旋轉，卡背第一幀就是逆位，不等 setTimeout 再轉就沒有閃變
            canvas.style.transform = 'rotate(180deg)';
            canvas.style.transformOrigin = 'center';
        }
        card.appendChild(canvas);
        // 有翻牌特效時不預畫正面：翻牌動畫會先顯示背面石頭、再渰變為正面，自己負責繪製
        const hasFlipEffect = typeof CardGoldenRiseCanvas !== 'undefined'
            || typeof CardMistRevealCanvas !== 'undefined';
        if (window.runeStoneAssets && !hasFlipEffect) {
            // 無翻牌機制：直接畫出符石正面
            window.runeStoneAssets.drawRuneToCanvas(canvas, runeId);
        } else if (!window.runeStoneAssets && window.runeRenderer && !hasFlipEffect) {
            // 回退：舊版 Canvas 符石渲染器（同樣不預畫）
            window.runeRenderer.whenReady(() => window.runeRenderer.renderToCanvas(canvas, runeId));
        } else if (!window.runeStoneAssets && !window.runeRenderer) {
            // 回退：無渲染器時用符號文字
            canvas.replaceWith(Object.assign(document.createElement('div'), {
                className: 'result-rune-card__symbol', textContent: rune.symbol
            }));
        }
        // hasFlipEffect=true 且有 runeStoneAssets 時：留白等翻牌動畫載入背面石頭

        runeDiv.appendChild(card);
        const info = document.createElement('div');
        info.innerHTML = `
            ${positionLabel ? `<div class="result-rune__position">${positionLabel}</div>` : ''}
            <div class="result-rune__meaning">${rune.chineseName} - ${rune.getOrientationText()}</div>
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
        this.elements.interpretationContent.innerHTML = content;
    }

    /**
     * 顯示錯誤訊息
     */
    showError(message) {
        this.elements.interpretationContent.innerHTML = `
            <div class="error-message">
                <p>⚠️ ${message}</p>
            </div>
        `;
    }

    /**
     * 顯示每日次數上限訊息
     * @param {{ used, limit, resetsIn }} quota
     * @param {string} [kofiUrl]
     */
    showRateLimit({ used, limit, resetsIn }, kofiUrl = '') {
        this.hideLoading();
        const kofiBtn = kofiUrl
            ? `<a class="rate-limit__kofi" href="${kofiUrl}" target="_blank" rel="noopener">☕ 贊助解鎖更多次數</a>`
            : '';
        this.elements.interpretationContent.innerHTML = `
            <div class="rate-limit">
                <div class="rate-limit__icon">🔮</div>
                <h3 class="rate-limit__title">今日免費占卜次數已用完</h3>
                <p class="rate-limit__sub">
                    每日提供 <strong>${limit}</strong> 次免費 AI 解讀，今天已使用 <strong>${used}</strong> 次。
                </p>
                <p class="rate-limit__reset">⏰ 將於 <strong>${resetsIn}</strong> 後重置</p>
                <div class="rate-limit__actions">
                    ${kofiBtn}
                    <button class="rate-limit__tomorrow" onclick="location.reload()">
                        明天再來
                    </button>
                </div>
                <p class="rate-limit__note">
                    贊助我們能讓這個服務持續免費運行 ✨
                </p>
            </div>
        `;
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
