# 📦 資源管理指南

## 📁 完整資料夾結構

```
assets/
├── images/
│   ├── runes/              # 25 張符石卡片圖片 ⭐
│   │   ├── rune-01-fehu.png
│   │   ├── rune-02-uruz.png
│   │   ├── ...
│   │   └── rune-25-wyrd.png
│   │
│   ├── backgrounds/        # 背景圖片
│   │   ├── starry-sky.jpg
│   │   ├── nebula.jpg
│   │   └── gradient-bg.png
│   │
│   ├── ui/                 # UI 元素
│   │   ├── logo.png
│   │   ├── rune-stone-button.png
│   │   └── card-back.png
│   │
│   └── particles/          # 粒子效果圖片（可選）
│       ├── star.png
│       ├── sparkle.png
│       └── glow.png
│
├── icons/                  # 圖示
│   ├── favicon.ico
│   ├── icon-192.png
│   ├── icon-512.png
│   └── social-share.png
│
├── fonts/                  # 字型檔案（如需要）
│   └── RuneFont.woff2
│
└── sounds/                 # 音效檔案（可選）
    ├── card-flip.mp3
    ├── card-click.mp3
    └── ambient.mp3
```

---

## 🎨 符石卡片圖片（最重要）⭐

### 📐 規格要求

| 項目 | 規格 | 說明 |
|------|------|------|
| **尺寸** | 400×600 px | 2:3 比例（標準塔羅牌比例）|
| **格式** | PNG | 支援透明背景 |
| **檔案大小** | < 200 KB | 優化載入速度 |
| **解析度** | 72 DPI | 網頁用途即可 |

### 📛 命名規範

```
rune-{編號}-{名稱}.png

範例：
rune-01-fehu.png
rune-02-uruz.png
rune-03-thurisaz.png
...
rune-24-othala.png
rune-25-wyrd.png
```

### 📋 完整命名清單

```
# 請按照此清單命名你的 25 張符石圖片

rune-01-fehu.png       # ᚠ 財富
rune-02-uruz.png       # ᚢ 力量
rune-03-thurisaz.png   # ᚦ 保護
rune-04-ansuz.png      # ᚨ 智慧
rune-05-raidho.png     # ᚱ 旅程
rune-06-kenaz.png      # ᚲ 火炬
rune-07-gebo.png       # ᚷ 禮物
rune-08-wunjo.png      # ᚹ 喜悅
rune-09-hagalaz.png    # ᚺ 破壞
rune-10-nauthiz.png    # ᚾ 需求
rune-11-isa.png        # ᛁ 冰
rune-12-jera.png       # ᛃ 豐收
rune-13-eihwaz.png     # ᛇ 紫杉
rune-14-perthro.png    # ᛈ 命運
rune-15-algiz.png      # ᛉ 保護
rune-16-sowilo.png     # ᛋ 太陽
rune-17-tiwaz.png      # ᛏ 戰士
rune-18-berkano.png    # ᛒ 成長
rune-19-ehwaz.png      # ᛖ 馬
rune-20-mannaz.png     # ᛗ 人類
rune-21-laguz.png      # ᛚ 水
rune-22-ingwaz.png     # ᛝ 豐饒
rune-23-dagaz.png      # ᛞ 黎明
rune-24-othala.png     # ᛟ 傳承
rune-25-wyrd.png       # ◯ 空白符石/命運
```

### 🎨 設計建議

**每張卡片應包含**：
1. **符文符號**（大、清晰、金色）
2. **主題圖案**（符合符石意義）
3. **裝飾邊框**（Norse 風格）
4. **深色背景**（與網站配色一致）

