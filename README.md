# 盧恩符石占卜網站 🔮

一個優雅、直覺的線上盧恩符石占卜網站，支援多裝置使用（手機、平板、電腦），並整合 AI 輔助解讀占卜結果。

---

## 📋 分析後的建議文檔

**所有建議都在這裡** ⭐：[RECOMMENDATIONS_INDEX.md](RECOMMENDATIONS_INDEX.md)

**快速參考**：[RECOMMENDATIONS_QUICK_REF.txt](RECOMMENDATIONS_QUICK_REF.txt)

**TOP 3 推薦**：
1. 🥇 [VISUAL_RESOURCES_GUIDE.md](docs/design/VISUAL_RESOURCES_GUIDE.md) - 25 個 Gemini Prompts + 完整視覺程式碼
2. 🥈 [FOUR_RUNE_SPREAD_DESIGN.md](docs/design/FOUR_RUNE_SPREAD_DESIGN.md) - 完整 4 陣 UI/UX 設計
3. 🥉 [QUICK_VISUAL_UPGRADE.md](docs/guides/QUICK_VISUAL_UPGRADE.md) - 1-3 小時快速升級

---

## ✨ 功能特色

### 核心功能
- 📱 **響應式設計** - 完美支援手機、平板、電腦
- 🔮 **兩種占卜模式**
  - 三石陣占卜：探索過去、現在、未來
  - 單石占卜：Yes or No 快速指引
- 🤖 **AI 智慧解讀** - 提供個性化的占卜解釋
- 🎨 **優雅設計** - 深色/淺色主題切換
- 💾 **智能快取** - 自動保存和清理占卜記錄

### 快取管理
- ✅ 自動保存最近 50 筆占卜記錄
- ⏰ 30 天自動過期清理
- 🔄 每 24 小時自動清理過期記錄
- 📊 快取統計和容量監控
- 💫 支援匯入/匯出備份

### 盧恩符石系統
- 📚 完整的 24 個 Elder Futhark 符石
- ⚡ 正位與逆位解釋
- 🎯 針對不同問題類別的解讀
- 🌟 豐富的符石含義和關鍵字

## 🚀 快速開始

### 📖 文檔導航

- **[START_HERE.md](START_HERE.md)** - 完整入門指南
- **[QUICKSTART.md](QUICKSTART.md)** - 快速啟動
- **[docs/INDEX.md](docs/INDEX.md)** - 完整文檔索引

### 本地運行

1. **下載專案**
   ```bash
   cd rune-divination
   ```

2. **開啟網站**
   
   方法一：直接開啟 `index.html`
   - 雙擊 `index.html` 文件即可在瀏覽器中打開

   方法二：使用本地伺服器（推薦）
   ```bash
   # 使用 Python
   python -m http.server 8000
   
   # 或使用 Node.js
   npx serve
   ```

3. **訪問網站**
   - 瀏覽器打開 `http://localhost:8000`

## 📁 專案結構

```
rune-divination/
├── index.html              # 主 HTML 文件
├── styles.css              # 樣式表
├── app.js                  # 主應用邏輯
├── runes-data.js           # 盧恩符石數據
├── cache-manager.js        # 快取管理系統
├── screenshots/            # 參考截圖
│   ├── 01-homepage.png
│   ├── 02-after-start.png
│   ├── 03-mobile.png
│   └── 04-tablet.png
├── analyze-tarot-site.js   # 參考網站分析腳本
└── README.md               # 說明文件
```

## 🎨 設計參考

