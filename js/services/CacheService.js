/**
 * 快取服務
 * 管理占卜紀錄的儲存、讀取和清理
 */
class CacheService {
    constructor() {
        this.STORAGE_KEY = 'rune_divination_cache';
        this.MAX_CACHE_SIZE = 5; // 占卜紀錄只保留最近 5 局
        this.CACHE_EXPIRY_DAYS = 30;
        this.AUTO_CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 小時
        
        // 啟動自動清理
        this.startAutoCleanup();
    }

    /**
     * 儲存占卜記錄
     * @param {Object} session - 占卜會話資料
     * @returns {boolean} 是否成功儲存
     */
    save(session) {
        try {
            const cache = this.load();
            
            // 創建新記錄
            const record = {
                id: this.generateId(),
                timestamp: Date.now(),
                type: session.type || 'three',
                question: session.question || '',
                category: session.category || '',
                selectedRunes: session.selectedRunes || [],
                interpretation: session.interpretation || '',
                isStaticInterp: session.isStaticInterp || false,
                createdAt: new Date().toISOString()
            };
            
            // 添加到快取開頭
            cache.unshift(record);
            
            // 限制快取大小
            if (cache.length > this.MAX_CACHE_SIZE) {
                cache.length = this.MAX_CACHE_SIZE;
            }
            
            // 儲存到 localStorage
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cache));
            
            console.log('✅ 占卜記錄已儲存:', record.id);
            return true;
            
        } catch (error) {
            console.error('❌ 儲存占卜記錄失敗:', error);
            return false;
        }
    }

    /**
     * 更新單筆記錄
     * @param {string} id
     * @param {Object} changes - 要合並的字段
     * @returns {boolean}
     */
    update(id, changes) {
        try {
            const cache = this.load();
            const idx = cache.findIndex(r => r.id === id);
            if (idx === -1) return false;
            cache[idx] = { ...cache[idx], ...changes };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cache));
            return true;
        } catch (e) {
            console.error('❌ 更新記錄失敗:', e);
            return false;
        }
    }

    /**
     * 讀取所有快取記錄
     * @returns {Array} 快取記錄陣列
     */
    load() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('❌ 讀取快取失敗:', error);
            return [];
        }
    }

    /**
     * 根據 ID 獲取單筆記錄
     * @param {string} id - 記錄 ID
     * @returns {Object|null} 記錄物件或 null
     */
    getById(id) {
        const cache = this.load();
        return cache.find(record => record.id === id) || null;
    }

    /**
     * 刪除單筆記錄
     * @param {string} id - 記錄 ID
     * @returns {boolean} 是否成功刪除
     */
    delete(id) {
        try {
            let cache = this.load();
            const originalLength = cache.length;
            
            cache = cache.filter(record => record.id !== id);
            
            if (cache.length < originalLength) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cache));
                console.log('✅ 記錄已刪除:', id);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('❌ 刪除記錄失敗:', error);
            return false;
        }
    }

    /**
     * 清空所有快取
     * @returns {boolean} 是否成功清空
     */
    clear() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            console.log('✅ 快取已清空');
            return true;
        } catch (error) {
            console.error('❌ 清空快取失敗:', error);
            return false;
        }
    }

    /**
     * 清理過期記錄
     * @returns {number} 清理的記錄數量
     */
    cleanup() {
        try {
            let cache = this.load();
            const originalLength = cache.length;
            
            const expiryTime = Date.now() - (this.CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
            
            cache = cache.filter(record => record.timestamp > expiryTime);
            
            if (cache.length < originalLength) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cache));
                const cleaned = originalLength - cache.length;
                console.log(`✅ 已清理 ${cleaned} 筆過期記錄`);
                return cleaned;
            }
            
            return 0;
        } catch (error) {
            console.error('❌ 清理快取失敗:', error);
            return 0;
        }
    }

    /**
     * 啟動自動清理
     */
    startAutoCleanup() {
        // [fix] 防止重複呼叫累積多個 timer
        if (this._cleanupTimer) {
            clearInterval(this._cleanupTimer);
            this._cleanupTimer = null;
        }

        // 立即執行一次清理
        this.cleanup();

        // [perf] 保存 ID 以便 destroy 時可以 clearInterval
        this._cleanupTimer = setInterval(() => {
            this.cleanup();
        }, this.AUTO_CLEANUP_INTERVAL);
        
        console.log('✅ 自動清理已啟動（每 24 小時）');
    }

    /**
     * 停止自動清理定時器
     */
    destroy() {
        if (this._cleanupTimer) {
            clearInterval(this._cleanupTimer); // [perf] 防止記憶體洩漏
            this._cleanupTimer = null;
        }
    }

    /**
     * 獲取快取統計資訊
     * @returns {Object} 統計資訊
     */
    getStats() {
        const cache = this.load();
        
        return {
            total: cache.length,
            maxSize: this.MAX_CACHE_SIZE,
            expiryDays: this.CACHE_EXPIRY_DAYS,
            oldestRecord: cache.length > 0 ? new Date(cache[cache.length - 1].timestamp) : null,
            newestRecord: cache.length > 0 ? new Date(cache[0].timestamp) : null,
            storageSize: new Blob([localStorage.getItem(this.STORAGE_KEY) || '']).size
        };
    }

    /**
     * 匯出快取為 JSON
     * @returns {string} JSON 字串
     */
    export() {
        const cache = this.load();
        return JSON.stringify(cache, null, 2);
    }

    /**
     * 從 JSON 匯入快取
     * @param {string} jsonStr - JSON 字串
     * @returns {boolean} 是否成功匯入
     */
    import(jsonStr) {
        try {
            const data = JSON.parse(jsonStr);
            if (Array.isArray(data)) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
                console.log('✅ 快取已匯入');
                return true;
            }
            return false;
        } catch (error) {
            console.error('❌ 匯入快取失敗:', error);
            return false;
        }
    }

    /**
     * 生成唯一 ID
     * @returns {string} 唯一 ID
     */
    generateId() {
        return `divination_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

// 匯出到全域（向後相容）
if (typeof window !== 'undefined') {
    window.CacheService = CacheService;
    window.CacheManager = CacheService; // 別名，保持相容性
}

// 匯出為模組
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CacheService;
}
