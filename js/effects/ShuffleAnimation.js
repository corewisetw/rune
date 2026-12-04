/**
 * 洗牌動畫效果
 * 顯示卡片洗牌的視覺效果
 */
class ShuffleAnimation {
    constructor(options = {}) {
        this.container = options.container || document.body;
        this.cardCount = options.cardCount || 25; // 25張符石卡片
        this.duration = options.duration || 3000; // 3秒
        this.onComplete = options.onComplete || (() => {});
        
        this.cards = [];
        this.timers = []; // 儲存所有 timer
        this.isAnimating = false;
    }

    /**
     * 開始洗牌動畫
     */
    start() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.createCards();
        this.animate();
        
        // 動畫完成後清理
        const completeTimer = setTimeout(() => {
            this.complete();
        }, this.duration);
        this.timers.push(completeTimer);
    }

    /**
     * 創建卡片元素
     */
    createCards() {
        // 創建容器
        this.wrapper = document.createElement('div');
        this.wrapper.className = 'shuffle-animation';
        this.wrapper.innerHTML = `
            <div class="shuffle-animation__title">${t('shuffle.title')}</div>
            <div class="shuffle-animation__cards" id="shuffleCards"></div>
        `;
        
        this.container.appendChild(this.wrapper);
        
        const cardsContainer = this.wrapper.querySelector('#shuffleCards');
        if (!cardsContainer) {
            console.error('無法找到卡片容器');
            this.cleanup();
            this.onComplete();
            return;
        }
        
        // 創建多張卡片
        for (let i = 0; i < this.cardCount; i++) {
            const card = document.createElement('div');
            card.className = 'shuffle-card';
            
            // 卡片背面（暫時用簡單樣式，用戶會補充）
            card.innerHTML = `
                <div class="shuffle-card__back">
                    <div class="shuffle-card__pattern">ᚠ</div>
                </div>
            `;
            
            // 隨機初始位置
            const x = Math.random() * 60 - 30; // -30 到 30
            const y = Math.random() * 40 - 20; // -20 到 20
            const rotation = Math.random() * 20 - 10; // -10 到 10
            
            card.style.setProperty('--initial-x', `${x}px`);
            card.style.setProperty('--initial-y', `${y}px`);
            card.style.setProperty('--initial-rotate', `${rotation}deg`);
            card.style.setProperty('--delay', `${i * 0.03}s`);
            
            cardsContainer.appendChild(card);
            this.cards.push(card);
        }
    }

    /**
     * 執行洗牌動畫
     */
    animate() {
        // 添加動畫類別
        const activeTimer = setTimeout(() => {
            this.wrapper.classList.add('shuffle-animation--active');
        }, 100);
        this.timers.push(activeTimer);
        
        // 卡片飛舞效果
        this.cards.forEach((card, index) => {
            const delay = index * 50;
            
            const flyTimer = setTimeout(() => {
                card.classList.add('shuffle-card--flying');
                
                // 隨機飛行路徑
                const angle = Math.random() * Math.PI * 2;
                const distance = 100 + Math.random() * 100;
                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;
                const rotation = Math.random() * 360;
                
                card.style.transform = `
                    translate(${x}px, ${y}px) 
                    rotate(${rotation}deg)
                    scale(0.8)
                `;
            }, delay);
            this.timers.push(flyTimer);
            
            // 卡片歸位
            const returnTimer = setTimeout(() => {
                card.style.transform = 'translate(0, 0) rotate(0deg) scale(1)';
            }, delay + 1500);
            this.timers.push(returnTimer);
        });
    }

    /**
     * 完成動畫
     */
    complete() {
        if (!this.wrapper) return;
        
        this.wrapper.classList.add('shuffle-animation--complete');
        
        const cleanupTimer = setTimeout(() => {
            this.cleanup();
            this.onComplete();
        }, 500);
        this.timers.push(cleanupTimer);
    }

    /**
     * 清理
     */
    cleanup() {
        // 清除所有 timer
        this.timers.forEach(timer => clearTimeout(timer));
        this.timers = [];
        
        // 移除 DOM
        if (this.wrapper && this.wrapper.parentNode) {
            this.wrapper.parentNode.removeChild(this.wrapper);
        }
        
        this.cards = [];
        this.isAnimating = false;
    }
}

// 匯出到全域
if (typeof window !== 'undefined') {
    window.ShuffleAnimation = ShuffleAnimation;
}
