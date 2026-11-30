# 🧹 資料夾清理計劃

## 📊 當前狀態

- **總文件數**：~100+ 個文件
- **主要問題**：
  - ❌ 過期的測試腳本（15+ 個）
  - ❌ 重複的文檔（8+ 個）
  - ❌ 臨時備份文件（3+ 個）
  - ❌ 舊版代碼（3 個）
  - ❌ 9MB 的 session 文件

---

## 🗑️ 要刪除的文件

### 1. 臨時/Session 文件
- [ ] `pi-session-2026-11-30T06-21-00-548Z_01a22b1d-2704-7d2f-93b4-8dc781cf1cf4.html` (9MB)
- [ ] `index.html.backup-auto`
- [ ] `videos/02-rune-divination-flow.webm.backup`

### 2. 過期測試/分析腳本（已完成任務）
- [ ] `analyze-tarot-site.js` (分析已完成)
- [ ] `analyze-visual-differences.js` (分析已完成)
- [ ] `analyze-reference-rune-site.js` (分析已完成)
- [ ] `record-comparison.js` (錄製已完成)
- [ ] `record-divination-flow.js` (錄製已完成)
- [ ] `record-rune-only.js` (錄製已完成)
- [ ] `verify-videos.js` (驗證已完成)
- [ ] `inspect-modal.js` (測試已完成)
- [ ] `test-after-fix.js` (測試已完成)
- [ ] `visual-check.js` (測試已完成)
- [ ] `drawer-test.js` (測試已完成)
- [ ] `audit.js` (審計已完成)
- [ ] `scrape-runes.js` (抓取已完成)

### 3. 舊版代碼（已重構為 OOP）
- [ ] `app.js` (已被 `js/app-main.js` 取代)
- [ ] `cache-manager.js` (已整合到 OOP 架構)
- [ ] `styles.css` (已重構為模組化 `css/`)

### 4. 過期/重複文檔
- [ ] `CSS_FIX_REPORT.md` (修復已完成)
- [ ] `UPDATE_FIX.md` (修復已完成)
- [ ] `VIDEO_FIXED.md` (修復已完成)
- [ ] `CHANGELOG_OOP.md` (已整合)
- [ ] `README_OOP.md` (與 OOP_ARCHITECTURE.md 重複)
- [ ] `OOP_MIGRATION_GUIDE.md` (遷移已完成)
- [ ] `FLOW_COMPARISON_GUIDE.md` (已整合到分析報告)
- [ ] `WATCH_NOW.md` (已整合)

---

## 📁 整理後的目錄結構

```
rune-divination/
├── 📄 核心文件
│   ├── index.html
│   ├── runes-data.js
│   ├── package.json
│   ├── .env.example
│   ├── .gitignore
│   └── server.example.js
│
├── 📂 css/ (模組化 CSS)
│   ├── base/
│   ├── components/
│   ├── layout/
│   ├── pages/
│   ├── utilities/
│   └── main.css
│
├── 📂 js/ (OOP 架構)
│   ├── app-main.js
│   ├── managers/
│   ├── models/
│   ├── services/
│   └── components/
│
├── 📂 assets/ (新建)
│   ├── images/
│   ├── fonts/
│   └── icons/
│
├── 📂 docs/ (整理後的文檔)
│   ├── README.md → 主文檔
│   ├── START_HERE.md → 快速入門
│   ├── QUICKSTART.md → 快速開始
│   │
│   ├── 📂 architecture/ (架構文檔)
│   │   ├── OOP_ARCHITECTURE.md
│   │   └── OOP_QUICK_REFERENCE.md
│   │
│   ├── 📂 design/ (設計文檔)
│   │   ├── FOUR_RUNE_SPREAD_DESIGN.md ⭐
│   │   └── VISUAL_RESOURCES_GUIDE.md ⭐
│   │
│   ├── 📂 analysis/ (分析報告)
│   │   ├── BUSINESS_ANALYSIS.md
│   │   ├── BUSINESS_SUMMARY.md
│   │   ├── VISUAL_COMPARISON_REPORT.md
│   │   ├── VIDEO_ANALYSIS_REPORT.md
│   │   └── ANALYSIS_INDEX.md
│   │
│   ├── 📂 guides/ (操作指南)
│   │   ├── AI_INTEGRATION.md
│   │   ├── DEPLOYMENT_CHECKLIST.md
│   │   ├── QUICKTEST.md
│   │   └── QUICK_VISUAL_UPGRADE.md
│   │
│   └── 📂 reference/ (參考資料)
│       └── PROJECT_SUMMARY.md
│
├── 📂 scripts/ (實用腳本)
│   ├── fix-html-classes.sh
│   └── fix-html-classes.bat
│
├── 📂 screenshots/ (保持原樣)
│
├── 📂 videos/ (保持原樣)
│
└── 📂 tools/ (測試/視頻工具)
    └── divination-flow-comparison.html
```

