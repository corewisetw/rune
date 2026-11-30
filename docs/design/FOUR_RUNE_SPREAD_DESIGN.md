# 🔮 4 陣盧恩占卜 UI/UX 設計

## 📋 設計概要

### 🎯 核心改變

**舊版**（複雜）：
```
選擇類型（1 石/3 石）→ 輸入問題 → 選擇卡片（25 張） → 結果
```

**新版**（簡化）：
```
點擊符石 → 輸入問題 → 直接顯示牌陣（4 張已抽好）
```

---

## 🎴 4 陣牌陣設計

### 牌陣佈局

```
           ┌─────────┐
           │    上    │  ← 整體建議/總覽
           │ Overall │
           └─────────┘
                 │
     ┌───────────┼───────────┐
     │           │           │
┌─────────┐ ┌─────────┐ ┌─────────┐
│    左    │ │    中    │ │    右    │
│   Past   │ │ Present │ │  Future │
│  過去   │ │  現在   │ │  未來   │
└─────────┘ └─────────┘ └─────────┘
```

### 牌位意義

| 位置 | 名稱 | 意義 | 解讀重點 |
|------|------|------|----------|
| **上** | 整體建議 | 整組牌陣的總體建議與指引 | 核心訊息、行動方向 |
| **左** | 過去 | 影響當前情況的過去事件 | 根源、起因、背景 |
| **中** | 現在 | 當前的狀態與挑戰 | 現況、問題、機會 |
| **右** | 未來 | 可能的發展與結果 | 趨勢、潛力、建議 |

---

## 📱 完整 UI/UX 流程設計

### 頁面 1：首頁（吸睛）

#### 🎨 視覺設計

```
┌─────────────────────────────────────┐
│          RuneCast                   │ ← 導航欄
├─────────────────────────────────────┤
│                                     │
│        盧恩符石占卜                   │ ← 標題
│    探索過去、現在、未來的智慧          │ ← 副標題
│                                     │
│           ╔═══════╗                 │
│           ║       ║                 │
│           ║   ᚠ   ║ ← 大型符石（華麗、會動）
│           ║       ║   • 漂浮動畫
│           ╚═══════╝   • 發光效果
│                       • Hover 旋轉
│                                     │
│        點擊符石開始占卜               │ ← 提示文字
│         （閃爍動畫）                 │
│                                     │
│    ────────────────────────         │
│                                     │
│    什麼是 4 陣占卜？                 │
│    • 上位：整體建議與指引            │
│    • 左位：過去的影響                │
│    • 中位：現在的狀態                │
│    • 右位：未來的趨勢                │
│                                     │
└─────────────────────────────────────┘
```

#### ⚡ 互動設計

**符石狀態**：
- **靜止**：漂浮動畫（上下 10px，3s）
- **Hover**：
  - 放大（scale: 1.1）
  - 旋轉（rotateZ: 10deg）
  - 發光增強（box-shadow）
  - 粒子環繞效果
- **點擊**：
  - 粒子爆炸
  - 旋轉 360 度
  - 淡出消失
  - 彈出問題輸入

---

### 頁面 2：問題輸入（模態框）

#### 🎨 視覺設計

```
┌─────────────────────────────────────┐
│                                   × │ ← 關閉按鈕
│                                     │
│         🔮 告訴符石你的問題          │ ← 標題
│                                     │
│   ┌───────────────────────────┐     │
│   │ 選擇類別（可選）             │     │
│   │                           │     │
│   │ [感情] [事業] [財富] [人生]│     │ ← 快速類別
│   └───────────────────────────┘     │
│                                     │
│   ┌───────────────────────────┐     │
│   │ 請輸入你的問題...           │     │ ← 大輸入框
│   │                           │     │
│   │                           │     │
│   │                           │     │
│   └───────────────────────────┘     │
│                                     │
│   [ ✓ ] 不問問題，直接占卜          │ ← 跳過選項
│                                     │
│        ┌─────────────────┐          │
│        │  開始抽取符石    │          │ ← 大按鈕
│        └─────────────────┘          │
│                                     │
│   靜心一念，讓直覺引導你的選擇        │ ← 提示文字
│                                     │
└─────────────────────────────────────┘
```

#### ⚡ 互動設計

