/**
 * 特效管理器
 * 管理所有視覺特效的初始化和控制
 */
class EffectsManager {
    constructor() {
        this.particleSystem = null;
        this.twinkleStars = [];
        this.isInitialized = false;
    }

    /**
     * 初始化所有特效
     */
    init() {
        if (this.isInitialized) {
            console.warn('EffectsManager 已經初始化');
            return;
        }

        console.log('🎨 初始化視覺特效系統...');

        // 1. 初始化粒子系統
        this.initParticleSystem();

        // 2. 創建閃爍星星
        this.createTwinkleStars(15);

        // 3. 添加漣漪效果到可點擊元素
        this.initRippleEffect();

        // 4. 標記為已初始化
        this.isInitialized = true;

        console.log('✅ 特效系統初始化完成');
    }

    /**
     * 初始化粒子系統
     */
    initParticleSystem() {
        // 檢查 ParticleSystem 是否可用
        if (typeof ParticleSystem === 'undefined') {
            console.warn('ParticleSystem 未載入');
            return;
        }

        // 創建粒子系統實例
        this.particleSystem = new ParticleSystem({
            colors: ['#d4af37', '#ffd700', '#ffaa00', '#ff8800'],
            particleCount: 25,
            particleSize: { min: 3, max: 7 },
            velocity: { min: 60, max: 120 },
            duration: { min: 500, max: 900 }
        });

        // 立即暴露到全域（在 attachTo 之前）
        window.particleSystem = this.particleSystem;

        // 附加到按鈕
        this.particleSystem.attachTo('.btn', 20);
        this.particleSystem.attachTo('.button', 20);

        // 附加到卡片
        this.particleSystem.attachTo('.card', 30);
        this.particleSystem.attachTo('.rune-card', 30);
        this.particleSystem.attachTo('.type-card', 30);

        console.log('✨ 粒子系統已啟動');
        console.log('   - window.particleSystem:', typeof window.particleSystem);
    }

    /**
     * 創建閃爍星星
     * @param {number} count - 星星數量
     */
    createTwinkleStars(count = 15) {
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.className = 'twinkle-star';
            
            // 隨機位置
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            
            // 隨機大小
            const size = 2 + Math.random() * 2;
            star.style.width = size + 'px';
            star.style.height = size + 'px';
            
            // 隨機動畫延遲
            star.style.animationDelay = Math.random() * 3 + 's';
            
            // 隨機動畫時長
            star.style.animationDuration = (2 + Math.random() * 2) + 's';
            
            document.body.appendChild(star);
            this.twinkleStars.push(star);
        }

        console.log(`✨ 創建了 ${count} 顆閃爍星星`);
    }

    /**
     * 初始化漣漪效果
     */
    initRippleEffect() {
        // 為所有按鈕和卡片添加漣漪效果
        document.addEventListener('click', (e) => {
            const target = e.target.closest('.btn, .button, .card, .rune-card, .type-card');
            if (target && !target.classList.contains('no-ripple')) {
                this.createRipple(target, e);
            }
        });

        console.log('🌊 漣漪效果已啟用');
    }

    /**
     * 創建漣漪效果
     * @param {HTMLElement} element - 目標元素
     * @param {MouseEvent} event - 點擊事件
     */
    createRipple(element, event) {
        // 確保元素有相對定位
        const position = getComputedStyle(element).position;
        if (position !== 'relative' && position !== 'absolute') {
            element.style.position = 'relative';
        }

        // 確保溢出隱藏
        element.style.overflow = 'hidden';

        // 創建漣漪元素
        const ripple = document.createElement('span');
        ripple.className = 'ripple';

        // 計算位置和大小
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        element.appendChild(ripple);

        // 移除漣漪
        setTimeout(() => ripple.remove(), 600);
    }

    /**
     * 清理所有特效
     */
    destroy() {
        // 移除閃爍星星
        this.twinkleStars.forEach(star => star.remove());
        this.twinkleStars = [];

        // 清空粒子系統
        this.particleSystem = null;

        this.isInitialized = false;
        console.log('🧹 特效系統已清理');
    }

    /**
     * 手動觸發粒子爆炸
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {number} count - 粒子數量
     */
    explode(x, y, count = 25) {
        if (this.particleSystem) {
            this.particleSystem.explode(x, y, count);
        }
    }

    /**
     * 為元素添加脈動效果
     * @param {HTMLElement|string} element - 元素或選擇器
     */
    addPulse(element) {
        const el = typeof element === 'string' ? document.querySelector(element) : element;
        if (el) {
            el.classList.add('pulse');
        }
    }

    /**
     * 移除脈動效果
     * @param {HTMLElement|string} element - 元素或選擇器
     */
    removePulse(element) {
        const el = typeof element === 'string' ? document.querySelector(element) : element;
        if (el) {
            el.classList.remove('pulse');
        }
    }

    /**
     * 為元素添加發光旋轉效果
     * @param {HTMLElement|string} element - 元素或選擇器
     */
    addGlowRotate(element) {
        const el = typeof element === 'string' ? document.querySelector(element) : element;
        if (el) {
            el.classList.add('glow-rotate');
        }
    }

    /**
     * 移除發光旋轉效果
     * @param {HTMLElement|string} element - 元素或選擇器
     */
    removeGlowRotate(element) {
        const el = typeof element === 'string' ? document.querySelector(element) : element;
        if (el) {
            el.classList.remove('glow-rotate');
        }
    }
}

// 創建單例
const effectsManager = new EffectsManager();

// 匯出到全域
if (typeof window !== 'undefined') {
    window.EffectsManager = EffectsManager;
    window.effectsManager = effectsManager;
}

// 匯出為模組
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EffectsManager;
}
