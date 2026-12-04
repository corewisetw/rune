/**
 * 抽屜組件（共用）
 * 管理「全螢幕抽屜 + 列表↔詳情視圖切換 + 返回 + 可選左右翻頁」
 * 由「盧恩符石圖鑑」與「占卜紀錄」等共用，避免重複維護多個抽屜。
 */
class Drawer {
    /**
     * @param {Object} cfg
     * @param {string} cfg.modalId       抽屜 modal 的 id
     * @param {string} cfg.listId        列表容器 id
     * @param {string} cfg.detailId      詳情容器 id
     * @param {Object} cfg.modal         ModalManager 實例
     * @param {string} [cfg.subtitleId]  副標題元素 id
     * @param {string} [cfg.listHint]    列表視圖時的副標題文字
     * @param {Object} [cfg.pager]       可選翻頁：{ prevId, nextId, onNavigate(dir) }
     */
    constructor(cfg) {
        this.modalId = cfg.modalId;
        this.modalEl = document.getElementById(cfg.modalId);
        this.listEl = document.getElementById(cfg.listId);
        this.detailEl = document.getElementById(cfg.detailId);
        this.subtitleEl = cfg.subtitleId ? document.getElementById(cfg.subtitleId) : null;
        this.listHint = cfg.listHint || '';
        this.modal = cfg.modal;
        this.pager = cfg.pager || null;

        // 翻頁按鈕（靜態元素，綁定一次）
        if (this.pager) {
            document.getElementById(this.pager.prevId)
                ?.addEventListener('click', () => this.pager.onNavigate(-1));
            document.getElementById(this.pager.nextId)
                ?.addEventListener('click', () => this.pager.onNavigate(1));
        }
    }

    /** 開啟抽屜（顯示列表視圖） */
    open() {
        this.showList();
        this.modal.show(this.modalId);
    }

    /** 顯示列表視圖 */
    showList() {
        if (this.listEl) this.listEl.style.display = '';
        if (this.detailEl) { this.detailEl.style.display = 'none'; this.detailEl.innerHTML = ''; }
        this.modalEl?.classList.remove('is-detail');
        if (this.subtitleEl) this.subtitleEl.textContent = this.listHint;
        // 回列表時重置滚動位置
        const body = this.modalEl?.querySelector('.modal__body');
        if (body) body.scrollTop = 0;
    }

    /**
     * 顯示詳情視圖
     * @param {string} html   詳情主體 HTML（返回鈕與工具列由 Drawer 自動加上）
     * @param {Object} [opts] { backLabel, subtitle, counter, onBack, rightHint }
     */
    showDetail(html, opts = {}) {
        const { backLabel = t('drawer.back'), subtitle, counter, onBack, rightHint } = opts;
        const counterHtml = (this.pager && counter)
            ? `<span class="drawer__counter">${counter}</span>` : '';
        const rightHintHtml = (!this.pager && rightHint)
            ? `<span class="drawer__time-hint">${rightHint}</span>` : '';

        this.detailEl.innerHTML = `
            <div class="drawer__nav">
                <button class="drawer__back" data-drawer-back>${backLabel}</button>
                ${counterHtml}${rightHintHtml}
            </div>
            ${html}`;

        this.detailEl.querySelector('[data-drawer-back]')
            ?.addEventListener('click', () => (onBack ? onBack() : this.showList()));

        if (this.listEl) this.listEl.style.display = 'none';
        this.detailEl.style.display = 'block';
        this.modalEl?.classList.add('is-detail');
        if (subtitle && this.subtitleEl) this.subtitleEl.textContent = subtitle;

        // 滚動的是 .modal__body（不是整個 content）
        const body = this.modalEl?.querySelector('.modal__body');
        if (body) body.scrollTop = 0;
    }

    /** 詳情視圖是否開啟中（供鍵盤等判斷作用域） */
    isDetailOpen() {
        return !!this.modalEl?.classList.contains('modal--active')
            && !!this.modalEl?.classList.contains('is-detail');
    }
}