**按鈕狀態**：
- **默認**：金色漸層背景
- **Hover**：發光、放大
- **點擊**：
  - 按鈕旋轉消失
  - 整個模態框淡出
  - 轉場動畫（星空粒子飛散）
  - 進入抽卡頁面

---

### 頁面 3：抽卡動畫（華麗）

#### 🎨 視覺設計（分階段）

**階段 1：準備（1 秒）**
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│         符石正在指引你的方向...       │ ← 文字淡入
│                                     │
│            ✨ ✨ ✨                  │ ← 星星聚集
│                                     │
└─────────────────────────────────────┘
```

**階段 2：抽取（4 秒）**
```
┌─────────────────────────────────────┐
│                                     │
│           [🂠]                       │ ← 第 1 張（上位）
│          漂浮飛入                     │   翻轉動畫
│            ↓                        │
│                                     │
│    [🂠]      [🂠]      [🂠]          │ ← 左、中、右
│   依序飛入   依序飛入   依序飛入      │   每張間隔 1 秒
│                                     │
└─────────────────────────────────────┘
```

**階段 3：翻牌（2 秒）**
```
┌─────────────────────────────────────┐
│                                     │
│           [ᚠ]                       │ ← 依序翻開
│         Fehu                        │   翻轉 + 發光
│            ↓                        │
│                                     │
│    [ᚱ]      [ᚦ]      [ᚨ]          │ ← 每張翻開時
│   Raidho   Thurisaz   Ansuz        │   粒子爆炸
│                                     │
└─────────────────────────────────────┘
```

#### ⚡ 動畫細節

**每張卡片的動畫序列**：
1. **飛入**（0.5s）
   - 從屏幕外飛入
   - 旋轉 360 度
   - 位置定位

2. **翻轉**（0.6s）
   - 3D 翻轉（rotateY: 180deg）
   - 發光效果
   - 粒子環繞

3. **穩定**（0.3s）
   - 輕微脈動
   - 陰影變化
   - 完成

**總時長**：約 7 秒（4 張卡 × 1.5s + 準備 1s）

---

### 頁面 4：結果展示（核心）

#### 🎨 視覺設計

```
┌─────────────────────────────────────┐
│  ← RuneCast                    🌙 ☰ │ ← 導航
├─────────────────────────────────────┤
│                                     │
│        你的盧恩符石占卜               │ ← 標題
│       關於：我的感情運勢如何？         │ ← 問題（如有）
│                                     │
│    ┌─────────────────────────┐      │
│    │      ╔═══════╗          │      │
│    │      ║   ᚠ   ║          │      │ ← 上位卡片
│    │      ║ Fehu  ║          │      │   (較大)
│    │      ║ 正位  ║          │      │
│    │      ╚═══════╝          │      │
│    │                         │      │
│    │    整體建議：財富與豐盛   │      │ ← 牌位說明
│    │    這組牌陣顯示...       │      │
│    └─────────────────────────┘      │
│                                     │
│  ┌────────┐ ┌────────┐ ┌────────┐  │
│  │ ╔════╗ │ │ ╔════╗ │ │ ╔════╗ │  │ ← 下方 3 張
│  │ ║ ᚱ  ║ │ │ ║ ᚦ  ║ │ │ ║ ᚨ  ║ │  │   (較小)
│  │ ║Raid║ │ │ ║Thur║ │ │ ║Ansu║ │  │
│  │ ╚════╝ │ │ ╚════╝ │ │ ╚════╝ │  │
│  │        │ │        │ │        │  │
│  │  過去   │ │  現在   │ │  未來   │  │
│  │ 旅程   │ │ 保護   │ │ 智慧   │  │
│  └────────┘ └────────┘ └────────┘  │
│                                     │
│    ────────────────────────         │
│                                     │
│    🤖 AI 綜合解讀                    │ ← AI 解讀區塊
│                                     │
│    根據這組牌陣...                   │
│    （完整解讀文字）                  │
│                                     │
│    ────────────────────────         │
│                                     │
│    詳細牌義                          │
│                                     │
│    【上位 - 整體建議】Fehu (正位)    │
│    財富、豐盛、新的開始...           │
│                                     │
│    【左位 - 過去】Raidho (正位)      │
│    旅程、移動、改變...               │
│                                     │
│    【中位 - 現在】Thurisaz (正位)    │
│    保護、防禦、門檻...               │
│                                     │
│    【右位 - 未來】Ansuz (正位)       │
│    智慧、訊息、溝通...               │
│                                     │
│    ────────────────────────         │
│                                     │
│    [ 再次占卜 ]  [ 分享結果 ]       │ ← 行動按鈕
│                                     │
└─────────────────────────────────────┘
```

#### 📐 佈局比例

**桌面版**（> 1024px）：
- 上位卡片：280x420px
- 下方 3 張：200x300px 每張
- 間距：30px

**平板版**（768px - 1024px）：
- 上位卡片：240x360px
- 下方 3 張：180x270px
- 間距：20px

**手機版**（< 768px）：
- 上位卡片：200x300px
- 下方 3 張：140x210px
- 垂直排列

---

## 💻 完整實作程式碼

### 1. HTML 結構

```html
<!-- 首頁 -->
<div class="page page--active" id="homepage">
    <div class="container">
        <div class="hero">
            <h1 class="hero__title">盧恩符石占卜</h1>
            <p class="hero__subtitle">探索過去、現在、未來的智慧</p>
            
            <!-- 大型符石按鈕 -->
            <div class="rune-stone-trigger" id="runeStone">
                <div class="rune-stone__glow"></div>
                <div class="rune-stone__card">
                    <span class="rune-symbol">ᚠ</span>
                </div>
                <div class="rune-stone__particles"></div>
            </div>
            
            <p class="hero__hint">
                <span class="blink">點擊符石開始占卜</span>
            </p>
        </div>
        
        <!-- 說明區塊 -->
        <div class="info-section">
            <h2>什麼是 4 陣占卜？</h2>
            <div class="spread-layout">
                <div class="spread-layout__diagram">
                    <!-- SVG 牌陣圖示 -->
                </div>
                <ul class="spread-layout__list">
                    <li>🔮 <strong>上位</strong>：整體建議與指引</li>
                    <li>⬅️ <strong>左位</strong>：過去的影響</li>
                    <li>🎯 <strong>中位</strong>：現在的狀態</li>
                    <li>➡️ <strong>右位</strong>：未來的趨勢</li>
                </ul>
            </div>
        </div>
    </div>
