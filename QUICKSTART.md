# 🚀 快速啟動指南

歡迎使用盧恩符石占卜網站！這份指南將幫助你在 5 分鐘內啟動網站。

## 📦 你已經擁有的

✅ 完整的響應式網站（支援手機、平板、電腦）  
✅ 兩種占卜模式（三石陣、單石占卜）  
✅ 24 個完整的盧恩符石數據  
✅ 智能快取系統（自動管理占卜歷史）  
✅ 深色/淺色主題切換  
✅ 優雅的 UI/UX 設計  

## ⚡ 立即開始（3種方法）

### 方法 1：直接開啟（最簡單）

雙擊 `index.html` 文件，即可在瀏覽器中打開！

### 方法 2：使用本地伺服器（推薦）

```bash
# 1. 進入專案目錄
cd rune-divination

# 2. 啟動伺服器
npm start

# 3. 開啟瀏覽器
# 訪問 http://localhost:8000
```

### 方法 3：使用 Python

```bash
# 進入專案目錄
cd rune-divination

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# 訪問 http://localhost:8000
```

## 🎮 開始使用

1. **點擊「開始占卜」** - 在首頁中央的金色按鈕
2. **選擇占卜方式** - 三石陣或單石占卜
3. **輸入問題**（可選）- 或選擇直接占卜
4. **抽取符石** - 憑直覺選擇符石
5. **查看結果** - AI 會為你解讀符石的含義

## 🤖 啟用真實 AI 解讀（可選）

目前網站使用備用解讀系統。要啟用真實的 AI 解讀：

### OpenAI 整合（最簡單）

1. **獲取 API 密鑰**
   - 訪問 https://platform.openai.com/
   - 創建帳戶並獲取 API 密鑰

2. **設置後端**
   ```bash
   # 複製範例文件
   cp server.example.js server.js
   cp .env.example .env
   
   # 安裝依賴
   npm install express cors dotenv openai
   
   # 編輯 .env，添加你的密鑰
   # OPENAI_API_KEY=sk-your-key-here
   ```

3. **啟動後端**
   ```bash
   node server.js
   ```

4. **修改前端**（查看 `AI_INTEGRATION.md` 獲取詳細說明）

詳細整合指南請查看：[AI_INTEGRATION.md](AI_INTEGRATION.md)

## 📱 測試響應式設計

### 在瀏覽器中測試不同裝置

1. 按 `F12` 打開開發者工具
2. 點擊裝置圖標（或按 `Ctrl+Shift+M`）
3. 選擇不同的裝置尺寸：
   - iPhone 12 Pro
   - iPad
   - Desktop

### 在實際裝置上測試

1. 啟動本地伺服器（見上方）
2. 找到你的本機 IP（例如：192.168.1.100）
3. 在手機瀏覽器訪問：`http://192.168.1.100:8000`

## 🎨 自訂設計

### 修改配色

編輯 `styles.css` 的 CSS 變數：

```css
:root {
    --accent-primary: #d4af37;  /* 主要金色 → 改成你喜歡的顏色 */
    --bg-primary: #0a0a0a;      /* 背景黑色 → 改成你喜歡的顏色 */
}
```

### 修改符石資料

編輯 `runes-data.js`，可以：
- 修改符石含義
- 添加更多關鍵字
- 自訂解讀文字

## 🚀 部署到網路

### GitHub Pages（免費）

```bash
# 1. 創建 GitHub 倉庫
# 2. 推送代碼
git init
git add .
git commit -m "初始提交"
git remote add origin https://github.com/你的用戶名/rune-divination.git
git push -u origin main

# 3. 在 GitHub 倉庫設定中啟用 GitHub Pages
# 4. 訪問 https://你的用戶名.github.io/rune-divination
```

### Netlify（免費，更簡單）

1. 訪問 https://netlify.com
2. 拖放 `rune-divination` 文件夾
3. 完成！獲得一個 URL

### Vercel（免費）

```bash
npm i -g vercel
cd rune-divination
vercel
```

## 🔧 常見問題

### Q: 為什麼 AI 解讀是模擬的？

A: 為了保護 API 密鑰安全。查看 `AI_INTEGRATION.md` 了解如何啟用真實 AI。

### Q: 快取記錄保存在哪裡？

A: 瀏覽器的 localStorage。最多保存 50 筆記錄，30 天後自動清理。

### Q: 如何清理快取？

在瀏覽器控制台（F12）輸入：
```javascript
cacheManager.clearAll()
```

### Q: 可以在手機上用嗎？

A: 當然！網站完全響應式，支援所有裝置。

### Q: 如何修改語言？

A: 目前僅支援繁體中文。如需其他語言，需要翻譯 HTML 和 JS 中的文字。

## 📚 更多資源

- **完整文檔**: [README.md](README.md)
- **AI 整合**: [AI_INTEGRATION.md](AI_INTEGRATION.md)
- **參考截圖**: `screenshots/` 目錄

## 💡 下一步

現在你可以：

1. ✨ 開始使用網站進行占卜
2. 🎨 自訂顏色和設計
3. 🤖 整合真實 AI API
4. 🚀 部署到網路
5. 📱 分享給朋友

## 🎉 開始探索吧！

打開瀏覽器，開始你的盧恩符石占卜之旅！

```bash
npm start
# 或直接雙擊 index.html
```

願盧恩符石為你帶來智慧與指引！ 🔮✨

---

**需要幫助？** 查看其他文檔或提出問題！
