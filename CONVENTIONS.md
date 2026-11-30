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

## 2. 目錄結構規範（目標）

```
rune-divination/
├── index.html                  # 應用入口（唯一 HTML 入口）
├── package.json / .gitignore
├── README.md                   # 專案概覽（唯一入口文件，指向 docs/）
├── AGENTS.md                   # 多 agent 協作規範
├── CONVENTIONS.md              # 本檔：結構與編碼規範
│
├── js/                         # 前端邏輯（已分層，維持）
│   ├── models/                 #   資料模型（RuneCard, DivinationSession）
│   ├── managers/               #   單例管理器（UI/Modal/Theme）
│   ├── services/               #   服務（AIInterpreter, CacheService）
│   ├── components/             #   可複用元件（Drawer）
│   ├── effects/                #   視覺特效（Particle/Effects）
│   ├── data/                   #   靜態資料（runes-data.js）← 從根目錄歸位
│   └── app-main.js             #   組裝入口
│
├── css/                        # 樣式（已分層，維持）
│   └── base/ layout/ components/ pages/ utilities/ effects/
│
├── assets/                     # 圖片等靜態資源
├── docs/                       # 所有文件（已分類，維持）
│   └── analysis/ architecture/ design/ guides/ maintenance/
├── scripts/                    # 建置/維護腳本（wt.mjs, cleanup, check-assets）
├── tests/                      # 驗證腳本（pool-run.mjs, *-verify.mjs）← 從根目錄歸位
├── tools/                      # 開發用 HTML 工具
└── examples/                   # 範例（server.example.js）← 從根目錄歸位
```

**根目錄只放**：入口（index.html）、設定（package.json 等）、最上層導覽文件（README / AGENTS / CONVENTIONS）。其餘一律歸位。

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

---

## 5. 當前偏差（待整改，非阻斷）

| 偏差 | 現況 | 目標 |
|---|---|---|
| 根目錄殘留文件 | `NEW_FLOW_COMPLETE.txt` 仍在根 | 移入 `docs/maintenance/` 或刪除 |
| 資料/腳本混入根 | `runes-data.js`（資料）、`pool-run.mjs`（測試入口）、`server.example.js`（範例）仍在根 | 分別歸位 `js/data/`、`tests/`、`examples/`；`js/data/` 目錄尚未建立 |
| 媒體目錄位置 | `screenshots/`、`videos/` 在根目錄 | 可考慮歸入 `assets/` 或 `docs/`（非緊急） |

**已完成整改**（相較前版）：`ASSETS_QUICK_START.md`、`EFFECTS_SUMMARY.txt`、`RECOMMENDATIONS_*` 已從根目錄移除；`START_HERE.md` 已歸入 `docs/`；根目錄 `QUICKSTART.md` 重複版已刪除（`docs/QUICKSTART.md` 為唯一真相）。

> 代碼層（`js/`、`css/`）符合規範。**剩餘整改聚焦**：`runes-data.js` 歸位 `js/data/`（需同步更新 `index.html` 引用）、`pool-run.mjs` 歸位 `tests/`。

---

## 6. 整改執行方式（安全、可回滾）

1. 開 worktree：`node scripts/wt.mjs new refactor/tidy-root "根目錄歸位與文件去重"`。
2. 用 `git mv` 搬檔（保留歷史），**同步改 `index.html` 引用**（如 `runes-data.js` → `js/data/`）。
3. `node pool-run.mjs` 對該 worktree 的 port 驗證 app 正常、無 404。
4. 小步提交 → 合回 `main` → 移除 worktree。

**切記**：此刻專案可能有並行改動，整改前先 `node scripts/wt.mjs list` 看清全局，避免與他人撞車。

---
**維護者**: han (pig3629@gmail.com)