本專案參考了 [OpenFate 塔羅網站](https://openfate.ai/zh-hant/tarot) 的設計風格：
- 深色神秘的配色方案
- 簡潔直覺的 UI/UX
- 流暢的動畫效果
- 優雅的卡片設計

## 🤖 AI 整合指南

目前 AI 解讀使用模擬數據。要整合真實的 AI API，請按以下步驟操作：

### 整合 OpenAI API

1. **修改 `app.js` 中的 `getAIInterpretation` 方法**：

```javascript
async getAIInterpretation() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const contentDiv = document.getElementById('interpretationContent');
    
    loadingIndicator.classList.remove('hidden');
    contentDiv.innerHTML = '';
    
    try {
        const prompt = this.buildInterpretationPrompt();
        
        // 調用 OpenAI API
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer YOUR_API_KEY_HERE`
            },
            body: JSON.stringify({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: '你是一位專業且溫暖的盧恩符石占卜師。'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.8,
                max_tokens: 800
            })
        });
        
        const data = await response.json();
        const interpretation = data.choices[0].message.content;
        
        await this.typeWriter(contentDiv, interpretation);
        this.saveDivinationToCache(interpretation);
        
    } catch (error) {
        console.error('AI 解讀失敗:', error);
        await this.simulateAIResponse(this.buildInterpretationPrompt());
    } finally {
        loadingIndicator.classList.add('hidden');
    }
}
```

2. **安全性建議**：
   - ⚠️ **不要**在前端直接暴露 API 密鑰
   - ✅ **建議**建立後端 API 代理
   - ✅ 使用環境變數管理密鑰

### 建立後端 API 代理（推薦）

創建 `server.js`：

```javascript
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post('/api/interpret', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        const completion = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: '你是一位專業且溫暖的盧恩符石占卜師。'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.8,
            max_tokens: 800
        });
        
        res.json({
            interpretation: completion.choices[0].message.content
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'AI 解讀失敗' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
```

然後修改前端調用：

```javascript
// 在 app.js 中
const response = await fetch('http://localhost:3000/api/interpret', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        prompt: this.buildInterpretationPrompt()
    })
});

const data = await response.json();
const interpretation = data.interpretation;
```

### 其他 AI 服務選項

- **Claude API** (Anthropic)
- **Gemini API** (Google)
- **Azure OpenAI**
- **本地 LLM** (Ollama, LM Studio)

## 🎯 使用流程

1. **選擇占卜類型** - 三石陣或單石占卜
2. **輸入問題** - 可選擇問題類別或直接占卜
3. **抽取符石** - 憑直覺選擇符石
4. **查看結果** - AI 為你解讀符石的含義
5. **分享或再次占卜** - 與朋友分享或進行下一次占卜

## 💾 快取管理

### 自動清理機制

快取系統會在以下情況自動清理過期記錄：
- 每 24 小時定時清理
- 頁面重新可見時
- 頁面卸載前
- 超過 30 天的記錄自動刪除
- 超過 50 筆記錄時自動刪除最舊的

### 手動管理

在瀏覽器控制台中：

```javascript
// 查看快取統計
cacheManager.getStats()

// 清理過期快取
cacheManager.cleanExpiredCache()

// 清理所有快取
cacheManager.clearAll()

// 匯出備份
cacheManager.export()

// 查看容量
cacheManager.checkCapacity()
```

## 🎨 自訂設計

### 修改配色

在 `styles.css` 中修改 CSS 變數：

```css
:root {
    --accent-primary: #d4af37;  /* 主要金色 */
    --accent-secondary: #f4d03f; /* 次要金色 */
    --bg-primary: #0a0a0a;      /* 主背景 */
    --bg-secondary: #1a1a1a;    /* 次背景 */
}
```

### 修改符石數據

編輯 `runes-data.js` 中的 `RUNES_DATA` 陣列來自訂符石資訊。

## 🌐 部署

### Netlify

1. 將專案推送到 GitHub
2. 在 Netlify 中連接你的倉庫
3. 設定建置命令（無需建置）
4. 部署！

### Vercel

1. 安裝 Vercel CLI：`npm i -g vercel`
2. 在專案目錄執行：`vercel`
3. 按照提示完成部署

### GitHub Pages

1. 將專案推送到 GitHub
2. 在倉庫設定中啟用 GitHub Pages
3. 選擇主分支作為來源
4. 訪問 `https://username.github.io/repo-name`

## 💼 資源管理

### 💾 添加符石卡片圖片

使用 AI 工具（Gemini, Midjourney...）生成 25 張符石卡片：

```bash
# 1. 閱讀 Prompts
docs/design/VISUAL_RESOURCES_GUIDE.md

# 2. 生成圖片，命名為 rune-01-fehu.png ~ rune-25-wyrd.png

# 3. 放置到
assets/images/runes/

# 4. 檢查資源
node scripts/check-assets.js

# 5. 自動更新路徑
node scripts/update-rune-images.js
```

**詳細指南**：[ASSETS_QUICK_START.md](ASSETS_QUICK_START.md) ⭐

### 📁 資源目錄結構

```
assets/
├── images/
│   ├── runes/           # 25 張符石卡片 (必須) ⭐
│   ├── backgrounds/     # 背景圖片 (可選)
│   └── ui/              # UI 元素 (可選)
├── icons/              # 圖示 (可選)
├── fonts/              # 字型 (可選)
└── sounds/             # 音效 (可選)
```

