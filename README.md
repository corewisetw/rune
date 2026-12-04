# 盧恩符石占卜 🔮

> 免費線上盧恩符石占卜，結合古老北歐 Elder Futhark 智慧與 AI 輔助解讀。  
> 靜態網站 · Cloudflare Pages 部署 · 多語言（zh-TW / en / ja）

---

## ✨ 功能特色

| 功能 | 說明 |
|---|---|
| 🔮 四石陣占卜 | 總體建議 + 過去・現在・未來 四張符石 |
| 🔮 三石陣占卜 | 探索過去・現在・未來 |
| 🔮 單石占卜 | 快速指引 |
| 🤖 AI 解讀 | 多語言輸出，JSON 共同語言層確保翻譯不失真 |
| 🌍 多語言 | 可切換繁體中文、English、日本語，並記住選擇 |
| 📚 符石圖鑑 | 24 個 Elder Futhark 符石獨立 SEO 內容頁 |
| 💾 占卜紀錄 | LocalStorage 自動儲存，30 天保留 |
| 🛡️ Rate Limit | 每日免費 3 次，防止 AI API 被濫用 |
| ☕ Ko-fi 贊助 | `ko-fi.com/corewise` |
| 📱 響應式 | 手機・平板・桌面全支援 |

---

## 🚀 本地開發

```bash
# 1. clone 後進目錄
cd rune-divination

# 2. 啟動靜態伺服器
npx serve -l 8000
# 或
python -m http.server 8000

# 3. 開啟瀏覽器
# http://localhost:8000
```

> **多 session 開發**：請先讀 `AGENTS.md`，使用 `node scripts/wt.mjs new <type>/<name>` 建立 worktree，不要直接在 main 改動。

---

## ☁️ NVIDIA API / Cloudflare Worker

NVIDIA API key 與 LLM 呼叫都由 Cloudflare Worker 處理，不放進瀏覽器。Worker 有受 Bearer token 保護的 `/admin` JSON 管理頁，可切換 API 開關、active model 與 fallback model；設定儲存在 Cloudflare KV，修改後不必重新部署。Pages 部署至 `https://rune2.corewise.me/` 的 GitHub Actions 設定見 [`docs/guides/CI_DEPLOY.md`](docs/guides/CI_DEPLOY.md)；Worker 部署、Secrets、CORS、限流與日誌追蹤見 [`workers/rune-divination/README.md`](workers/rune-divination/README.md)。

---

## 📁 專案結構

```
rune-divination/
├── index.html                  # 應用入口（唯一 HTML）
├── runes-data.js               # 24 個符石基礎資料
├── pool-run.mjs                # BrowserPool 測試執行入口
├── robots.txt                  # SEO
├── sitemap.xml                 # SEO（26 個 URL）
├── _redirects                  # Cloudflare Pages 路由
│
├── js/
│   ├── app-main.js             # 應用組裝入口
│   ├── models/                 # RuneCard, DivinationSession
│   ├── managers/               # UIManager, ModalManager, ThemeManager
│   ├── services/               # AIInterpreter, CacheService, RateLimiter
│   ├── components/             # Drawer
│   ├── effects/
│   │   └── canvas/             # Canvas 特效包
│   │       ├── RuneCardRenderer.js
│   │       ├── CanvasEffectsManager.js
│   │       ├── backgrounds/    # AuroraNebulaCanvas 等
│   │       ├── card-effects/   # CardMistRevealCanvas 等
│   │       ├── click-effects/  # RuneAscendCanvas 等
│   │       └── shuffle-effects/# CardShuffleCanvas
│   └── data/
│       ├── i18n.js             # 語系 registry、UI 文案與符石語系資源
│       └── runes-extended.js   # 24 個符石 SEO 擴充資料
│
├── css/
│   ├── main.css                # 主 CSS（@import 匯總）
│   ├── base/                   # 變數、重置、字型
│   ├── components/             # 按鈕、卡片、Modal、Footer 等
│   ├── layout/                 # 容器、頁面切換
│   ├── pages/                  # result.css 等頁面專屬
│   └── utilities/              # 工具類
│
├── assets/
│   ├── icons/                  # favicon、kofi-btn.png、og-image（待補）
│   ├── images/
│   │   ├── backgrounds/        # 背景圖（6 張）
│   │   ├── card-backs/         # 牌背（5 張）
│   │   └── runes/              # 符石圖（25 張）
│   ├── fonts/
│   └── sounds/
│
├── runes/                      # 24 個符石 SEO 內容頁（自動生成）
│   ├── index.html              # 符石圖鑑目錄
│   ├── fehu.html
│   └── ...（共 24 頁）
│
├── docs/
│   ├── guides/DEPLOY.md        # ⭐ 上架手冊
│   ├── guides/AI_INTEGRATION.md
│   ├── architecture/           # OOP 架構說明
│   ├── design/                 # 設計文件
│   └── maintenance/            # 維護紀錄
│
├── scripts/
│   ├── wt.mjs                  # Worktree 管理工具
│   ├── generate-rune-pages.mjs # 生成 24 個符石頁
│   └── generate-sitemap.mjs   # 生成 sitemap.xml
│
├── tests/                      # E2E 測試腳本（24 支）
│   └── README.md               # 腳本目錄與使用說明
│
├── examples/
│   └── server.example.js       # 後端 API Proxy 範例
│
└── tools/                      # 開發用 HTML 工具
```

