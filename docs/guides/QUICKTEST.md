# ⚡ 快速測試指南

## 🎯 立即測試（3分鐘）

### 步驟 1：修復 HTML Class（選擇一種方法）

#### Windows 用戶
```bash
# 雙擊運行
fix-html-classes.bat
```

#### Mac/Linux 用戶
```bash
chmod +x fix-html-classes.sh
./fix-html-classes.sh
```

#### 手動修復（所有系統）
在編輯器中開啟 `index.html`，使用"尋找和替換"功能：

| 尋找 | 替換 |
|------|------|
| `modal-content` | `modal__content` |
| `modal-close` | `modal__close` |
| `category-tabs` | `form-tabs` |
| `tab-btn active` | `form-tab form-tab--active` |
| `tab-btn` | `form-tab` |
| `type-btn` | `type-card` |
| `type-icon` | `type-card__icon` |
| `type-name` | `type-card__name` |
| `type-desc` | `type-card__desc` |
| `side-menu-content` | `side-menu__content` |
| `side-menu-close` | `side-menu__close` |
| `side-nav` | `side-menu__nav` |
| `nav-link active` | `side-menu__link side-menu__link--active` |
| `nav-link` | `side-menu__link` |

### 步驟 2：啟動網站

```bash
# 方法 1：直接開啟
雙擊 index.html

# 方法 2：本地伺服器
npm start
```

### 步驟 3：測試 25 個符石

開啟瀏覽器控制台（F12），輸入：

```javascript
// 檢查符石數量
RuneApp.runesLibrary.length  
// 應該顯示：25

// 查看所有符石
RuneApp.runesLibrary.forEach((rune, i) => {
    console.log(`${i+1}. ${rune.symbol} ${rune.name} (${rune.chineseName})`);
});

// 檢查第 25 個符石（Wyrd 空白符石）
RuneApp.runesLibrary[24]
// 應該顯示：{ id: 25, symbol: "◯", name: "Wyrd", chineseName: "空白符石/命運" ... }
```

## ✅ 功能檢查清單

### 核心功能（必測）

- [ ] 1. **首頁**
  - 符石卡片顯示且有漂浮動畫
  - "開始占卜"按鈕正常
  - Logo 和導航圖標正確

- [ ] 2. **占卜流程**
  - 點擊"開始占卜"→模態框彈出
  - 選擇"三石陣"或"單石占卜"
  - 選擇類別（感情/事業/財富/人生）
  - 輸入問題或跳過
  - 進入符石選擇頁面

- [ ] 3. **符石選擇**
  - 顯示多個符石供選擇
  - 點擊符石後高亮顯示
  - 計數器正確更新（如：已選擇 1 / 3）
  - 達到數量後自動進入結果頁

- [ ] 4. **結果頁面**
  - 顯示選中的符石（包括符號、名稱、位置）
  - 可能包含第 25 個空白符石 ◯
  - AI 解讀文字顯示
  - "再次占卜"和"分享結果"按鈕正常

- [ ] 5. **響應式**
  - 手機版佈局正常（< 768px）
  - 平板版佈局正常（768px - 1024px）
  - 桌面版佈局正常（> 1024px）

### 進階功能（選測）

- [ ] 主題切換（深色/淺色）
- [ ] 側邊選單開關
- [ ] 返回按鈕功能
- [ ] 快取統計（`RuneApp.getCacheStats()`）

## 🐛 常見問題速查

### 問題 1：模態框樣式錯亂

**症狀**：點擊"開始占卜"後彈出的框樣式不對  
**原因**：CSS class 未更新  
**解決**：運行 `fix-html-classes.bat` 或手動替換

### 問題 2：符石數量顯示 24 而不是 25

**症狀**：控制台顯示 `RuneApp.runesLibrary.length` 為 24  
**原因**：使用了舊的 `runes-data.js`  
**解決**：確認使用最新的 `runes-data.js`（包含 Wyrd 空白符石）

### 問題 3：頁面排版錯亂

**症狀**：文字或元素位置不正確  
**原因**：CSS 文件路徑錯誤或未載入  
**解決**：
1. 檢查 `index.html` 的 CSS 引用：`<link rel="stylesheet" href="css/main.css">`
2. 確認 `css/` 目錄存在且包含所有文件
3. 刷新瀏覽器（Ctrl+Shift+R 或 Cmd+Shift+R）

### 問題 4：JavaScript 錯誤

**症狀**：控制台顯示錯誤，功能不正常  
**原因**：JS 文件載入順序錯誤  
**解決**：確認 `index.html` 底部的 script 標籤順序：
```html
<script src="runes-data.js"></script>
<script src="js/models/RuneCard.js"></script>
<script src="js/models/DivinationSession.js"></script>
<script src="js/managers/UIManager.js"></script>
<script src="js/managers/ModalManager.js"></script>
<script src="js/managers/ThemeManager.js"></script>
<script src="cache-manager.js"></script>
<script src="js/services/AIInterpreter.js"></script>
<script src="js/app-main.js"></script>
```

### 問題 5：空白符石無法抽到

**症狀**：占卜多次都沒有抽到符號為 ◯ 的空白符石  
**說明**：這是正常的！空白符石和其他符石一樣隨機出現，可能需要多次占卜才會抽到。每次占卜時，所有 25 個符石被隨機排列後供選擇。

## 🎨 視覺檢查

### 首頁應該看起來像這樣：

```
┌─────────────────────────────────────┐
│  ← RuneCast                    ☀ ☰ │ ← 導航欄
├─────────────────────────────────────┤
│                                     │
│        盧恩符石占卜                   │ ← 標題
│    古老北歐智慧的指引 | 25個神聖符文    │ ← 副標題
│                                     │
│           ┌───────┐                 │
│           │       │                 │
│           │   ᚠ   │  ← 符石卡片（有漂浮動畫）
│           │       │                 │
│           └───────┘                 │
│                                     │
│      [   開始占卜   ]                │ ← 按鈕
│    靜心一念，讓直覺引導你的選擇        │
│                                     │
└─────────────────────────────────────┘
```

### 符石選擇頁應該像這樣：

```
┌─────────────────────────────────────┐
│  ← 請選擇符石                        │
│    靜心，讓直覺引導你的選擇            │
├─────────────────────────────────────┤
│  [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ]          │
│  [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ]          │ ← 符石網格
│  [ᚱ] [ᚱ] [◯] [ᚱ] [ᚱ] [ᚱ]          │   (注意空白符石)
│  [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ] [ᚱ]          │
│                                     │
│    已選擇 0 / 3                      │ ← 計數器
└─────────────────────────────────────┘
```

## 🚀 完成！

如果所有檢查項目都通過，恭喜！你的盧恩符石占卜網站已經完全就緒！

### 下一步：

1. **個性化**：修改顏色、文字等（參考 `css/base/variables.css`）
2. **部署**：選擇 GitHub Pages、Netlify 或 Vercel
3. **分享**：與朋友分享你的占卜網站！

### 需要幫助？

- 📖 完整文檔：[README_OOP.md](README_OOP.md)
- 🔧 修復指南：[UPDATE_FIX.md](UPDATE_FIX.md)
- 🏗️ 架構說明：[OOP_ARCHITECTURE.md](OOP_ARCHITECTURE.md)
- ⚡ 快速參考：[OOP_QUICK_REFERENCE.md](OOP_QUICK_REFERENCE.md)

---

**祝占卜愉快！願盧恩符石為你指引方向！** 🔮✨
