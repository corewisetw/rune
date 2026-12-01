/**
 * 主題管理器（單例模式）
 * 管理深色/淺色主題切換
 */
class ThemeManager {
    constructor() {
        if (ThemeManager.instance) {
            return ThemeManager.instance;
        }
        
        this.STORAGE_KEY = 'rune_theme';
        this.currentTheme = this._loadTheme();
        this._applyTheme(this.currentTheme);
        this._bindEvents();
        
        ThemeManager.instance = this;
    }

    /**
     * 獲取實例（單例）
     */
    static getInstance() {
        if (!ThemeManager.instance) {
            ThemeManager.instance = new ThemeManager();
        }
        return ThemeManager.instance;
    }

    /**
     * 從 localStorage 載入主題
     */
    _loadTheme() {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        return saved || 'dark';
    }

    /**
     * 儲存主題到 localStorage
     */
    _saveTheme(theme) {
        localStorage.setItem(this.STORAGE_KEY, theme);
    }

    /**
     * 應用主題
     */
    _applyTheme(theme) {
        if (theme === 'light') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
        this.currentTheme = theme;
    }

    /**
     * 綁定主題切換按鈕
     */
    _bindEvents() {
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggle());
        }
    }

    /**
     * 切換主題
     */
    toggle() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    /**
     * 設定主題
     */
    setTheme(theme) {
        if (theme !== 'dark' && theme !== 'light') {
            console.warn(`無效的主題: ${theme}`);
            return;
        }
        
        this._applyTheme(theme);
        this._saveTheme(theme);
        
        // 觸發主題變更事件
        this._triggerEvent(theme);
    }

    /**
     * 獲取當前主題
     */
    getTheme() {
        return this.currentTheme;
    }

    /**
     * 檢查是否為深色主題
     */
    isDark() {
        return this.currentTheme === 'dark';
    }

    /**
     * 檢查是否為淺色主題
     */
    isLight() {
        return this.currentTheme === 'light';
    }

    /**
     * 觸發主題變更事件
     */
    _triggerEvent(theme) {
        const event = new CustomEvent('theme:changed', {
            detail: { theme }
        });
        document.dispatchEvent(event);
    }

    /**
     * 監聽主題變更
     */
    onChange(callback) {
        document.addEventListener('theme:changed', callback);
    }

    /**
     * 移除主題變更監聽
     */
    offChange(callback) {
        document.removeEventListener('theme:changed', callback);
    }
}