**配色建議**：
- 主色：金色 (#d4af37)
- 背景：深棕到黑色漸層
- 點綴：深藍、紫色

---

## 🌌 背景圖片

### 📐 規格要求

| 項目 | 規格 |
|------|------|
| **尺寸** | 1920×1080 px 或更大 |
| **格式** | JPG（壓縮） |
| **檔案大小** | < 500 KB |

### 📛 命名範例

```
starry-sky.jpg          # 星空背景（主要）
nebula-dark.jpg         # 深色星雲
cosmic-gradient.jpg     # 宇宙漸層
```

### 📍 放置位置

```
assets/images/backgrounds/starry-sky.jpg
```

---

## 🎯 UI 元素圖片

### 📋 需要的 UI 元素

| 元素 | 尺寸 | 格式 | 命名 |
|------|------|------|------|
| Logo | 200×60 px | PNG | `logo.png` |
| 大型符石按鈕 | 300×450 px | PNG | `rune-stone-button.png` |
| 卡片背面 | 200×300 px | PNG | `card-back.png` |

### 📍 放置位置

```
assets/images/ui/logo.png
assets/images/ui/rune-stone-button.png
assets/images/ui/card-back.png
```

---

## 🔮 圖示 (Icons)

### 📋 需要的圖示

| 圖示 | 尺寸 | 用途 |
|------|------|------|
| `favicon.ico` | 32×32 px | 瀏覽器分頁圖示 |
| `icon-192.png` | 192×192 px | PWA 小圖示 |
| `icon-512.png` | 512×512 px | PWA 大圖示 |
| `social-share.png` | 1200×630 px | 社群分享預覽圖 |

### 📍 放置位置

```
assets/icons/favicon.ico
assets/icons/icon-192.png
assets/icons/icon-512.png
assets/icons/social-share.png
```

---

## 💻 程式碼中如何引用

### 1. CSS 中引用

```css
/* 背景圖片 */
body {
    background-image: url('../assets/images/backgrounds/starry-sky.jpg');
    background-size: cover;
    background-position: center;
    background-attachment: fixed;
}

/* UI 元素 */
.logo {
    background-image: url('../assets/images/ui/logo.png');
}

/* 卡片背面 */
.rune-card--back {
    background-image: url('../assets/images/ui/card-back.png');
}
```

### 2. HTML 中引用

```html
<!-- Logo -->
<img src="assets/images/ui/logo.png" alt="RuneCast Logo">

<!-- 符石卡片 -->
<div class="rune-card" 
     style="background-image: url('assets/images/runes/rune-01-fehu.png')">
</div>

<!-- Favicon -->
<link rel="icon" href="assets/icons/favicon.ico">

<!-- PWA Icons -->
<link rel="apple-touch-icon" sizes="192x192" href="assets/icons/icon-192.png">
```

### 3. JavaScript 中引用

```javascript
// 動態設定符石卡片背景
function setRuneCardImage(cardElement, runeId) {
    const imagePath = `assets/images/runes/rune-${runeId.toString().padStart(2, '0')}-${runeName}.png`;
    cardElement.style.backgroundImage = `url('${imagePath}')`;
}

// 範例使用
const card = document.querySelector('.rune-card');
setRuneCardImage(card, '01', 'fehu');
// 結果：assets/images/runes/rune-01-fehu.png
```

### 4. runes-data.js 中整合

```javascript
// 在 runes-data.js 中添加圖片路徑
const runesData = [
    {
        id: 1,
        name: "Fehu",
        symbol: "ᚠ",
        chineseName: "財富",
        // 添加圖片路徑
        image: "assets/images/runes/rune-01-fehu.png",
        // 其他屬性...
    },
    {
        id: 2,
        name: "Uruz",
        symbol: "ᚢ",
        chineseName: "力量",
        image: "assets/images/runes/rune-02-uruz.png",
        // 其他屬性...
    },
    // ... 其他 23 個符石
];
```

---

## 🔄 自動更新 runes-data.js 腳本

我會為你創建一個自動更新腳本，只要你把圖片放到正確位置，運行腳本就會自動更新 `runes-data.js`！

**使用方式**：

```bash
# 1. 把圖片放到 assets/images/runes/ 目錄
# 2. 運行更新腳本
node scripts/update-rune-images.js

# 3. 完成！runes-data.js 已自動更新
```

---

## 📊 資源檢查清單

### ✅ 必須有的資源（優先級 P0）

- [ ] **25 張符石卡片圖片** ⭐⭐⭐⭐⭐
  - `assets/images/runes/rune-01-fehu.png` ~ `rune-25-wyrd.png`
  - 尺寸：400×600 px
  - 格式：PNG

### 🎨 建議添加的資源（優先級 P1）

- [ ] **背景圖片**
  - `assets/images/backgrounds/starry-sky.jpg`
  - 尺寸：1920×1080 px 以上
  
- [ ] **Logo**
  - `assets/images/ui/logo.png`
  - 尺寸：200×60 px

- [ ] **Favicon**
  - `assets/icons/favicon.ico`
  - 尺寸：32×32 px

### 🌟 可選資源（優先級 P2）

- [ ] 大型符石按鈕圖片
- [ ] 卡片背面圖片
- [ ] PWA 圖示
- [ ] 音效檔案

---

## 🎯 Gemini 生成流程

### 步驟 1：生成 25 張符石圖片

使用 `docs/design/VISUAL_RESOURCES_GUIDE.md` 中的 Prompts：

```
1. 開啟 Gemini
2. 複製第 1 個符石的 Prompt (Fehu)
3. 生成圖片
4. 下載並重命名為 rune-01-fehu.png
5. 移動到 assets/images/runes/
6. 重複步驟 2-5，完成 25 張
```

### 步驟 2：生成背景圖片

```
Prompt: 見 VISUAL_RESOURCES_GUIDE.md 第 1 章
下載後命名為: starry-sky.jpg
放置位置: assets/images/backgrounds/
```

### 步驟 3：運行自動更新腳本

```bash
node scripts/update-rune-images.js
```

**完成！** 所有圖片已整合到網站中！

---

## 🛠️ 圖片優化建議

### 壓縮工具

**線上工具**：
- TinyPNG (https://tinypng.com) - PNG 壓縮
- Squoosh (https://squoosh.app) - 多格式壓縮

**命令列工具**：
```bash
# 安裝 ImageMagick
# 批次調整尺寸
mogrify -resize 400x600 *.png

# 批次壓縮
mogrify -quality 85 *.jpg
```

### 目標檔案大小

| 資源類型 | 目標大小 | 最大大小 |
|----------|----------|----------|
| 符石卡片 | 100-150 KB | < 200 KB |
| 背景圖片 | 200-300 KB | < 500 KB |
| UI 元素 | 20-50 KB | < 100 KB |
| 圖示 | 5-20 KB | < 50 KB |

---

## 📝 總結

### 你需要做的：

1. **生成 25 張符石圖片** ⭐
   - 使用 Gemini + 提供的 Prompts
   - 命名：`rune-01-fehu.png` ~ `rune-25-wyrd.png`
   - 放置：`assets/images/runes/`

2. **生成背景圖片**（可選）
   - 使用 Gemini
   - 命名：`starry-sky.jpg`
   - 放置：`assets/images/backgrounds/`

3. **運行更新腳本**
   ```bash
   node scripts/update-rune-images.js
   ```

### 我會自動處理：

- ✅ 自動更新 `runes-data.js`
- ✅ 在 CSS 中引用圖片
- ✅ 在 JavaScript 中動態載入
- ✅ 優化載入效能

---

**只要把圖片放對位置，程式碼會自動處理！** 🎉📦✨
