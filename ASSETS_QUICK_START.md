# 📦 資源快速開始指南

## 🎯 你需要做什麼

### 步驟 1：生成 25 張符石圖片（最重要）⭐

**使用 Gemini**：

1. 開啟 Gemini (https://gemini.google.com)
2. 閱讀 `docs/design/VISUAL_RESOURCES_GUIDE.md`
3. 複製第 1 個符石的 Prompt（Fehu - 財富）
4. 生成圖片
5. 下載圖片
6. 重命名為 `rune-01-fehu.png`
7. 重複步驟 3-6，完成 25 張

**完整 Prompts 位置**：
```
docs/design/VISUAL_RESOURCES_GUIDE.md
└── 章節 2：符石美學（圖案設計）
    └── 25 個符石 Prompts
```

---

### 步驟 2：命名並放置圖片

**命名格式**：
```
rune-{編號}-{名稱}.png

範例：
rune-01-fehu.png       # 第 1 個符石（Fehu - 財富）
rune-02-uruz.png       # 第 2 個符石（Uruz - 力量）
...
rune-25-wyrd.png       # 第 25 個符石（Wyrd - 空白符石）
```

**完整清單**：見 `assets/images/runes/IMAGE_LIST.txt`

**放置位置**：
```
rune-divination/
└── assets/
    └── images/
        └── runes/           ← 把圖片放這裡
            ├── rune-01-fehu.png
            ├── rune-02-uruz.png
            ├── ...
            └── rune-25-wyrd.png
```

---

### 步驟 3：檢查圖片

```bash
# 檢查已有的圖片
node scripts/check-assets.js

# 顯示：
# ✓ 已有的圖片
# ✗ 缺少的圖片
# 📊 總結統計
```

---

### 步驟 4：自動更新程式碼

```bash
# 自動更新 runes-data.js 中的圖片路徑
node scripts/update-rune-images.js

# 完成！網站會自動使用你的圖片
```

---

## 📂 資料夾位置

| 資源類型 | 位置 | 說明 |
|----------|------|------|
| **符石圖片** ⭐ | `assets/images/runes/` | 25 張符石卡片（必須）|
| 背景圖片 | `assets/images/backgrounds/` | 星空背景（可選）|
| UI 元素 | `assets/images/ui/` | Logo、按鈕等（可選）|
| 圖示 | `assets/icons/` | Favicon、PWA 圖示（可選）|

---

## 🔧 實用工具

### 檢查資源
```bash
node scripts/check-assets.js
```

**輸出範例**：
```
⭐ 符石卡片圖片 (assets/images/runes/)
──────────────────────────────────────────────────
已有的圖片：
  ✓ [01] fehu       rune-01-fehu.png       150.2 KB
  ✓ [02] uruz       rune-02-uruz.png       145.8 KB
  ...

缺少的圖片：
  ✗ [03] thurisaz   rune-03-thurisaz.png
  ...

總計：2/25 個符石圖片
```

### 更新圖片路徑
```bash
node scripts/update-rune-images.js
```

**輸出範例**：
```
🔄 開始更新符石圖片路徑...

📂 掃描圖片目錄：assets/images/runes
✓ 找到 25 個圖片文件

✓ [01] fehu       → rune-01-fehu.png
✓ [02] uruz       → rune-02-uruz.png
...

✅ 成功更新 25 個符石的圖片路徑

📊 統計：
  總符石數：25 個
  已有圖片：25 個
  已更新路徑：25 個
  缺少圖片：0 個

🎉 完成！所有 25 個符石圖片已設置完成！
```

---

## 📐 圖片規格

### 符石卡片

| 項目 | 規格 |
|------|------|
| 尺寸 | 400×600 px（2:3 比例）|
| 格式 | PNG（支援透明背景）|
| 檔案大小 | < 200 KB |
| 解析度 | 72 DPI |

### 背景圖片

| 項目 | 規格 |
|------|------|
| 尺寸 | 1920×1080 px 以上 |
| 格式 | JPG（壓縮）|
| 檔案大小 | < 500 KB |

---

## 📚 完整文檔

| 文檔 | 位置 | 內容 |
|------|------|------|
| **資源管理指南** | `assets/ASSETS_GUIDE.md` | 完整資源管理說明 |
| **視覺資源指南** | `docs/design/VISUAL_RESOURCES_GUIDE.md` | 25 個 Gemini Prompts ⭐ |
| **圖片清單** | `assets/images/runes/IMAGE_LIST.txt` | 命名清單 |
| **資源說明** | `assets/README.md` | 資料夾說明 |

---

## ✅ 檢查清單

**準備階段**：
- [ ] 閱讀 `docs/design/VISUAL_RESOURCES_GUIDE.md`
- [ ] 確認目錄 `assets/images/runes/` 已存在
- [ ] 準備好 Gemini 帳號

**生成階段**：
- [ ] 使用 Gemini 生成 25 張符石圖片
- [ ] 按照規範命名圖片
- [ ] 將圖片放到 `assets/images/runes/` 目錄

**整合階段**：
- [ ] 運行 `node scripts/check-assets.js` 檢查
- [ ] 運行 `node scripts/update-rune-images.js` 更新
- [ ] 測試網站顯示

---

## 🎨 設計建議

### 符石卡片設計元素

每張卡片應該包含：

1. **符文符號**（大、清晰、金色）
   - 位於卡片中央或上方
   - 大小：約 120-150 px
   - 顏色：金色 (#d4af37)

2. **主題圖案**（符合符石意義）
   - Fehu（財富）：金幣、牛角、寶藏
   - Uruz（力量）：野牛、肌肉、岩石
   - 等等...（見完整 Prompts）

3. **裝飾邊框**（Norse 風格）
   - 金色 knotwork 圖案
   - 厚度：3-5 px

4. **深色背景**
   - 深棕到黑色漸層
   - 與網站配色一致

### 配色方案

- **主色**：金色 #d4af37
- **背景**：深棕 #2a1a0f → 黑色 #000000
- **點綴**：深藍 #1a0a2e、紫色 #4a0e4e

---

## 🚀 完整流程（5 步驟）

```
1. 閱讀 Prompts
   docs/design/VISUAL_RESOURCES_GUIDE.md
   ↓
2. 生成圖片（Gemini）
   25 張符石卡片
   ↓
3. 命名並放置
   assets/images/runes/rune-XX-name.png
   ↓
4. 檢查
   node scripts/check-assets.js
   ↓
5. 更新
   node scripts/update-rune-images.js
   ↓
✅ 完成！
```

---

## ❓ 常見問題

### Q1: 一定要用 Gemini 嗎？
A: 不一定，你可以用任何 AI 圖片生成工具（Midjourney、DALL-E、Stable Diffusion）或自己設計。

### Q2: 圖片尺寸一定要是 400×600 px 嗎？
A: 建議使用 2:3 比例，但可以更大（如 600×900 px），程式會自動縮放。

### Q3: 可以用 JPG 格式嗎？
A: 可以，但 PNG 更好（支援透明背景）。

### Q4: 忘記命名規範怎麼辦？
A: 查看 `assets/images/runes/IMAGE_LIST.txt` 有完整清單。

### Q5: 更新腳本失敗怎麼辦？
A: 檢查：
  1. 圖片是否在正確位置
  2. 檔名是否正確（rune-01-fehu.png）
  3. 運行 `node scripts/check-assets.js` 查看詳情

---

## 📞 需要幫助？

**相關文檔**：
- 📦 `assets/ASSETS_GUIDE.md` - 完整資源管理指南
- 🎨 `docs/design/VISUAL_RESOURCES_GUIDE.md` - 視覺資源和 Prompts
- 📋 `assets/images/runes/IMAGE_LIST.txt` - 命名清單

**工具腳本**：
- 🔍 `scripts/check-assets.js` - 檢查資源
- 🔄 `scripts/update-rune-images.js` - 更新路徑

---

**只要把圖片放對位置，程式碼會自動處理！** 🎉📦✨
