# 📦 Assets 資源目錄

這個目錄用於存放所有網站資源，包括圖片、圖示、字型和音效。

---

## 📁 目錄結構

```
assets/
├── images/
│   ├── runes/           ⭐ 25 張符石卡片圖片（最重要）
│   ├── backgrounds/     🌌 背景圖片
│   ├── ui/              🎨 UI 元素
│   └── particles/       ✨ 粒子效果（可選）
│
├── icons/               🔮 網站圖示
├── fonts/               📝 字型檔案（可選）
└── sounds/              🔊 音效檔案（可選）
```

---

## 🎯 快速開始

### 1️⃣ 生成符石圖片

使用 Gemini + 提供的 Prompts 生成 25 張符石圖片。

**Prompts 位置**：
- 完整指南：`docs/design/VISUAL_RESOURCES_GUIDE.md`
- 章節：§2 符石美學（圖案設計）

### 2️⃣ 命名並放置圖片

```bash
# 命名格式
rune-{編號}-{名稱}.png

# 範例
rune-01-fehu.png
rune-02-uruz.png
...
rune-25-wyrd.png
```

**放置位置**：
```
assets/images/runes/rune-01-fehu.png
assets/images/runes/rune-02-uruz.png
...
```

### 3️⃣ 自動更新程式碼

```bash
# 運行自動更新腳本
node scripts/update-rune-images.js

# 完成！runes-data.js 已自動更新
```

---

## 📋 資源清單

### ⭐ 必須（P0）

- [ ] **25 張符石卡片** - `images/runes/`
  - 規格：400×600 px, PNG
  - 範例：`rune-01-fehu.png` ~ `rune-25-wyrd.png`

### 🎨 建議（P1）

- [ ] **背景圖片** - `images/backgrounds/starry-sky.jpg`
  - 規格：1920×1080 px 以上, JPG
  
- [ ] **Logo** - `images/ui/logo.png`
  - 規格：200×60 px, PNG

- [ ] **Favicon** - `icons/favicon.ico`
  - 規格：32×32 px, ICO

### 🌟 可選（P2）

- [ ] 大型符石按鈕 - `images/ui/rune-stone-button.png`
- [ ] 卡片背面 - `images/ui/card-back.png`
- [ ] PWA 圖示 - `icons/icon-192.png`, `icons/icon-512.png`
- [ ] 音效 - `sounds/*.mp3`

---

## 📖 詳細文檔

**完整資源管理指南**：[ASSETS_GUIDE.md](ASSETS_GUIDE.md)

包含：
- 完整資料夾結構
- 詳細命名規範
- 程式碼引用範例
- 圖片優化建議
- Gemini 生成流程

---

## 🔄 工作流程

```
1. 生成圖片（Gemini）
   ↓
2. 命名圖片（按照規範）
   ↓
3. 放置圖片（assets/images/runes/）
   ↓
4. 運行腳本（node scripts/update-rune-images.js）
   ↓
5. 完成！（自動整合到網站）
```

---

## ✅ 檢查清單

**開始前**：
- [ ] 閱讀 `ASSETS_GUIDE.md`
- [ ] 閱讀 `docs/design/VISUAL_RESOURCES_GUIDE.md`（Prompts）
- [ ] 確認目錄結構已創建

**生成圖片後**：
- [ ] 25 張符石圖片已生成
- [ ] 圖片已正確命名
- [ ] 圖片已放置到正確位置
- [ ] 已運行更新腳本
- [ ] 已測試網站顯示

---

## 🛠️ 實用工具

**圖片壓縮**：
- [TinyPNG](https://tinypng.com) - PNG 壓縮
- [Squoosh](https://squoosh.app) - 多格式壓縮

**批次處理**：
```bash
# 批次調整尺寸（需要 ImageMagick）
mogrify -resize 400x600 *.png

# 批次壓縮
mogrify -quality 85 *.jpg
```

---

## 📞 需要幫助？

**相關文檔**：
- 資源管理指南：`assets/ASSETS_GUIDE.md`
- 視覺資源指南：`docs/design/VISUAL_RESOURCES_GUIDE.md`
- 4 陣設計文檔：`docs/design/FOUR_RUNE_SPREAD_DESIGN.md`

**檢查腳本**：
```bash
# 檢查已有的圖片
ls -lh assets/images/runes/

# 更新圖片路徑
node scripts/update-rune-images.js
```

---

**把圖片放對位置，程式碼會自動處理！** 🎉📦✨