---

## 🌍 多語言架構

語系由 `APP_LANGUAGE_REGISTRY` 集中管理：語系 ID、選單名稱、HTML locale、別名、AI 輸出語言與支援的解讀管線能力。選單依 registry 產生，`getSelectedLanguage()` 提供目前語系；解讀時會把語系明確傳給 prompt、API、符石內容與結果 renderer。各語系的完整符石牌義各自維護在 `js/data/rune-content/<locale>.js`（例如 `en.js`、`ja.js`、`zh-TW.js`），renderer 只依目前語系查詢同一套資料介面；檔名使用 canonical locale ID，`JP` 別名會正規化為 `ja`。

AI 解讀採用 **JSON 共同語言層**：

1. `DivinationSession.generatePrompt(lang)` 要求 AI 使用選定語系並輸出 JSON。
2. API 只收到語系 ID `language`；後端以伺服器端 allowlist 對應 AI 輸出語言，不信任客戶端傳入 system 指令。
3. `AIInterpreter.renderJSON(json, lang)` 使用該語系的標籤渲染 HTML。

新增語系時，新增 `js/data/rune-content/<locale>.js` 牌義檔並在 `index.html` 註冊，再於 `APP_LANGUAGE_REGISTRY` 註冊語系 ID、別名、輸出語言與管線能力，補上 `APP_UI_COPY`、`READING_LABELS` 及伺服器端 `server/output-language.js` allowlist，最後更新回歸測試。每份牌義檔使用相同 schema（`displayName`、`meaning`、`keywords`、`upright`、`reversed`），因此新增語系只需編輯該語系檔，不必複製或改寫 renderer。

---

## 📚 SEO 符石頁

```bash
# 重新生成 24 個符石頁（換域名後執行）
node scripts/generate-rune-pages.mjs https://你的域名.com

# 重新生成 sitemap
node scripts/generate-sitemap.mjs https://你的域名.com
```

內容資料在 `js/data/runes-extended.js`（詞源、神話、三面向解讀，zh/en 雙語）。

---

## 🛡️ API 成本防護

- **前端**：`js/services/RateLimiter.js`，localStorage，每日 3 次，零時重置
- **後端**（待實作）：`examples/server.example.js` 為 Express proxy 範例，部署時加 IP rate limit

調整每日上限：`js/app-main.js` 第 47 行
```js
this.rateLimiter = new RateLimiter({ dailyLimit: 3 });
```

---

## 🚀 部署

詳見 **[docs/guides/DEPLOY.md](docs/guides/DEPLOY.md)**。

簡要流程：
1. 準備素材（favicon + og-image → `assets/icons/`）
2. 確定域名，執行換域名指令
3. Push 到 GitHub
4. Cloudflare Pages → Connect to Git → 建置命令留空 → Deploy

---

## 📝 待辦

| 項目 | 狀態 |
|---|---|
| 部署到 Cloudflare Pages | ⏳ 待辦 |
| 購買域名 | ⏳ 待辦 |
| favicon / og-image 素材 | ⏳ 待交付 |
| GA4 分析 | ⏳ 上線後 |
| 後端 AI API Proxy + IP rate limit | ⏳ 有流量後 |
| 社群發文（Dcard / IG） | ⏳ 上線後 |

---

## 📄 授權

MIT License · 維護者：han（pig3629@gmail.com）· 贊助：[ko-fi.com/corewise](https://ko-fi.com/corewise)
