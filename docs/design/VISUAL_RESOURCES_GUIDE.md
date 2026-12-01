# 🎨 視覺資源完整指南

## 📋 目錄

1. [背景設計](#1-背景設計)
2. [符石美學（圖案設計）](#2-符石美學圖案設計)
3. [點擊互動動畫](#3-點擊互動動畫)

---

## 1. 背景設計

### 🎯 目標效果

**塔羅網站的背景**：
- 深邃漸層（深藍黑 → 純黑）
- 星空閃爍動畫
- 多層次效果

**我們要做的**：
- 漸層背景 ✅
- CSS 星空 ✅
- 可選：動態星空 Canvas

---

### 🆓 免費資源來源

#### 選項 1：純 CSS 實現（推薦）⭐

**優點**：
- ✅ 完全免費
- ✅ 載入快速
- ✅ 易於調整
- ✅ 無版權問題

**實作**：見下方程式碼

---

#### 選項 2：背景圖片

**免費圖庫**：

1. **Unsplash** (https://unsplash.com)
   - 搜尋關鍵字：`space`, `stars`, `night sky`, `galaxy`, `nebula`
   - 推薦：深色星空圖
   - 授權：免費商用

2. **Pexels** (https://pexels.com)
   - 搜尋：`starry sky`, `universe`, `cosmic`
   - 高解析度免費下載

3. **Pixabay** (https://pixabay.com)
   - 搜尋：`星空`, `宇宙`, `night sky`
   - CC0 授權

**使用方式**：
```css
body {
    background: 
        linear-gradient(135deg, rgba(10,14,39,0.9), rgba(0,0,0,0.95)),
        url('背景圖片.jpg') center/cover fixed;
}
```

---

#### 選項 3：Gemini 生成背景

**Prompt（深色星空背景）**：
```
Create a mystical starry night sky background for a rune divination website.

Style requirements:
- Deep dark gradient from midnight blue (#0a0e27) to pure black (#000000)
- Scattered twinkling stars in various sizes
- Subtle nebula clouds in dark purple and deep blue
- Mysterious and spiritual atmosphere
- Minimal and elegant design
- 1920x1080 resolution
- Dark tone (80% black, 20% subtle colors)

Style: Digital art, mystical, minimalist
Mood: Mysterious, calm, spiritual
Color palette: Deep blues, purples, blacks, with tiny white stars
```

**中文版 Prompt**：
```
為盧恩符石占卜網站創建一個神秘的星空背景

風格要求：
- 深色漸層：從午夜藍 (#0a0e27) 到純黑 (#000000)
- 散布的閃爍星星（大小不一）
- 微妙的星雲雲霧（深紫色和深藍色）
- 神秘靈性的氛圍
- 簡約優雅的設計
- 1920x1080 解析度
- 深色調為主（80% 黑色，20% 細微色彩）

風格：數位藝術、神秘、極簡
氛圍：神秘、平靜、靈性
色彩：深藍、紫色、黑色，點綴微小白星
```

---

#### 選項 4：Gradient 工具

**免費漸層生成器**：

1. **CSS Gradient** (https://cssgradient.io)
   - 視覺化調整漸層
   - 一鍵複製 CSS

2. **uiGradients** (https://uigradients.com)
   - 預設漸層配色
   - 推薦：Midnight City, Dark Ocean

3. **WebGradients** (https://webgradients.com)
   - 180+ 預設漸層
   - 一鍵下載 CSS

**推薦配色**：
```css
/* 深邃藍黑 */
background: linear-gradient(135deg, #0a0e27 0%, #000000 100%);

/* 神秘紫黑 */
background: linear-gradient(135deg, #1a0a2e 0%, #000000 100%);

/* 深海藍 */
background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
```

---

### 💻 實作程式碼（純 CSS，推薦）

#### 方案 A：漸層 + CSS 星空（最簡單）⭐

**檔案**：`css/base/starry-background.css`

```css
/* ===== 星空背景效果 ===== */

/* 1. 深邃漸層背景 */
body {
    background: linear-gradient(
        135deg,
        #0a0e27 0%,      /* 深藍 */
        #1a1a2e 25%,     /* 深紫藍 */
        #000000 100%     /* 純黑 */
    );
    background-attachment: fixed;
    min-height: 100vh;
}

/* 2. 星星圖層 1（大星星，遠景） */
body::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        /* 20 個星星分布 */
        radial-gradient(2px 2px at 20% 30%, white, transparent),
        radial-gradient(2px 2px at 60% 70%, white, transparent),
        radial-gradient(2px 2px at 50% 50%, white, transparent),
        radial-gradient(1px 1px at 80% 10%, white, transparent),
        radial-gradient(2px 2px at 90% 60%, white, transparent),
        radial-gradient(1px 1px at 33% 90%, white, transparent),
        radial-gradient(2px 2px at 15% 80%, white, transparent),
        radial-gradient(1px 1px at 40% 20%, white, transparent),
        radial-gradient(2px 2px at 70% 40%, white, transparent),
        radial-gradient(1px 1px at 25% 60%, white, transparent),
        radial-gradient(2px 2px at 85% 85%, white, transparent),
        radial-gradient(1px 1px at 10% 50%, white, transparent),
        radial-gradient(2px 2px at 95% 25%, white, transparent),
        radial-gradient(1px 1px at 45% 85%, white, transparent),
        radial-gradient(2px 2px at 65% 15%, white, transparent),
        radial-gradient(1px 1px at 30% 35%, white, transparent),
        radial-gradient(2px 2px at 75% 65%, white, transparent),
        radial-gradient(1px 1px at 55% 75%, white, transparent),
        radial-gradient(2px 2px at 12% 25%, white, transparent),
        radial-gradient(1px 1px at 88% 45%, white, transparent);
    background-size: 200% 200%;
    background-position: 0% 0%;
    animation: stars-move 60s linear infinite;
    opacity: 0.6;
    z-index: -2;
    pointer-events: none;
}

/* 3. 星星圖層 2（小星星，近景） */
body::after {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        /* 15 個小星星 */
        radial-gradient(1px 1px at 25% 45%, rgba(255,255,255,0.8), transparent),
        radial-gradient(1px 1px at 75% 25%, rgba(255,255,255,0.6), transparent),
        radial-gradient(1px 1px at 85% 85%, rgba(255,255,255,0.7), transparent),
        radial-gradient(1px 1px at 10% 65%, rgba(255,255,255,0.5), transparent),
        radial-gradient(1px 1px at 55% 95%, rgba(255,255,255,0.6), transparent),
        radial-gradient(1px 1px at 95% 55%, rgba(255,255,255,0.4), transparent),
        radial-gradient(1px 1px at 35% 15%, rgba(255,255,255,0.7), transparent),
        radial-gradient(1px 1px at 65% 75%, rgba(255,255,255,0.5), transparent),
        radial-gradient(1px 1px at 15% 35%, rgba(255,255,255,0.6), transparent),
        radial-gradient(1px 1px at 45% 55%, rgba(255,255,255,0.4), transparent),
        radial-gradient(1px 1px at 92% 12%, rgba(255,255,255,0.7), transparent),
        radial-gradient(1px 1px at 22% 82%, rgba(255,255,255,0.5), transparent),
        radial-gradient(1px 1px at 68% 38%, rgba(255,255,255,0.6), transparent),
        radial-gradient(1px 1px at 38% 68%, rgba(255,255,255,0.4), transparent),
        radial-gradient(1px 1px at 82% 92%, rgba(255,255,255,0.5), transparent);
    background-size: 220% 220%;
    background-position: 50% 50%;
    animation: stars-move 90s linear infinite reverse;
    opacity: 0.4;
    z-index: -1;
    pointer-events: none;
}

/* 4. 星星移動動畫 */
@keyframes stars-move {
    0% { 
        background-position: 0% 0%; 
    }
    100% { 
        background-position: 100% 100%; 
    }
}

/* 5. 閃爍星星（特殊效果，JavaScript 添加） */
.twinkle-star {
    position: fixed;
    width: 3px;
    height: 3px;
    background: white;
    border-radius: 50%;
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);
    animation: twinkle 3s ease-in-out infinite;
    z-index: -1;
    pointer-events: none;
}

@keyframes twinkle {
    0%, 100% { 
        opacity: 0.3; 
        transform: scale(1); 
    }
    50% { 
        opacity: 1; 
        transform: scale(1.5); 
    }
}

/* 6. 響應式調整 */
@media (max-width: 768px) {
    body::before,
    body::after {
        animation-duration: 120s, 180s; /* 移動更慢 */
    }
}
```

**JavaScript（添加閃爍星星）**：

```javascript
// 在 app-main.js 的 init() 中添加
function createTwinkleStars(count = 15) {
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
    }
}

// 頁面載入時創建星星
window.addEventListener('DOMContentLoaded', () => {
    createTwinkleStars(15);
});
```

---

#### 方案 B：Canvas 動態星空（進階）

**檔案**：`js/effects/StarryBackground.js`

```javascript
/**
 * Canvas 動態星空背景
 */
class StarryBackground {
    constructor(containerId = 'starry-canvas') {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            // 自動創建 canvas
            this.canvas = document.createElement('canvas');
            this.canvas.id = containerId;
            this.canvas.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
                pointer-events: none;
            `;
            document.body.prepend(this.canvas);
        } else {
            this.canvas = this.container;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.stars = [];
        this.shootingStars = [];
        
        this.resize();
        this.createStars(200);
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createStars(count) {
        this.stars = [];
        for (let i = 0; i < count; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 1.5,
                opacity: Math.random(),
                twinkleSpeed: Math.random() * 0.02,
                twinkleDirection: Math.random() > 0.5 ? 1 : -1
            });
        }
    }
    
    drawStars() {
        this.stars.forEach(star => {
            // 閃爍效果
            star.opacity += star.twinkleSpeed * star.twinkleDirection;
            if (star.opacity > 1 || star.opacity < 0.2) {
                star.twinkleDirection *= -1;
            }
            
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            this.ctx.shadowBlur = 5;
            this.ctx.shadowColor = `rgba(255, 255, 255, ${star.opacity})`;
            this.ctx.fill();
        });
    }
    
    createShootingStar() {
        if (Math.random() > 0.98) { // 2% 機率
            this.shootingStars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height / 2,
                length: Math.random() * 80 + 20,
                speed: Math.random() * 10 + 5,
                opacity: 1
            });
        }
    }
    
    drawShootingStars() {
        this.shootingStars = this.shootingStars.filter(star => {
            star.x += star.speed;
            star.y += star.speed * 0.5;
            star.opacity -= 0.02;
            
            if (star.opacity > 0) {
                this.ctx.beginPath();
                this.ctx.moveTo(star.x, star.y);
                this.ctx.lineTo(star.x - star.length, star.y - star.length * 0.5);
                this.ctx.strokeStyle = `rgba(255, 255, 255, ${star.opacity})`;
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
                return true;
            }
            return false;
        });
    }
    
    animate() {
        // 漸層背景
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#0a0e27');
        gradient.addColorStop(0.5, '#1a1a2e');
        gradient.addColorStop(1, '#000000');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 繪製星星
        this.drawStars();
        
        // 流星
        this.createShootingStar();
        this.drawShootingStars();
        
        requestAnimationFrame(() => this.animate());
    }
}

// 匯出
window.StarryBackground = StarryBackground;
```

**使用方式**：
```html
<!-- 在 index.html body 開頭 -->
<canvas id="starry-canvas"></canvas>

<!-- 在最後的 script 中 -->
<script>
    // 啟動星空背景
    const starryBg = new StarryBackground();
</script>
```

---

### 📦 安裝方式

#### 方案 A（推薦）：

1. 複製 `starry-background.css` 程式碼
2. 創建檔案 `css/base/starry-background.css`
3. 在 `css/main.css` 中引入：
   ```css
   @import 'base/starry-background.css';
   ```
4. 在 `app-main.js` 中添加 JavaScript 程式碼
5. 完成！

#### 方案 B：

1. 創建 `js/effects/StarryBackground.js`
2. 在 `index.html` 中引入：
   ```html
   <script src="js/effects/StarryBackground.js"></script>
   ```
3. 啟動星空背景（見上方使用方式）

---

## 2. 符石美學（圖案設計）

### 🎯 目標效果

為 25 個盧恩符石設計獨特的圖案，像塔羅牌一樣精美。

---

### 🎨 設計風格選擇

#### 選項 1：北歐神話插畫風 ⭐（推薦）

**特色**：
- 每個符石有專屬圖案
- 結合符文 + 主題圖像
- 神秘、古老、手繪感

**範例**：
- Fehu（財富）：金幣、牛角、寶藏
- Uruz（力量）：野牛、肌肉、岩石
- Thurisaz（保護）：雷神之錘、城門

---

#### 選項 2：極簡幾何風

**特色**：
- 符文 + 幾何圖案
- 現代、簡約、易識別

**範例**：
- 大符文字符在中央
- 周圍幾何裝飾（圓圈、三角、線條）
- 漸層色彩

---

#### 選項 3：混合風（實用）⭐

**特色**：
- 保留符文字符（識別性）
- 添加裝飾元素（美觀度）
- 中等複雜度（易實現）

---

### 🤖 Gemini 生成 Prompts

我為你準備了 **25 個符石的完整 Prompts**！

#### 通用設定（所有符石共用）

```
Art style: Norse mythology inspired, mystical tarot card design
Format: Vertical card ratio 2:3 (400x600px)
Background: Dark gradient (deep brown to black)
Border: Golden ornate Norse knotwork border
Main element: Large centered rune symbol with supporting imagery
Color palette: Gold, dark brown, deep blue, white accents
Mood: Mysterious, ancient, spiritual
Detail level: Medium-high (readable at card size)
```

---

#### 25 個符石 Prompts

**1. Fehu (ᚠ) - 財富**
```
Create a mystical rune card for Fehu (ᚠ - Wealth/Cattle).

Main elements:
- Large golden Fehu rune symbol (ᚠ) in the center
- Illustrated cattle/bull head with golden horns
- Scattered gold coins and treasures
- Wheat stalks representing abundance
- Norse knotwork border in gold

Background: Dark brown gradient with subtle sparkles
Colors: Gold, amber, dark brown
Symbols: Prosperity, abundance, cattle
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**2. Uruz (ᚢ) - 力量**
```
Create a mystical rune card for Uruz (ᚢ - Strength/Aurochs).

Main elements:
- Large Uruz rune symbol (ᚢ) in white/silver
- Powerful aurochs (wild ox) silhouette
- Rocky mountains in background
- Lightning or energy aura
- Strength symbols (muscle, storm)

Background: Dark gray to black gradient
Colors: Silver, steel blue, dark gray
Symbols: Raw power, endurance, primal strength
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**3. Thurisaz (ᚦ) - 保護**
```
Create a mystical rune card for Thurisaz (ᚦ - Thor's Hammer/Giant).

Main elements:
- Large Thurisaz rune (ᚦ) with lightning effect
- Mjölnir (Thor's hammer) crossed with thorns
- Protective barrier or shield symbols
- Storm clouds and lightning bolts
- Sharp geometric protection symbols

Background: Stormy dark blue gradient
Colors: Electric blue, steel gray, gold accents
Symbols: Protection, defense, Thor's power
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**4. Ansuz (ᚨ) - 智慧**
```
Create a mystical rune card for Ansuz (ᚨ - Odin/Divine Wisdom).

Main elements:
- Large Ansuz rune (ᚨ) in glowing gold
- Odin's ravens (Huginn and Muninn) flying
- Open ancient book or runes scattered
- Eye of Odin symbol
- Feather quill and wisdom symbols

Background: Deep purple to black gradient
Colors: Gold, purple, mystical blue
Symbols: Knowledge, communication, divine inspiration
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**5. Raidho (ᚱ) - 旅程**
```
Create a mystical rune card for Raidho (ᚱ - Journey/Wagon).

Main elements:
- Large Raidho rune (ᚱ) as a path/road
- Viking longship or wagon wheel
- Winding path through mountains
- Compass rose or directional symbols
- Movement lines and journey markers

Background: Twilight gradient (deep blue to black)
Colors: Blue, gold path, silver accents
Symbols: Travel, movement, life journey
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**6. Kenaz (ᚲ) - 火炬**
```
Create a mystical rune card for Kenaz (ᚲ - Torch/Light).

Main elements:
- Large Kenaz rune (ᚲ) with flame effect
- Burning torch illuminating darkness
- Creative spark or lightbulb moment
- Fire circles and illumination rays
- Artistic/creative symbols

Background: Black with warm orange glow
Colors: Orange, yellow flames, gold
Symbols: Knowledge, creativity, illumination
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**7. Gebo (ᚷ) - 禮物**
```
Create a mystical rune card for Gebo (ᚷ - Gift/Partnership).

Main elements:
- Large Gebo rune (ᚷ) as an X/cross symbol
- Two hands clasping in partnership
- Gift box with golden ribbon
- Heart or union symbols
- Balanced scales or yin-yang

Background: Warm gradient (burgundy to black)
Colors: Gold, red, warm tones
Symbols: Gift, partnership, balance, exchange
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**8. Wunjo (ᚹ) - 喜悅**
```
Create a mystical rune card for Wunjo (ᚹ - Joy/Happiness).

Main elements:
- Large Wunjo rune (ᚹ) with radiant light
- Sunrise or rainbow imagery
- Smiling sun face or joyful symbols
- Flowers blooming, birds flying
- Celebration and harmony symbols

Background: Bright gradient (golden to deep blue)
Colors: Bright gold, sky blue, warm yellows
Symbols: Joy, success, harmony, well-being
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**9. Hagalaz (ᚺ) - 破壞**
```
Create a mystical rune card for Hagalaz (ᚺ - Hail/Disruption).

Main elements:
- Large Hagalaz rune (ᚺ) with icy crystals
- Hailstorm or ice shards falling
- Cracked ice or broken patterns
- Storm clouds and chaos symbols
- Transformation through destruction

Background: Icy blue-gray gradient
Colors: Ice blue, white, steel gray
Symbols: Disruption, natural forces, transformation
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**10. Nauthiz (ᚾ) - 需求**
```
Create a mystical rune card for Nauthiz (ᚾ - Need/Necessity).

Main elements:
- Large Nauthiz rune (ᚾ) with tension lines
- Two sticks creating friction/fire
- Chains or bonds being tested
- Survival symbols (embers, tools)
- Constraint and necessity imagery

Background: Dark gradient with struggle theme
Colors: Deep red, charcoal, orange embers
Symbols: Need, resistance, friction, survival
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**11. Isa (ᛁ) - 冰**
```
Create a mystical rune card for Isa (ᛁ - Ice/Stillness).

Main elements:
- Large Isa rune (ᛁ) as an ice column
- Frozen landscape or icicles
- Still water frozen solid
- Crystal formations
- Meditation and stillness symbols

Background: Pale blue to black gradient
Colors: Ice blue, white, pale cyan
Symbols: Stillness, focus, frozen state
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**12. Jera (ᛃ) - 豐收**
```
Create a mystical rune card for Jera (ᛃ - Year/Harvest).

Main elements:
- Large Jera rune (ᛃ) showing cycle/seasons
- Wheat sheaves and harvest imagery
- Circular calendar or seasonal wheel
- Growing plants and ripe fruits
- Abundance and cycle symbols

Background: Warm earthy gradient (amber to brown)
Colors: Golden yellow, earth tones, green
Symbols: Harvest, cycles, rewards, patience
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**13. Eihwaz (ᛇ) - 紫杉**
```
Create a mystical rune card for Eihwaz (ᛇ - Yew Tree/Defense).

Main elements:
- Large Eihwaz rune (ᛇ) as tree trunk
- Ancient yew tree with deep roots
- Bow and arrow (made from yew)
- Life and death duality symbols
- Protective barrier around tree

Background: Forest green to black gradient
Colors: Deep green, brown, silver
Symbols: Endurance, protection, duality
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**14. Perthro (ᛈ) - 命運**
```
Create a mystical rune card for Perthro (ᛈ - Fate/Mystery).

Main elements:
- Large Perthro rune (ᛈ) as a cup/vessel
- Dice cup spilling runes
- Mysterious veiled figure
- Thread of fate or web of wyrd
- Hidden knowledge symbols

Background: Deep purple mystery gradient
Colors: Purple, mystical blue, silver
Symbols: Fate, mystery, hidden knowledge
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**15. Algiz (ᛉ) - 保護**
```
Create a mystical rune card for Algiz (ᛉ - Elk/Protection).

Main elements:
- Large Algiz rune (ᛉ) as antlers reaching up
- Elk with magnificent antlers
- Protective shield or aegishjalmur symbol
- Upward reaching hands in prayer
- Divine protection rays

Background: Silver-blue gradient
Colors: Silver, white, celestial blue
Symbols: Protection, higher power, divine connection
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**16. Sowilo (ᛋ) - 太陽**
```
Create a mystical rune card for Sowilo (ᛋ - Sun/Victory).

Main elements:
- Large Sowilo rune (ᛋ) as lightning bolt
- Radiant sun with powerful rays
- Victory wreath or crown
- Lightning and solar power symbols
- Triumphant energy

Background: Bright yellow-orange gradient
Colors: Brilliant gold, orange, white light
Symbols: Sun, victory, success, life force
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**17. Tiwaz (ᛏ) - 戰士**
```
Create a mystical rune card for Tiwaz (ᛏ - Tyr/Warrior).

Main elements:
- Large Tiwaz rune (ᛏ) as upward arrow/spear
- Sword pointing upward
- Warrior's helmet or shield
- Justice scales balanced
- Honor and courage symbols

Background: Steel blue to black gradient
Colors: Steel, silver, warrior blue
Symbols: Justice, honor, sacrifice, warrior spirit
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**18. Berkano (ᛒ) - 成長**
```
Create a mystical rune card for Berkano (ᛒ - Birch/Growth).

Main elements:
- Large Berkano rune (ᛒ) resembling breasts/nurture
- Birch tree with new leaves
- Pregnant woman or mother figure
- Seeds sprouting into plants
- Nurturing and growth symbols

Background: Spring green gradient
Colors: Soft green, pink, earth tones
Symbols: Birth, growth, nurturing, new beginnings
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**19. Ehwaz (ᛖ) - 馬**
```
Create a mystical rune card for Ehwaz (ᛖ - Horse/Movement).

Main elements:
- Large Ehwaz rune (ᛖ) as two horses
- Two horses in harmonious movement
- Rider and horse partnership
- Movement lines and progress symbols
- Trust and cooperation imagery

Background: Dynamic blue gradient
Colors: Blue, white, silver
Symbols: Partnership, movement, trust, progress
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**20. Mannaz (ᛗ) - 人類**
```
Create a mystical rune card for Mannaz (ᛗ - Humanity/Self).

Main elements:
- Large Mannaz rune (ᛗ) as human figure
- Two figures supporting each other (M shape)
- Mirror or reflection symbol
- Community circle or hands joined
- Self-awareness and connection symbols

Background: Warm human gradient (amber to brown)
Colors: Warm earth tones, gold, copper
Symbols: Humanity, cooperation, self-knowledge
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**21. Laguz (ᛚ) - 水**
```
Create a mystical rune card for Laguz (ᛚ - Water/Flow).

Main elements:
- Large Laguz rune (ᛚ) as flowing water
- Ocean waves or waterfall
- Fish swimming or water ripples
- Moon controlling tides
- Emotional and intuitive symbols

Background: Deep ocean blue gradient
Colors: Blue, aqua, silver moonlight
Symbols: Water, emotions, intuition, flow
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**22. Ingwaz (ᛝ) - 豐饒**
```
Create a mystical rune card for Ingwaz (ᛝ - Fertility/Completion).

Main elements:
- Large Ingwaz rune (ᛝ) as DNA/seed symbol
- Seed of life sacred geometry
- Pregnant belly or sprouting seed
- Completion mandala
- Fertility and growth symbols

Background: Vibrant green-gold gradient
Colors: Fertile green, gold, life colors
Symbols: Fertility, potential, completion, gestation
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**23. Dagaz (ᛞ) - 黎明**
```
Create a mystical rune card for Dagaz (ᛞ - Day/Breakthrough).

Main elements:
- Large Dagaz rune (ᛞ) as infinity/balance
- Sunrise breaking through darkness
- Light and dark balanced (yin-yang)
- Butterfly emerging from cocoon
- Transformation and breakthrough symbols

Background: Dawn gradient (dark to bright)
Colors: Sunrise orange, yellow, blue sky
Symbols: Breakthrough, transformation, new day
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**24. Othala (ᛟ) - 傳承**
```
Create a mystical rune card for Othala (ᛟ - Heritage/Home).

Main elements:
- Large Othala rune (ᛟ) as ancestral home
- Ancient family home or castle
- Family tree with deep roots
- Heirloom treasures and artifacts
- Ancestral spirits or legacy symbols

Background: Warm heritage gradient (copper to brown)
Colors: Earth tones, copper, ancestral gold
Symbols: Heritage, home, ancestry, legacy
Style: Norse mythology tarot card
Size: 400x600px vertical
```

**25. Wyrd (◯) - 空白符石/命運**
```
Create a mystical rune card for Wyrd (Blank Rune - Fate/Unknown).

Main elements:
- Large empty circle (◯) with mystical glow
- Web of Wyrd (all runes interconnected)
- Cosmic void or starfield
- Question mark made of stars
- Mystery and infinite possibility symbols

Background: Deep space gradient (purple-black)
Colors: Cosmic purple, starlight white, void black
Symbols: Unknown, fate, all possibilities, void
Style: Norse mythology tarot card
Size: 400x600px vertical
```

---

### 📋 批次生成建議

**步驟 1**：先生成 5 個測試
- Fehu, Uruz, Thurisaz, Ansuz, Raidho

**步驟 2**：確認風格後批次生成
- 每次生成 5 個
- 保持風格一致性

**步驟 3**：後製調整
- 統一尺寸：400x600px
- 統一格式：PNG（透明背景）或 JPG
- 命名規則：`rune-01-fehu.png`

---

### 🎨 替代方案（如果 Gemini 效果不理想）

#### 選項 1：簡化版 CSS 圖案

用 CSS 創建裝飾：
```css
.rune-card__decoration {
    position: absolute;
    inset: 0;
    background: 
        radial-gradient(circle at 50% 20%, rgba(212,175,55,0.1), transparent 50%),
        repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(212,175,55,0.05) 10px, rgba(212,175,55,0.05) 20px);
    pointer-events: none;
}
```

#### 選項 2：Freepik 免費素材

搜尋關鍵字：
- Norse rune symbols
- Viking symbols
- Nordic mythology icons

---

## 3. 點擊互動動畫

### 🎯 目標效果

**塔羅網站的點擊效果**：
- 粒子爆炸飛散
- 卡片翻轉動畫
- 閃光效果
- 音效回饋（可選）

---

### 💻 完整實作程式碼

#### 效果 1：金色粒子爆炸 ⭐⭐⭐⭐⭐

**檔案**：`js/effects/ParticleSystem.js`

```javascript
/**
 * 粒子系統 - 點擊爆炸效果
 */
class ParticleSystem {
    constructor(options = {}) {
        this.particles = [];
        this.colors = options.colors || ['#d4af37', '#ffd700', '#ff6b00', '#ff4500'];
        this.particleCount = options.particleCount || 20;
        this.particleSize = options.particleSize || { min: 4, max: 8 };
        this.velocity = options.velocity || { min: 50, max: 150 };
        this.duration = options.duration || { min: 600, max: 1000 };
        this.gravity = options.gravity !== undefined ? options.gravity : 0.5;
    }

    /**
     * 創建粒子爆炸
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
        const angle = Math.random() * Math.PI * 2;
        const velocity = this.velocity.min + Math.random() * (this.velocity.max - this.velocity.min);
        const duration = this.duration.min + Math.random() * (this.duration.max - this.duration.min);
        
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        // Web Animations API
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
            easing: 'cubic-bezier(0, .9, .57, 1)',
            fill: 'forwards'
        });
        
        animation.onfinish = () => particle.remove();
    }

    /**
     * 為元素添加點擊爆炸效果
     * @param {string} selector - CSS 選擇器
     * @param {number} particleCount - 粒子數量
     */
    attachTo(selector, particleCount = this.particleCount) {
        document.addEventListener('click', (e) => {
            const target = e.target.closest(selector);
            if (target) {
                this.explode(e.clientX, e.clientY, particleCount);
            }
        });
    }
}

// 匯出
window.ParticleSystem = ParticleSystem;
```

---

#### 效果 2：卡片翻轉動畫 ⭐⭐⭐⭐

**CSS**：
```css
/* ===== 卡片翻轉效果 ===== */

.rune-card {
    position: relative;
    transform-style: preserve-3d;
    transition: transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.rune-card.flipping {
    animation: flip-card 0.6s ease-in-out;
}

@keyframes flip-card {
    0% {
        transform: rotateY(0deg) scale(1);
    }
    50% {
        transform: rotateY(90deg) scale(1.1);
    }
    100% {
        transform: rotateY(180deg) scale(1);
    }
}

/* 卡片正反面 */
.rune-card__front,
.rune-card__back {
    backface-visibility: hidden;
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
}

.rune-card__back {
    transform: rotateY(180deg);
}

.rune-card.flipped {
    transform: rotateY(180deg);
}
```

**JavaScript**：
```javascript
/**
 * 卡片翻轉效果
 */
function flipCard(cardElement) {
    // 添加翻轉動畫 class
    cardElement.classList.add('flipping');
    
    // 動畫結束後移除 class 並標記為已翻轉
    setTimeout(() => {
        cardElement.classList.remove('flipping');
        cardElement.classList.add('flipped');
    }, 600);
}

// 使用範例
document.querySelectorAll('.rune-card').forEach(card => {
    card.addEventListener('click', function() {
        if (!this.classList.contains('flipped')) {
            flipCard(this);
        }
    });
});
```

---

#### 效果 3：閃光特效 ⭐⭐⭐

**CSS**：
```css
/* ===== 閃光效果 ===== */

@keyframes flash-effect {
    0%, 100% {
        opacity: 0;
        transform: scale(0.8);
    }
    50% {
        opacity: 1;
        transform: scale(1.5);
    }
}

.flash-overlay {
    position: fixed;
    pointer-events: none;
    z-index: 9998;
    animation: flash-effect 0.5s ease-out;
}
```

**JavaScript**：
```javascript
/**
 * 閃光效果
 */
function createFlash(x, y, color = '#ffd700') {
    const flash = document.createElement('div');
    flash.className = 'flash-overlay';
    flash.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: 100px;
        height: 100px;
        margin-left: -50px;
        margin-top: -50px;
        background: radial-gradient(circle, ${color}, transparent);
        border-radius: 50%;
    `;
    
    document.body.appendChild(flash);
    
    setTimeout(() => flash.remove(), 500);
}
```

---

#### 效果 4：漣漪波動 ⭐⭐⭐⭐

**CSS**：
```css
/* ===== 漣漪效果 ===== */

@keyframes ripple {
    0% {
        transform: scale(0);
        opacity: 1;
    }
    100% {
        transform: scale(4);
        opacity: 0;
    }
}

.ripple-effect {
    position: absolute;
    border-radius: 50%;
    background: rgba(212, 175, 55, 0.5);
    pointer-events: none;
    animation: ripple 0.6s ease-out;
}
```

**JavaScript**：
```javascript
/**
 * 漣漪效果
 */
function createRipple(element, e) {
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

// 使用
document.querySelectorAll('.rune-card').forEach(card => {
    card.addEventListener('click', function(e) {
        createRipple(this, e);
    });
});
```

---

#### 效果 5：綜合互動系統 ⭐⭐⭐⭐⭐（推薦）

**檔案**：`js/effects/InteractionEffects.js`

```javascript
/**
 * 綜合互動效果系統
 */
class InteractionEffects {
    constructor() {
        this.particleSystem = new ParticleSystem({
            colors: ['#d4af37', '#ffd700', '#ffaa00', '#ff8800'],
            particleCount: 25,
            particleSize: { min: 3, max: 7 },
            velocity: { min: 60, max: 120 },
            duration: { min: 500, max: 900 }
        });
    }

    /**
     * 完整的卡片點擊效果
     * @param {HTMLElement} card - 卡片元素
     * @param {Event} event - 點擊事件
     */
    cardClick(card, event) {
        // 1. 粒子爆炸
        this.particleSystem.explode(event.clientX, event.clientY, 30);
        
        // 2. 閃光效果
        this.createFlash(event.clientX, event.clientY);
        
        // 3. 漣漪效果
        this.createRipple(card, event);
        
        // 4. 卡片脈動
        this.cardPulse(card);
        
        // 5. 聲音（如果有）
        this.playSound('cardClick');
    }

    /**
     * 卡片 Hover 效果
     * @param {HTMLElement} card - 卡片元素
     */
    cardHover(card) {
        // 添加發光效果
        card.style.boxShadow = `
            0 20px 60px rgba(0, 0, 0, 0.8),
            0 0 50px rgba(212, 175, 55, 0.7),
            inset 0 0 40px rgba(255, 255, 255, 0.15)
        `;
        
        // 聲音
        this.playSound('cardHover');
    }

    /**
     * 卡片離開效果
     * @param {HTMLElement} card - 卡片元素
     */
    cardLeave(card) {
        card.style.boxShadow = '';
    }

    /**
     * 卡片脈動動畫
     */
    cardPulse(card) {
        card.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.05)' },
            { transform: 'scale(1)' }
        ], {
            duration: 300,
            easing: 'ease-out'
        });
    }

    /**
     * 閃光效果
     */
    createFlash(x, y) {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 100px;
            height: 100px;
            margin-left: -50px;
            margin-top: -50px;
            background: radial-gradient(circle, rgba(255, 215, 0, 0.8), transparent);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9998;
        `;
        
        document.body.appendChild(flash);
        
        flash.animate([
            { opacity: 0, transform: 'scale(0.5)' },
            { opacity: 1, transform: 'scale(1.5)' },
            { opacity: 0, transform: 'scale(2)' }
        ], {
            duration: 500,
            easing: 'ease-out'
        }).onfinish = () => flash.remove();
    }

    /**
     * 漣漪效果
     */
    createRipple(element, event) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: rgba(212, 175, 55, 0.5);
            pointer-events: none;
        `;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        ripple.animate([
            { transform: 'scale(0)', opacity: 1 },
            { transform: 'scale(4)', opacity: 0 }
        ], {
            duration: 600,
            easing: 'ease-out'
        }).onfinish = () => ripple.remove();
    }

    /**
     * 播放音效
     */
    playSound(soundName) {
        // 如果有音效系統，在這裡播放
        if (window.soundManager) {
            window.soundManager.play(soundName);
        }
    }

    /**
     * 自動附加到所有符石卡片
     */
    attachToCards(selector = '.rune-card') {
        document.addEventListener('click', (e) => {
            const card = e.target.closest(selector);
            if (card) {
                this.cardClick(card, e);
            }
        });

        document.addEventListener('mouseenter', (e) => {
            const card = e.target.closest(selector);
            if (card) {
                this.cardHover(card);
            }
        }, true);

        document.addEventListener('mouseleave', (e) => {
            const card = e.target.closest(selector);
            if (card) {
                this.cardLeave(card);
            }
        }, true);
    }
}

// 匯出
window.InteractionEffects = InteractionEffects;
```

---

### 📦 完整安裝步驟

#### 步驟 1：創建檔案

```bash
rune-divination/
├── js/
│   └── effects/
│       ├── ParticleSystem.js          # 粒子系統
│       └── InteractionEffects.js      # 綜合互動效果
```

#### 步驟 2：在 `index.html` 中引入

```html
<!-- 在其他 script 之前 -->
<script src="js/effects/ParticleSystem.js"></script>
<script src="js/effects/InteractionEffects.js"></script>
```

#### 步驟 3：啟動效果

在 `js/app-main.js` 的 `init()` 方法中添加：

```javascript
init() {
    // ... 現有程式碼 ...
    
    // 啟動互動效果
    this.interactionEffects = new InteractionEffects();
    this.interactionEffects.attachToCards('.rune-card');
    this.interactionEffects.attachToCards('.type-card');
    
    console.log('✨ 互動效果已啟動');
}
```

#### 步驟 4：測試

1. 開啟網站
2. 點擊任何符石卡片
3. 應該看到：
   - ✨ 粒子爆炸飛散
   - 💫 閃光效果
   - 🌊 漣漪波動
   - 📈 卡片脈動

---

### 🎵 音效系統（可選）

**檔案**：`js/managers/SoundManager.js`

```javascript
/**
 * 音效管理器
 */
class SoundManager {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        this.volume = 0.3;
    }

    /**
     * 預載音效
     */
    async preload(soundFiles) {
        for (const [name, path] of Object.entries(soundFiles)) {
            try {
                const audio = new Audio(path);
                audio.volume = this.volume;
                audio.preload = 'auto';
                this.sounds[name] = audio;
            } catch (e) {
                console.warn(`無法載入音效: ${name}`, e);
            }
        }
    }

    /**
     * 播放音效
     */
    play(soundName) {
        if (!this.enabled || !this.sounds[soundName]) return;
        
        const sound = this.sounds[soundName].cloneNode();
        sound.volume = this.volume;
        sound.play().catch(() => {
            // 忽略自動播放錯誤
        });
    }

    /**
     * 切換音效
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    /**
     * 設定音量
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }
}

// 匯出
window.SoundManager = SoundManager;
```

**使用方式**：

```javascript
// 在 app-main.js 中
this.soundManager = new SoundManager();

// 預載音效（如果有音效檔案）
this.soundManager.preload({
    cardHover: 'assets/sounds/hover.mp3',
    cardClick: 'assets/sounds/click.mp3',
    cardFlip: 'assets/sounds/flip.mp3'
});

// 在 InteractionEffects 中使用
window.soundManager = this.soundManager;
```

---

## 📦 總結與快速開始

### 🎯 推薦實施順序

#### 第 1 天（1 小時）：背景

1. 複製 `starry-background.css`（方案 A）
2. 添加到專案
3. 測試效果

**成果**：星空背景 ✨

---

#### 第 2 天（2-4 小時）：符石圖案

**選項 A：Gemini 生成**
1. 使用提供的 25 個 Prompts
2. 每次生成 5 個
3. 保存為 `assets/runes/rune-01-fehu.png`

**選項 B：簡化 CSS**
1. 使用 CSS 裝飾
2. 增強符文字符

**成果**：25 張精美符石圖案 🎴

---

#### 第 3 天（1 小時）：互動動畫

1. 複製 `ParticleSystem.js`
2. 複製 `InteractionEffects.js`
3. 在 `app-main.js` 中啟動
4. 測試點擊效果

**成果**：完整互動特效 ✨🎆💫

---

### 📂 所有程式碼已準備好

| 功能 | 檔案 | 狀態 |
|------|------|------|
| 星空背景 | `css/base/starry-background.css` | ✅ 完整 |
| 粒子系統 | `js/effects/ParticleSystem.js` | ✅ 完整 |
| 互動效果 | `js/effects/InteractionEffects.js` | ✅ 完整 |
| 音效管理 | `js/managers/SoundManager.js` | ✅ 完整 |
| 符石 Prompts | 25 個完整 Prompts | ✅ 完整 |

---

### 🎁 額外資源

**免費工具**：
- CSS Gradient: https://cssgradient.io
- Unsplash: https://unsplash.com
- Pexels: https://pexels.com
- Pixabay: https://pixabay.com
- Freepik: https://freepik.com
- Freesound: https://freesound.org

**Gemini**：
- 25 個完整 Prompts（見上方）
- 建議批次生成（每次 5 個）
- 格式：400x600px PNG

---

## 🚀 開始實作！

1. **今天**：實作星空背景（1 小時）
2. **明天**：生成符石圖案（2-4 小時）
3. **後天**：添加互動動畫（1 小時）

**3 天後，你的網站將媲美塔羅網站！** 🎉🔮✨

---

**所有資源與程式碼都在這份指南中！** 📦💎⚡