</div>

<!-- 問題輸入模態框 -->
<div class="modal" id="questionModal">
    <div class="modal__content">
        <button class="modal__close" id="closeModal">&times;</button>
        
        <div class="modal__header">
            <h2 class="modal__title">🔮 告訴符石你的問題</h2>
        </div>
        
        <div class="modal__body">
            <!-- 快速類別 -->
            <div class="quick-categories">
                <button class="quick-category" data-category="love">💕 感情</button>
                <button class="quick-category" data-category="career">💼 事業</button>
                <button class="quick-category" data-category="wealth">💰 財富</button>
                <button class="quick-category" data-category="life">🌟 人生</button>
            </div>
            
            <!-- 問題輸入 -->
            <div class="form-group">
                <textarea 
                    id="questionInput" 
                    class="form-textarea form-textarea--large"
                    placeholder="請輸入你的問題..."
                    rows="4"
                ></textarea>
            </div>
            
            <!-- 跳過選項 -->
            <div class="form-group">
                <label class="form-checkbox">
                    <input type="checkbox" id="skipQuestion">
                    <span>不問問題，直接占卜</span>
                </label>
            </div>
        </div>
        
        <div class="modal__footer">
            <button class="btn btn--primary btn--large btn--full" id="startDrawing">
                ✨ 開始抽取符石
            </button>
            <p class="modal__hint">靜心一念，讓直覺引導你的選擇</p>
        </div>
    </div>
</div>

<!-- 抽卡動畫頁面 -->
<div class="page draw-animation-page" id="drawAnimationPage">
    <div class="draw-animation">
        <p class="draw-animation__text">符石正在指引你的方向...</p>
        <div class="draw-animation__sparkles"></div>
        
        <!-- 卡片容器 -->
        <div class="draw-animation__cards">
            <div class="draw-card draw-card--top" data-position="top"></div>
            <div class="draw-card draw-card--left" data-position="left"></div>
            <div class="draw-card draw-card--center" data-position="center"></div>
            <div class="draw-card draw-card--right" data-position="right"></div>
        </div>
    </div>
