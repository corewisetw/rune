# CONVENTIONS.md — 專案結構與編碼規範

> 四個原則貫穿「資料夾」與「寫程式」：**結構化（各歸其位）・一致性（同類同形）・統一性（單一真相）・可維護（好懂好改好回滾）**。
> 協作流程見 `AGENTS.md`；本文件定義「東西放哪、怎麼命名、怎麼寫」。

---

## 1. 四原則的具體意義

| 原則 | 意義 | 反例（要避免） |
|---|---|---|
| 結構化 | 每個檔案都有唯一合理的歸屬目錄 | 文件、資料、測試腳本全堆在根目錄 |
| 一致性 | 同一類東西用同一種形式（命名、分層、寫法） | class 有的 BEM、有的扁平；檔名大小寫混用 |
| 統一性 | 同一件事只有一個來源（Single Source of Truth） | 根目錄與 `docs/` 各有一份 `QUICKSTART.md` |
| 可維護 | 改一處不漏改引用；重複邏輯抽共用 | 刪檔不改引用導致 404；兩個抽屜各寫一份 |

---

## 2. 目錄結構規範（現況）

```
rune-divination/
├── index.html                  # 應用入口（唯一 HTML）
├── runes-data.js               # 符石基礎資料（待移至 js/data/）
├── pool-run.mjs                # BrowserPool 測試執行入口
├── robots.txt / sitemap.xml / _redirects  # SEO & 路由
├── package.json / .gitignore
├── README.md / AGENTS.md / CONVENTIONS.md
│
├── js/
│   ├── app-main.js             # 組裝入口
│   ├── models/                 # RuneCard, DivinationSession
│   ├── managers/               # UIManager, ModalManager, ThemeManager
│   ├── services/               # AIInterpreter, CacheService, RateLimiter
│   ├── components/             # Drawer
│   ├── effects/
│   │   └── canvas/             # Canvas 特效包（RuneCardRenderer 等）
│   └── data/                   # i18n.js, runes-extended.js
│       └── rune-content/       # zh-TW.js / en.js / ja.js：每個語系一份完整牌義
│
├── css/
│   ├── main.css                # 主 CSS（@import 匯總）
│   └── base/ layout/ components/ pages/ utilities/
│
├── assets/
│   ├── icons/                  # favicon, kofi-btn.png, og-image
│   └── images/
│       ├── backgrounds/        # 背景圖
│       ├── card-backs/         # 牌背圖
│       └── runes/              # 符石圖
│
├── runes/                      # 24 個符石 SEO 頁（自動生成，勿手動改）
├── docs/                       # 所有文件
│   └── guides/DEPLOY.md        # ⭐ 上架手冊
├── scripts/                    # wt.mjs, generate-rune-pages.mjs, generate-sitemap.mjs
├── tests/                      # Node 與 BrowserPool 回歸測試
├── examples/                   # server.example.js（後端 proxy 範例）
├── workers/
│   ├── shared/                 # 可由不同 shell 共用的 LLM config / provider adapter
│   └── rune-divination/        # Cloudflare Worker、管理頁、KV 預設 JSON
└── tools/                      # 開發用 HTML 工具
```

**根目錄只放**：入口、設定、SEO 檔、最上層文件。其餘一律歸位。

---

## 3. 命名一致性

| 對象 | 規則 | 範例 |
|---|---|---|
| 目錄 | 小寫、單數語意 | `js/models/` |
| JS 檔（類別） | PascalCase，一檔一類 | `CacheService.js` |
| JS 檔（非類別） | kebab-case | `runes-data.js`、`app-main.js` |
| CSS 檔 | kebab-case，對應區塊 | `rune-library.css` |
| 文件檔 | kebab-case（新檔）；避免 `SCREAMING_SNAKE` | `quick-start.md` |
| 分支 | `<type>/<name>` | `fix/cache-service` |

---

## 4. 寫程式的統一性

### 4.1 JS 分層職責（依賴只能由上往下）
`models`（純資料） → `services`（邏輯/IO） → `managers`（狀態/DOM） → `components`（可複用 UI） → `app-main`（組裝）。
- 一檔一類、單一職責；對外用明確方法，不互相偷改內部狀態。

### 4.2 CSS 用 BEM，分層放置
`.block__element--modifier`。基礎變數進 `base/`、版面進 `layout/`、元件進 `components/`、頁面專屬進 `pages/`。
- **JS 操作的 class 必須與 CSS 定義一致**（歷史事故：JS 加 `.active`、CSS 卻是 `.modal--active`）。

### 4.3 DRY / 共用優先
同構的東西抽成共用件再給多處用。已落地範例：圖鑑與占卜紀錄共用 `js/components/Drawer.js` + `css/components/drawer.css`（一套抽屜、兩處使用）。

### 4.4 改動的可維護性
- **刪或搬檔案 → 同步更新所有引用**（`index.html` 的 `<script>`、JS 的 `import`/呼叫端）。
- 一次提交只做一件事；訊息用 Conventional Commits。
- 動結構前先 `git status` 乾淨、先開 worktree（見 AGENTS.md）。

### 4.5 符石牌義依語系分檔
- 每個語系在 `js/data/rune-content/<locale>.js` 維護完整牌義，例如 `zh-TW.js`、`en.js`、`ja.js`。
- locale pack 共用同一結構：以 rune slug 為 key，提供 `displayName`、`meaning`、`keywords`、`upright` 與 `reversed`。
- 新增語系時新增對應 locale 檔並在 `index.html` 載入；渲染端透過共用 `getLocalizedRuneContent(rune, locale)` 取資料，不增加語系專用分支。

---

## 5. 已知偏差（低優先，非阻斷）

| 項目 | 現況 | 說明 |
|---|---|---|
| `runes-data.js` | 根目錄 | 應移至 `js/data/`，需同步更新 `index.html` script src，可開 worktree 安全移動 |
| `pool-run.mjs` | 根目錄 | 測試執行入口，放根目錄是慣例，可接受 |
| `screenshots/`、`videos/` | 根目錄（已 gitignore）| 本機產物，不入庫，位置無影響 |

---

## 6. 整改執行方式

任何結構改動都依以下流程：

1. `node scripts/wt.mjs new refactor/<name> "<描述>"` 開 worktree
2. 用 `git mv` 搬檔（保留 git 歷史）
3. 同步更新所有引用（`index.html` / `import` / 路徑字串）
4. `node pool-run.mjs tests/<腳本>.mjs` 對 worktree port 驗證無 404、無 JS 錯誤
5. 小步 commit → merge 回 main → `node scripts/wt.mjs rm <name>`

---
**維護者**: han (pig3629@gmail.com)
