/**
 * RateLimiter — 前端每日占卜次數管理
 *
 * 儲存於 localStorage，每日零時自動重置。
 * 這是第一層 UI/一般使用者防護；使用者可清除 localStorage，不能取代後端限制。
 * 第二層 IP 限制由 examples/server.example.js 的 /api/interpret middleware 提供。
 */
class RateLimiter {
    constructor({
        dailyLimit = globalThis.RUNE_CONFIG?.usageLimits?.dailyFreeInterpretations,
        storageKey = globalThis.RUNE_CONFIG?.usageLimits?.storageKey,
    } = {}) {
        if (!Number.isInteger(dailyLimit) || dailyLimit < 1 || !storageKey) {
            throw new Error('RateLimiter requires usageLimits from js/config/app-config.js');
        }
        this.dailyLimit = dailyLimit;
        this.storageKey = storageKey;
    }

    // ── 取得今天的日期字串（YYYY-MM-DD，以本地時區）────────────────────
    _today() {
        return new Date().toLocaleDateString('sv-SE'); // 'sv-SE' locale → ISO 格式
    }

    // ── 讀取今日紀錄 ────────────────────────────────────────────────────
    _load() {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) return { date: this._today(), count: 0 };
            const data = JSON.parse(raw);
            // 若是昨天或更早的紀錄，直接重置
            if (data.date !== this._today()) return { date: this._today(), count: 0 };
            return data;
        } catch {
            return { date: this._today(), count: 0 };
        }
    }

    // ── 儲存紀錄 ────────────────────────────────────────────────────────
    _save(data) {
        try { localStorage.setItem(this.storageKey, JSON.stringify(data)); } catch {}
    }

    // ── 今日已使用次數 ──────────────────────────────────────────────────
    getUsed() {
        return this._load().count;
    }

    // ── 今日剩餘次數 ────────────────────────────────────────────────────
    getRemaining() {
        return Math.max(0, this.dailyLimit - this.getUsed());
    }

    // ── 是否已達上限 ────────────────────────────────────────────────────
    isExceeded() {
        return this.getUsed() >= this.dailyLimit;
    }

    // ── 消耗一次（占卜前呼叫）──────────────────────────────────────────
    consume() {
        const data = this._load();
        data.count += 1;
        this._save(data);
    }

    // ── 距離明天零時還有多少時間（格式化字串）──────────────────────────
    getResetCountdown() {
        const now      = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const totalSeconds = Math.max(0, Math.ceil((tomorrow - now) / 1000));
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${h} 小時 ${m} 分鐘 ${s} 秒`;
    }

    // ── 狀態摘要（for debug）───────────────────────────────────────────
    getStatus() {
        return {
            used:      this.getUsed(),
            remaining: this.getRemaining(),
            limit:     this.dailyLimit,
            exceeded:  this.isExceeded(),
            resetsIn:  this.getResetCountdown(),
        };
    }
}

if (typeof window !== 'undefined') window.RateLimiter = RateLimiter;
if (typeof module !== 'undefined' && module.exports) module.exports = RateLimiter;