</div>

<!-- 結果頁面 -->
<div class="page result-page" id="resultPage">
    <div class="container">
        <!-- 返回按鈕 -->
        <button class="back-btn" id="backBtn">
            <span>←</span> 返回
        </button>
        
        <div class="result-header">
            <h1 class="result-header__title">你的盧恩符石占卜</h1>
            <p class="result-header__question" id="resultQuestion"></p>
        </div>
        
        <!-- 牌陣展示 -->
        <div class="four-spread">
            <!-- 上位卡片 -->
            <div class="four-spread__top">
                <div class="spread-card spread-card--large" id="topCard">
                    <!-- 卡片內容 -->
                </div>
                <div class="spread-card__meaning">
                    <h3>整體建議</h3>
                    <p id="topMeaning"></p>
                </div>
            </div>
            
            <!-- 下方三張 -->
            <div class="four-spread__bottom">
                <div class="spread-card-wrapper">
                    <div class="spread-card" id="leftCard"></div>
                    <div class="spread-card__label">
                        <span>過去</span>
                        <span id="leftName"></span>
                    </div>
                </div>
                
                <div class="spread-card-wrapper">
                    <div class="spread-card" id="centerCard"></div>
                    <div class="spread-card__label">
                        <span>現在</span>
                        <span id="centerName"></span>
                    </div>
                </div>
                
                <div class="spread-card-wrapper">
                    <div class="spread-card" id="rightCard"></div>
                    <div class="spread-card__label">
                        <span>未來</span>
                        <span id="rightName"></span>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- AI 解讀 -->
        <div class="interpretation">
            <div class="interpretation__header">
                <h2>🤖 AI 綜合解讀</h2>
            </div>
            <div class="interpretation__content" id="aiInterpretation">
                <div class="interpretation__loading">
                    <div class="spinner"></div>
                    <p>AI 正在分析牌陣...</p>
                </div>
            </div>
        </div>
        
        <!-- 詳細牌義 -->
        <div class="detailed-meanings">
            <h2>詳細牌義</h2>
            
            <div class="meaning-item">
                <h3>【上位 - 整體建議】<span id="topDetailName"></span></h3>
                <p id="topDetail"></p>
            </div>
            
            <div class="meaning-item">
                <h3>【左位 - 過去】<span id="leftDetailName"></span></h3>
                <p id="leftDetail"></p>
            </div>
            
            <div class="meaning-item">
                <h3>【中位 - 現在】<span id="centerDetailName"></span></h3>
                <p id="centerDetail"></p>
            </div>
            
            <div class="meaning-item">
                <h3>【右位 - 未來】<span id="rightDetailName"></span></h3>
                <p id="rightDetail"></p>
            </div>
        </div>
        
        <!-- 行動按鈕 -->
        <div class="result-actions">
            <button class="btn btn--secondary" id="newReading">
                🔄 再次占卜
            </button>
            <button class="btn btn--primary" id="shareResult">
                📤 分享結果
            </button>
        </div>
    </div>
</div>
```

---

### 2. CSS 樣式

```css
/* ===== 首頁大型符石按鈕 ===== */

.rune-stone-trigger {
    position: relative;
    width: 300px;
    height: 450px;
    margin: 60px auto;
    cursor: pointer;
    transform-style: preserve-3d;
    transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.rune-stone-trigger:hover {
    transform: translateY(-15px) scale(1.08) rotateZ(5deg);
}

/* 發光背景 */
.rune-stone__glow {
    position: absolute;
    inset: -20px;
    background: radial-gradient(
        circle,
        rgba(212, 175, 55, 0.4),
        transparent 70%
    );
    border-radius: 50%;
    animation: glow-pulse 2s ease-in-out infinite;
    pointer-events: none;
}

@keyframes glow-pulse {
    0%, 100% { opacity: 0.5; transform: scale(0.9); }
    50% { opacity: 1; transform: scale(1.1); }
}

/* 符石卡片 */
.rune-stone__card {
    position: relative;
    width: 100%;
    height: 100%;
    background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
    border: 3px solid #d4af37;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.8),
        0 0 40px rgba(212, 175, 55, 0.5),
        inset 0 0 60px rgba(255, 255, 255, 0.05);
    animation: float 3s ease-in-out infinite;
}

@keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
}