**完整文檔**：`assets/ASSETS_GUIDE.md`

---

## 📱 瀏覽器支援

- ✅ Chrome (最新版)
- ✅ Firefox (最新版)
- ✅ Safari (最新版)
- ✅ Edge (最新版)
- ✅ 手機瀏覽器 (iOS Safari, Chrome Mobile)

## 📁 專案結構

```
rune-divination/
├── 📄 核心文件
│   ├── index.html           # 主頁面
│   ├── runes-data.js        # 25 個盧恩符石資料
│   ├── package.json         # 專案配置
│   ├── .env.example         # 環境變數範例
│   ├── .gitignore           # Git 忽略文件
│   └── server.example.js    # 服務器範例
│
├── 📂 css/                 # 模組化 CSS (OOCSS)
│   ├── base/              # 基礎樣式
│   ├── components/        # 組件樣式
│   ├── layout/            # 版面配置
│   ├── pages/             # 頁面樣式
│   ├── utilities/         # 工具類
│   └── main.css           # 主 CSS 文件
│
├── 📂 js/                  # OOP JavaScript
│   ├── app-main.js        # 主應用程式
│   ├── managers/          # 管理器 (UI, Modal, Theme)
│   ├── models/            # 數據模型 (Session, Card)
│   ├── services/          # 服務 (AI, Cache)
│   └── components/        # UI 組件
│
├── 📂 docs/                # 文檔目錄 ⭐
│   ├── INDEX.md           # 文檔索引
│   ├── architecture/      # 架構文檔
│   ├── design/            # 設計文檔 (🎉 4陣設計、視覺資源)
│   ├── analysis/          # 分析報告
│   ├── guides/            # 操作指南
│   └── reference/         # 參考資料
│
├── 📂 scripts/             # 腳本工具
│   ├── fix-html-classes.sh
│   └── fix-html-classes.bat
│
├── 📂 tools/               # 測試工具
│   └── divination-flow-comparison.html
│
├── 📂 assets/              # 資源文件
│   ├── images/
│   ├── fonts/
│   └── icons/
│
├── 📷 screenshots/        # 截圖
└── 🎥 videos/              # 測試視頻
```

### 重要文檔

- **🚀 快速開始**
  - [START_HERE.md](START_HERE.md) - 完整入門指南
  - [QUICKSTART.md](QUICKSTART.md) - 5 分鐘快速啟動
  
- **🎉 最新設計**
  - [docs/design/FOUR_RUNE_SPREAD_DESIGN.md](docs/design/FOUR_RUNE_SPREAD_DESIGN.md) - 4 陣占卜設計
  - [docs/design/VISUAL_RESOURCES_GUIDE.md](docs/design/VISUAL_RESOURCES_GUIDE.md) - 視覺資源指南
  
- **📚 完整文檔**
  - [docs/INDEX.md](docs/INDEX.md) - 所有文檔索引

## 🧪 清理與維護

### 資料夾整理

如果需要重新整理資料夾：

```bash
# Windows
cleanup.bat

# Linux/Mac
bash cleanup.sh
```

會自動：
- ✅ 刪除過期測試腳本
- ✅ 刪除臨時文件
- ✅ 整理文檔結構
- ✅ 創建索引文件

## 📝 TODO

未來可以添加的功能：

- [x] 4 陣占卜設計 ✅
- [x] 視覺資源指南 ✅
- [x] OOP 架構重構 ✅
- [ ] 實作 4 陣占卜 UI
- [ ] 生成 25 張符石卡片圖案
- [ ] 添加星空背景動畫
- [ ] 添加點擊粒子爆炸效果
- [ ] 會員系統（可選）
- [ ] 占卜歷史記錄頁面
- [ ] 盧恩符石詳細介紹頁面
- [ ] 音效和背景音樂
- [ ] PWA 支援（離線使用）
- [ ] 多語言支援
- [ ] 社群分享功能增強

## 📄 授權

MIT License

## 🙏 致謝

- 參考設計：[OpenFate](https://openfate.ai)
- 盧恩符石資料：Elder Futhark 傳統體系
- 開發工具：Playwright, VS Code

## 📧 聯絡

如有問題或建議，歡迎聯繫！

---

**祝你占卜愉快！願盧恩符石為你指引方向。** 🔮✨
