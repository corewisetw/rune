# AGENTS.md — 多 Session / Agent 協作體系

> **一句話規則**：本專案已上 git；**主目錄只用來合併，所有開發在各自的 git worktree 裡做**。進來先讀這份，再用 `scripts/wt.mjs` 認領工作區。
>
> **分工**：本檔（AGENTS）定義「協作流程」；結構與編碼規範（東西放哪、怎麼命名、怎麼寫）見 [CONVENTIONS.md](CONVENTIONS.md)。

---

## 1. 心智模型（先建立概念）

```
            ┌─────────────────────────────┐
            │   主倉庫 (main)  ＝ 權威源    │  D:/HAN/web/rune-divination
            │   只合併、不在這裡做 feature  │  port 8000
            └──────────────┬──────────────┘
                           │ git worktree（同一倉庫、隔離的工作目錄）
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
   feat/effects      fix/cache        refactor/ui     ← 一個 session 一條分支
   port 8001         port 8002        port 8003        ← 各自獨立、互不覆蓋
   ...wt/feat-effects ...wt/fix-cache  ...wt/refactor-ui
```

三個不變量（violate 任何一個就會重演「並發刪檔導致 app 崩潰」事故）：

1. **一個 session ＝ 一個 worktree ＝ 一條分支 ＝ 一個 port**。
2. **只動自己的 worktree**；主目錄與別人的 worktree 不碰。
3. **main 是權威**：只接受「經過驗證的分支」合併進來。

---

## 2. 結構約定（命名 / 目錄 / 端口，一致才好協作）

| 元素 | 規則 | 範例 |
|---|---|---|
| 分支 | `<type>/<name>`，type ∈ `feat`/`fix`/`refactor`/`docs`/`chore` | `fix/cache-service` |
| worktree 目錄 | `../rune-divination.wt/<type>-<name>`（集中一處，不散落） | `rune-divination.wt/fix-cache-service` |
| 端口 | 主目錄 `8000`；worktree 從 `8001` 起遞增，由工具分配 | `8001`、`8002` … |
| 提交訊息 | Conventional Commits，一次一事 | `fix: CacheService 補回 getAll` |

---

## 3. 生命週期（六個階段，照順序走）

```
 claim ──▶ create ──▶ develop ──▶ verify ──▶ commit/merge ──▶ release
 認領端口   建worktree   只改自己的   browser-pool  提交並合回main   移除worktree
 與分支     +登記任務                 驗自己的port                  +釋放端口
```

每個階段對應的指令見第 4 節。**跳過 verify 直接 merge 是禁止的**。

---

## 4. 統一入口：`scripts/wt.mjs`（把上面結構一鍵落地）

```bash
# 在主倉庫根執行
node scripts/wt.mjs new <type>/<name> "<任務描述>"   # claim+create+登記+分配port
node scripts/wt.mjs list                              # 看全局：誰在做什麼、用哪個port
node scripts/wt.mjs rm  <name|branch>                # release：移除worktree+刪分支+釋放port
```

`new` 會自動：建 `../rune-divination.wt/<type>-<name>`、開分支 `<type>/<name>`、分配空閒 port、寫進登記表 `.worktrees.json`，並印出「下一步」。

> 不想用工具也行，原生等價指令：
> `git worktree add ../rune-divination.wt/<type>-<name> -b <type>/<name>`；
> 清理：`git worktree remove <dir> && git branch -d <branch>`。
> 但**請務必自己記得分配不衝突的 port**，並 `git worktree list` 看清全局。

---

## 5. 登記與可見性（怎麼知道別人在幹嘛）

- **權威來源**：`git worktree list`（git 原生追蹤，不會騙人）。
- **補充元資料**：`.worktrees.json`（本地狀態，已 gitignore）記錄每條 worktree 的 **port / 任務 / 建立時間**，`node scripts/wt.mjs list` 一次看全。
- 動手前先 `list` 一遍：**看到不是自己建的 worktree / 分支 / port，一律不碰**，要動先問使用者。

---

## 6. 驗證（verify 階段）：用 BrowserPool，不要開開關關瀏覽器

常駐共用池 `:9302`，用倉庫根的 `pool-run.mjs` 跑 Playwright：

```bash
node pool-run.mjs <測試.mjs>      # 測試檔 = 一個 async (page) => { ...; return 結果 }
```

- `page.goto` 指向**自己 worktree 的 port**（如 `http://localhost:8001/`），不要驗到別人的站。
- 截圖用**絕對路徑**寫到自己的 worktree 底下。
- 瀏覽器會快取 JS，測試開頭關快取：
  `const cdp = await page.context().newCDPSession(page); await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});`
- 池的完整用法：`~/.claude/skills/browser-pool`。

---

## 7. 紅線（違反就會製造事故）

- ❌ 不在主目錄直接做 feature 開發；❌ 不改別人的 worktree。
- ❌ 不把機密入庫：`.env`、`*.key`、`*.pem`、`credentials*.json`、`auth.json` 等已被 `.gitignore` 擋下；只留 `.env.example` 占位模板。送出前 `git status` 自檢。
- ❌ 不跳過 verify 就合併；❌ 一次提交塞很多無關改動。
- ✅ 刪/搬檔案必須同步更新所有引用（事故主因：`cache-manager.js` 被刪改成 `js/services/CacheService.js`，卻沒改 `index.html` 與呼叫端）。

---
**維護者**: han (pig3629@gmail.com) ・ 主分支 `main`