.rune-symbol {
    font-size: 180px;
    color: #d4af37;
    text-shadow:
        0 0 30px rgba(212, 175, 55, 0.8),
        0 0 60px rgba(212, 175, 55, 0.5);
    animation: symbol-rotate 20s linear infinite;
}

@keyframes symbol-rotate {
    0%, 100% { transform: rotateY(0deg); }
    50% { transform: rotateY(360deg); }
}

/* 粒子效果 */
.rune-stone__particles {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    border-radius: 20px;
}

/* 閃爍提示 */
.blink {
    animation: blink 1.5s ease-in-out infinite;
}

@keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
}

/* ===== 快速類別按鈕 ===== */

.quick-categories {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
    margin-bottom: 25px;
}

.quick-category {
    padding: 15px 20px;
    background: rgba(255, 255, 255, 0.05);
    border: 2px solid rgba(212, 175, 55, 0.3);
    border-radius: 10px;
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    transition: all 0.3s;
}

.quick-category:hover {
    background: rgba(212, 175, 55, 0.2);
    border-color: #d4af37;
    transform: translateY(-2px);
}

.quick-category.active {
    background: linear-gradient(135deg, #d4af37, #f4c542);
    border-color: #d4af37;
    color: #000;
    font-weight: bold;
}

/* ===== 抽卡動畫頁面 ===== */

.draw-animation-page {
    display: none;
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0a0e27, #000);
    z-index: 1000;
    align-items: center;
    justify-content: center;
}

.draw-animation-page.active {
    display: flex;
}

.draw-animation {
    text-align: center;
    width: 100%;
    max-width: 1200px;
    padding: 40px;
}

.draw-animation__text {
    font-size: 32px;
    color: #d4af37;
    margin-bottom: 60px;
    animation: fade-in-out 2s ease-in-out infinite;
}

@keyframes fade-in-out {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
}

.draw-animation__cards {
    position: relative;
    height: 500px;
}

.draw-card {
    position: absolute;
    width: 200px;
    height: 300px;
    background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
    border: 2px solid #d4af37;
    border-radius: 15px;
    opacity: 0;
    transform-style: preserve-3d;
    transition: all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

/* 卡片位置 */
.draw-card--top {
    top: 0;
    left: 50%;
    margin-left: -100px;
}

.draw-card--left {
    top: 250px;
    left: 15%;
}

.draw-card--center {
    top: 250px;
    left: 50%;
    margin-left: -100px;
}

.draw-card--right {
    top: 250px;
    right: 15%;
}

/* 飛入動畫 */
.draw-card.flying-in {
    animation: fly-in-flip 1s ease-out forwards;
}

@keyframes fly-in-flip {
    0% {
        opacity: 0;
        transform: translateY(-100vh) rotate(720deg) scale(0.5);
    }
    100% {
        opacity: 1;
        transform: translateY(0) rotate(0deg) scale(1);
    }
}

/* 翻牌動畫 */
.draw-card.flipping {
    animation: flip-reveal 0.6s ease-in-out forwards;
}

@keyframes flip-reveal {
    0% {
        transform: rotateY(0deg);
    }
    50% {
        transform: rotateY(90deg) scale(1.1);
    }
    100% {
        transform: rotateY(180deg) scale(1);
    }
}

/* ===== 4 陣牌面展示 ===== */

.four-spread {
    max-width: 1000px;
    margin: 60px auto;
}

.four-spread__top {
    text-align: center;
    margin-bottom: 60px;
}

.spread-card {
    position: relative;
    background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
    border: 2px solid #d4af37;
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
}

.spread-card--large {
    width: 280px;
    height: 420px;
    margin: 0 auto 30px;
}

.spread-card:hover {
    transform: translateY(-5px) scale(1.03);
    box-shadow:
        0 15px 40px rgba(0, 0, 0, 0.8),
        0 0 30px rgba(212, 175, 55, 0.6);
}

.spread-card__meaning {
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
}

.four-spread__bottom {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 30px;
}

.spread-card-wrapper {
    text-align: center;
}

.spread-card-wrapper .spread-card {
    width: 200px;
    height: 300px;
    margin: 0 auto 15px;
}

.spread-card__label {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 14px;
    color: #aaa;
}

.spread-card__label span:first-child {
    font-size: 16px;
    font-weight: bold;
    color: #d4af37;
}

/* 響應式 */
@media (max-width: 768px) {
    .four-spread__bottom {
        grid-template-columns: 1fr;
        gap: 40px;
    }
    
    .spread-card--large {
        width: 200px;
        height: 300px;
    }
    
    .spread-card-wrapper .spread-card {
        width: 180px;
        height: 270px;
    }
}

/* ===== 詳細牌義 ===== */

.detailed-meanings {
    max-width: 800px;
    margin: 60px auto;
    padding: 40px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 15px;
}

.meaning-item {
    margin-bottom: 30px;
    padding: 20px;
    background: rgba(0, 0, 0, 0.3);
    border-left: 4px solid #d4af37;
    border-radius: 8px;
}

.meaning-item h3 {
    color: #d4af37;
    margin-bottom: 15px;
    font-size: 20px;
}

.meaning-item p {
    line-height: 1.8;
    color: #ddd;
}
```

---

### 3. JavaScript 邏輯

```javascript
/**
 * 4 陣占卜系統
 */
class FourRuneSpread {
    constructor() {
        this.selectedRunes = null;
        this.question = '';
        this.category = '';
        
        this.initElements();
        this.bindEvents();
    }
    
    initElements() {
        this.runeStone = document.getElementById('runeStone');
        this.questionModal = document.getElementById('questionModal');
        this.questionInput = document.getElementById('questionInput');
        this.skipCheckbox = document.getElementById('skipQuestion');
        this.startDrawBtn = document.getElementById('startDrawing');
        this.drawAnimationPage = document.getElementById('drawAnimationPage');
        this.resultPage = document.getElementById('resultPage');
    }
    
    bindEvents() {
        // 點擊符石
        this.runeStone.addEventListener('click', () => this.onRuneStoneClick());
        
        // 快速類別
        document.querySelectorAll('.quick-category').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectCategory(e.target));
        });
        
        // 開始抽取
        this.startDrawBtn.addEventListener('click', () => this.startDrawing());
        
        // 跳過問題
        this.skipCheckbox.addEventListener('change', (e) => {
            this.questionInput.disabled = e.target.checked;
        });
    }
    
    /**
     * 點擊符石觸發
     */
    onRuneStoneClick() {
        // 粒子爆炸效果
        const rect = this.runeStone.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        
        if (window.particleSystem) {
            window.particleSystem.explode(x, y, 40);
        }
        
        // 旋轉消失動畫
        this.runeStone.style.animation = 'spin-out 0.8s ease-in-out';
        
        setTimeout(() => {
            // 顯示問題輸入
            this.questionModal.classList.add('active');
            this.runeStone.style.animation = '';
        }, 800);
    }
    
    /**
     * 選擇類別
     */
    selectCategory(button) {
        // 移除其他 active
        document.querySelectorAll('.quick-category').forEach(btn => {
            btn.classList.remove('active');
        });
        
        button.classList.add('active');
        this.category = button.dataset.category;
    }
    
    /**
     * 開始抽取符石
     */
    async startDrawing() {
        // 獲取問題
        this.question = this.skipCheckbox.checked ? '' : this.questionInput.value.trim();
        
        // 關閉模態框
        this.questionModal.classList.remove('active');
        
        // 顯示抽卡動畫頁面
        this.drawAnimationPage.classList.add('active');
        document.getElementById('homepage').classList.remove('page--active');
        
        // 隨機選擇 4 張符石
        this.selectedRunes = this.drawFourRunes();
        
        // 播放抽卡動畫
        await this.playDrawAnimation();
        
        // 顯示結果
        await this.showResult();
    }
    
    /**
     * 隨機抽取 4 張符石
     */
    drawFourRunes() {
        const shuffled = [...window.runesData].sort(() => Math.random() - 0.5);
        
        return {
            top: this.createRuneCard(shuffled[0]),      // 上 - 整體建議
            left: this.createRuneCard(shuffled[1]),     // 左 - 過去
            center: this.createRuneCard(shuffled[2]),   // 中 - 現在
            right: this.createRuneCard(shuffled[3])     // 右 - 未來
        };
    }
    
    /**
     * 創建符石卡片對象
     */
    createRuneCard(runeData) {
        const isReversed = Math.random() > 0.5 && !runeData.noReverse;
        return {
            ...runeData,
            isReversed,
            position: isReversed ? '逆位' : '正位',
            meaning: isReversed ? runeData.reversedMeaning : runeData.meaning,
            keywords: isReversed ? runeData.reversedKeywords : runeData.keywords
        };
    }
    
    /**
     * 播放抽卡動畫（7 秒）
     */
    async playDrawAnimation() {
        const cards = document.querySelectorAll('.draw-card');
        const positions = ['top', 'left', 'center', 'right'];
        
        for (let i = 0; i < 4; i++) {
            const card = cards[i];
            const rune = this.selectedRunes[positions[i]];
            
            // 飛入動畫
            await this.delay(1000); // 間隔 1 秒
            card.classList.add('flying-in');
            
            // 翻牌動畫
            await this.delay(500);
            card.classList.add('flipping');
            
            // 顯示符石
            await this.delay(300);
            card.innerHTML = `
                <span class="rune-symbol" style="
                    font-size: 100px;
                    color: #d4af37;
                    transform: rotateY(180deg);
                ">${rune.symbol}</span>
            `;
            
            // 粒子效果
            if (window.particleSystem) {
                const rect = card.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                window.particleSystem.explode(x, y, 15);
            }
        }
        
        await this.delay(1000); // 最後停留 1 秒
    }
    
    /**
     * 顯示結果
     */
    async showResult() {
        // 隱藏抽卡動畫
        this.drawAnimationPage.classList.remove('active');
        
        // 顯示結果頁
        this.resultPage.classList.add('page--active');
        
        // 填充問題
        const questionEl = document.getElementById('resultQuestion');
        if (this.question) {
            questionEl.textContent = `關於：${this.question}`;
        } else {
            questionEl.textContent = '一般性占卜';
        }
        
        // 填充卡片
        this.renderCard('top', this.selectedRunes.top);
        this.renderCard('left', this.selectedRunes.left);
        this.renderCard('center', this.selectedRunes.center);
        this.renderCard('right', this.selectedRunes.right);
        
        // 填充牌義
        this.renderMeanings();
        
        // AI 解讀
        await this.generateAIInterpretation();
    }
    
    /**
     * 渲染卡片
     */
    renderCard(position, rune) {
        const cardEl = document.getElementById(`${position}Card`);
        cardEl.innerHTML = `
            <div class="rune-card-content">
                <span class="rune-symbol" style="font-size: ${position === 'top' ? '120px' : '80px'}">${rune.symbol}</span>
                <p class="rune-name">${rune.name} (${rune.chineseName})</p>
                <p class="rune-position">${rune.position}</p>
            </div>
        `;
        
        // 更新名稱標籤
        const nameEl = document.getElementById(`${position}Name`);
        if (nameEl) {
            nameEl.textContent = rune.name;
        }
    }
    
    /**
     * 渲染詳細牌義
     */
    renderMeanings() {
        const positions = {
            top: '整體建議',
            left: '過去',
            center: '現在',
            right: '未來'
        };
        
        for (const [pos, label] of Object.entries(positions)) {
            const rune = this.selectedRunes[pos];
            
            // 簡短說明
            const meaningEl = document.getElementById(`${pos}Meaning`);
            if (meaningEl) {
                meaningEl.textContent = `${rune.keywords.join('、')}。${rune.meaning.substring(0, 100)}...`;
            }
            
            // 詳細說明
            document.getElementById(`${pos}DetailName`).textContent = 
                `${rune.name} (${rune.chineseName}) - ${rune.position}`;
            document.getElementById(`${pos}Detail`).textContent = rune.meaning;
        }
    }
    
    /**
     * 生成 AI 解讀
     */
    async generateAIInterpretation() {
        const aiEl = document.getElementById('aiInterpretation');
        aiEl.innerHTML = '<div class="interpretation__loading"><div class="spinner"></div><p>AI 正在分析牌陣...</p></div>';
        
        // 模擬 AI 請求
        await this.delay(2000);
        
        const interpretation = this.generateInterpretationText();
        
        aiEl.innerHTML = `<p>${interpretation}</p>`;
    }
    
    /**
     * 生成解讀文字
     */
    generateInterpretationText() {
        const { top, left, center, right } = this.selectedRunes;
        
        return `
            根據這組四陣牌面，整體建議是「${top.chineseName}」（${top.position}），這顯示${top.keywords[0]}的能量。
            
            回顧過去，「${left.chineseName}」告訴我們${left.keywords.join('與')}影響了當前的情況。
            這段經歷為現在的狀態奠定了基礎。
            
            當下的狀態由「${center.chineseName}」代表，你正面臨${center.keywords.join('、')}的課題。
            這是一個${center.position === '正位' ? '正面發展' : '需要注意'}的階段。
            
            展望未來，「${right.chineseName}」預示著${right.keywords.join('與')}的可能性。
            ${right.position === '正位' ? '保持當前的方向，前景值得期待' : '需要調整策略以避免困難'}。
            
            整體而言，這組牌陣建議你關注${top.keywords[0]}，同時平衡${center.keywords[0]}與${right.keywords[0]}之間的關係。
        `.trim();
    }
    
    /**
     * 延遲工具
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    window.fourRuneSpread = new FourRuneSpread();
});
```

---

## 📋 實施清單

### 階段 1：基礎結構（1 小時）

- [ ] 創建 HTML 結構
  - 首頁大符石
  - 問題輸入模態框
  - 抽卡動畫頁面
  - 4 陣結果頁面

- [ ] 創建 CSS 樣式
  - 符石按鈕樣式
  - 牌陣佈局
  - 動畫效果

- [ ] 創建 JavaScript 類
  - `FourRuneSpread` 主類
  - 事件綁定
  - 基礎邏輯

### 階段 2：動畫效果（2 小時）

- [ ] 首頁符石動畫
  - 漂浮效果
  - Hover 旋轉發光
  - 點擊粒子爆炸

- [ ] 抽卡動畫
  - 飛入動畫
  - 翻牌效果
  - 粒子特效

- [ ] 結果頁動畫
  - 卡片淡入
  - Hover 效果

### 階段 3：整合與測試（1 小時）

- [ ] 整合現有系統
  - 連接 runes-data.js
  - 連接 ParticleSystem
  - 連接 InteractionEffects

- [ ] 測試完整流程
  - 首頁 → 問題輸入 → 抽卡 → 結果
  - 響應式測試
  - 動畫流暢度

---

## 🎯 與參考網站的差異

| 項目 | 參考網站 | 我們的設計 |
|------|----------|-----------|
| **視覺** | 簡潔淺藍 | 華麗深色星空 |
| **首頁** | 箭頭圖案 | 大型 3D 符石 |
| **互動** | 基礎點擊 | 粒子爆炸、旋轉發光 |
| **抽卡** | 無動畫 | 7 秒華麗動畫（飛入+翻牌）|
| **結果** | 簡單列表 | 精美牌陣佈局 + AI 解讀 |
| **流程** | 直接 | 分階段（符石→問題→動畫→結果）|

---

## 🎁 完整檔案包

### 新增檔案

| 檔案 | 用途 |
|------|------|
| `js/FourRuneSpread.js` | 4 陣占卜主類 |
| `css/pages/four-spread.css` | 4 陣專用樣式 |
| `css/animations/draw-animation.css` | 抽卡動畫樣式 |

### 修改檔案

| 檔案 | 修改內容 |
|------|----------|
| `index.html` | 更新為 4 陣結構 |
| `js/app-main.js` | 整合 FourRuneSpread |
| `runes-data.js` | 確保 25 個符石完整 |

---

## 🚀 下一步

1. ✅ **查看完整設計文檔**（本檔案）
2. 💻 **複製程式碼**（HTML/CSS/JS）
3. 🧪 **測試流程**
4. 🎨 **調整動畫**（根據個人喜好）
5. 🤖 **整合真實 AI API**（可選）

---

**所有程式碼都準備好了！** 🎉

**現在你有一個比參考網站更華麗的 4 陣占卜系統！** ✨🔮💎
