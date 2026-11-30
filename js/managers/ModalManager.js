/**
 * 模態框管理器（單例模式）
 * 管理所有模態框的顯示和隱藏
 */
class ModalManager {
    constructor() {
        if (ModalManager.instance) {
            return ModalManager.instance;
        }
        
        this.activeModal = null;
        this.modals = this._cacheModals();
        this._bindEvents();
        
        ModalManager.instance = this;
    }

    /**
     * 獲取實例（單例）
     */
    static getInstance() {
        if (!ModalManager.instance) {
            ModalManager.instance = new ModalManager();
        }
        return ModalManager.instance;
    }

    /**
     * 緩存所有模態框
     */
    _cacheModals() {
        return {
            typeModal: document.getElementById('typeModal'),
            questionModal: document.getElementById('questionModal')
        };
    }

    /**
     * 綁定關閉按鈕事件
     */
    _bindEvents() {
        // 綁定所有關閉按鈕
        document.querySelectorAll('.modal__close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hide(modal.id);
                }
            });
        });

        // 點擊模態框外部關閉
        Object.values(this.modals).forEach(modal => {
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        this.hide(modal.id);
                    }
                });
            }
        });

        // ESC 鍵關閉
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.hide(this.activeModal);
            }
        });
    }

    /**
     * 顯示模態框
     */
    show(modalId) {
        const modal = this.modals[modalId] || document.getElementById(modalId);
        
        if (modal) {
            modal.classList.add('modal--active');
            this.activeModal = modalId;
            document.body.style.overflow = 'hidden';
            
            // 觸發顯示事件
            this._triggerEvent(modalId, 'show');
        }
    }

    /**
     * 隱藏模態框
     */
    hide(modalId) {
        const modal = this.modals[modalId] || document.getElementById(modalId);
        
        if (modal) {
            modal.classList.remove('modal--active');
            this.activeModal = null;
            document.body.style.overflow = '';
            
            // 觸發隱藏事件
            this._triggerEvent(modalId, 'hide');
        }
    }

    /**
     * 切換模態框
     */
    toggle(modalId) {
        const modal = this.modals[modalId] || document.getElementById(modalId);
        
        if (modal && modal.classList.contains('modal--active')) {
            this.hide(modalId);
        } else {
            this.show(modalId);
        }
    }

    /**
     * 隱藏所有模態框
     */
    hideAll() {
        Object.keys(this.modals).forEach(modalId => {
            this.hide(modalId);
        });
    }

    /**
     * 檢查模態框是否顯示
     */
    isShowing(modalId) {
        const modal = this.modals[modalId] || document.getElementById(modalId);
        return modal ? modal.classList.contains('modal--active') : false;
    }

    /**
     * 觸發自定義事件
     */
    _triggerEvent(modalId, eventType) {
        const event = new CustomEvent(`modal:${eventType}`, {
            detail: { modalId }
        });
        document.dispatchEvent(event);
    }

    /**
     * 監聽模態框事件
     */
    on(eventType, callback) {
        document.addEventListener(`modal:${eventType}`, callback);
    }

    /**
     * 移除事件監聽
     */
    off(eventType, callback) {
        document.removeEventListener(`modal:${eventType}`, callback);
    }
}