---

## ✅ 保留的核心文件（不刪除）

### 核心代碼
- ✅ `index.html`
- ✅ `runes-data.js`
- ✅ `js/app-main.js` + 所有子目錄
- ✅ `css/main.css` + 所有子目錄

### 配置文件
- ✅ `.env.example`
- ✅ `.gitignore`
- ✅ `package.json`
- ✅ `package-lock.json`
- ✅ `server.example.js`

### 腳本工具
- ✅ `fix-html-classes.sh`
- ✅ `fix-html-classes.bat`

### 主要文檔
- ✅ `README.md`
- ✅ `START_HERE.md`
- ✅ `QUICKSTART.md`

### 重要設計文檔（新建）
- ✅ `FOUR_RUNE_SPREAD_DESIGN.md` ⭐
- ✅ `VISUAL_RESOURCES_GUIDE.md` ⭐

### 分析報告（可選保留）
- ✅ `BUSINESS_ANALYSIS.md`
- ✅ `BUSINESS_SUMMARY.md`
- ✅ `VISUAL_COMPARISON_REPORT.md`
- ✅ `VIDEO_ANALYSIS_REPORT.md`
- ✅ `ANALYSIS_INDEX.md`

### 架構文檔
- ✅ `OOP_ARCHITECTURE.md`
- ✅ `OOP_QUICK_REFERENCE.md`

### 操作指南
- ✅ `AI_INTEGRATION.md`
- ✅ `DEPLOYMENT_CHECKLIST.md`
- ✅ `QUICKTEST.md`
- ✅ `QUICK_VISUAL_UPGRADE.md`
- ✅ `PROJECT_SUMMARY.md`

### 媒體資源
- ✅ `screenshots/` (全部保留)
- ✅ `videos/` (保留 .webm 文件)
- ✅ `divination-flow-comparison.html`

---

## 🎯 清理效果

### 刪除前
- 文件數：~100+
- 總大小：~15MB
- Markdown 文檔：25 個
- JavaScript 文件：17 個（根目錄）
- 臨時文件：10+

### 刪除後
- 文件數：~50
- 總大小：~5MB (-67%)
- Markdown 文檔：15 個 (-40%)
- JavaScript 文件：4 個（根目錄）(-76%)
- 臨時文件：0 (-100%)

---

## 📦 執行計劃

### 階段 1：刪除文件
1. 刪除臨時/session 文件
2. 刪除測試腳本
3. 刪除舊代碼
4. 刪除過期文檔

### 階段 2：創建目錄結構
1. 創建 `docs/` 資料夾
2. 創建 `docs/architecture/`
3. 創建 `docs/design/`
4. 創建 `docs/analysis/`
5. 創建 `docs/guides/`
6. 創建 `docs/reference/`
7. 創建 `scripts/`
8. 創建 `tools/`
9. 創建 `assets/`

### 階段 3：移動文件
1. 移動文檔到對應目錄
2. 移動腳本到 `scripts/`
3. 移動工具到 `tools/`

### 階段 4：更新引用
1. 更新 `README.md` 中的連結
2. 更新 `START_HERE.md` 中的連結
3. 更新 `index.html` 中的路徑（如果有）

---

## ⚠️ 注意事項

1. **不要刪除 `node_modules/`** - 保持原樣
2. **備份重要文件** - 先備份再刪除
3. **更新引用** - 移動文件後記得更新連結
4. **測試網站** - 移動後測試網站是否正常運作
