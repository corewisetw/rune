/**
 * 粒子系統 - 點擊爆炸效果
 * 用於創建華麗的點擊回饋動畫
 */
class ParticleSystem {
    constructor(options = {}) {
        this.particles = [];
        this.colors = options.colors || ['#d4af37', '#ffd700', '#ffaa00', '#ff8800'];
        this.particleCount = options.particleCount || 20;
        this.particleSize = options.particleSize || { min: 4, max: 8 };
        this.velocity = options.velocity || { min: 50, max: 150 };
        this.duration = options.duration || { min: 600, max: 1000 };
        this.gravity = options.gravity !== undefined ? options.gravity : 0.5;
    }

    /**
     * 創建粒子爆炸效果
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {number} count - 粒子數量（可選）
     */
    explode(x, y, count = this.particleCount) {
        for (let i = 0; i < count; i++) {
            this.createParticle(x, y);
        }
    }

    /**
     * 創建單一粒子
     * @param {number} x - 起始 X 座標
     * @param {number} y - 起始 Y 座標
     */
    createParticle(x, y) {
        const particle = document.createElement('div');
        particle.className = 'particle-fx';
        
        // 隨機顏色
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        // 隨機大小
        const size = this.particleSize.min + Math.random() * (this.particleSize.max - this.particleSize.min);
        
        // 隨機形狀（圓形、方形、菱形）
        const shapes = ['circle', 'square', 'diamond'];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        
        // 設定樣式
        particle.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            pointer-events: none;
            z-index: 9999;
            ${shape === 'circle' ? 'border-radius: 50%;' : ''}
            ${shape === 'diamond' ? 'transform: rotate(45deg);' : ''}
            box-shadow: 0 0 ${size * 2}px ${color};
        `;
        
        document.body.appendChild(particle);
        
        // 動畫參數
        const angle = Math.random() * Math.PI * 2; // 360度隨機方向
        const velocity = this.velocity.min + Math.random() * (this.velocity.max - this.velocity.min);
        const duration = this.duration.min + Math.random() * (this.duration.max - this.duration.min);
        
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        // 使用 Web Animations API（高性能）
        const animation = particle.animate([
            {
                transform: `translate(0, 0) scale(1) rotate(0deg)`,
                opacity: 1
            },
            {
                transform: `translate(${vx}px, ${vy + this.gravity * duration}px) scale(0) rotate(${360 * Math.random()}deg)`,
                opacity: 0
            }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0, .9, .57, 1)', // 快速開始，慢慢結束
            fill: 'forwards'
        });
        
        // 動畫結束後移除元素
        animation.onfinish = () => particle.remove();
    }

    /**
     * 為元素添加點擊爆炸效果
     * @param {string} selector - CSS 選擇器
     * @param {number} particleCount - 粒子數量（可選）
     */
    attachTo(selector, particleCount = this.particleCount) {
        document.addEventListener('click', (e) => {
            const target = e.target.closest(selector);
            if (target) {
                this.explode(e.clientX, e.clientY, particleCount);
            }
        });
    }

    /**
     * 創建追蹤滑鼠的粒子軌跡（可選）
     */
    createTrail() {
        let lastTime = 0;
        const throttle = 50; // 每 50ms 創建一次粒子
        
        document.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastTime < throttle) return;
            lastTime = now;
            
            // 創建小型粒子
            const particle = document.createElement('div');
            const size = 2 + Math.random() * 3;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            
            particle.style.cssText = `
                position: fixed;
                left: ${e.clientX}px;
                top: ${e.clientY}px;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                border-radius: 50%;
                pointer-events: none;
                z-index: 9998;
                opacity: 0.8;
            `;
            
            document.body.appendChild(particle);
            
            // 淡出動畫
            particle.animate([
                { opacity: 0.8, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(0)' }
            ], {
                duration: 500,
                easing: 'ease-out'
            }).onfinish = () => particle.remove();
        });
    }
}

// 匯出到全域（如果需要）
if (typeof window !== 'undefined') {
    window.ParticleSystem = ParticleSystem;
}

// 匯出為模組（如果使用模組系統）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticleSystem;
}
