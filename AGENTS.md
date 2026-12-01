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
| worktree 目錄 | `.wt/<type>-<name>`（專案內部、已 gitignore） | `.wt/fix-cache-service` |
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

`new` 會自動：建 `.wt/<type>-<name>`、開分支 `<type>/<name>`、分配空閒 port、寫進登記表 `.worktrees.json`，並印出「下一步」。

> 不想用工具也行，原生等價指令：
> `git worktree add .wt/<type>-<name> -b <type>/<name>`；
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
node pool-run.mjs tests/<腳本>.mjs   # 腳本 = async (page) => { ...; return 結果 }
```

- `page.goto` 指向**自己 worktree 的 port**（如 `http://localhost:8001/`），不要驗到別人的站。
- 截圖用**絕對路徑**寫到自己的 worktree 底下。
- 瀏覽器會快取 JS，測試開頭關快取：
  `const cdp = await page.context().newCDPSession(page); await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});`
- 池的完整用法：`~/.claude/skills/browser-pool`。

> ⚠️ **AI 必讀**：「怎麼跑」只是工具說明；「何時跑、跑完怎辦、腳本怎麼留」見 **§8 自我驗證協議**，那裡才是強制規範。

---

## 7. 紅線（違反就會製造事故）

（§8 的「不跑完 e2e 就說完成」也屬紅線，放在下面獨立說明。）

- ❌ 不在主目錄直接做 feature 開發；❌ 不改別人的 worktree。
- ❌ 不把機密入庫：`.env`、`*.key`、`*.pem`、`credentials*.json`、`auth.json` 等已被 `.gitignore` 擋下；只留 `.env.example` 占位模板。送出前 `git status` 自檢。
- ❌ 不跳過 verify 就合併；❌ 一次提交塞很多無關改動。
- ✅ 刪/搬檔案必須同步更新所有引用（事故主因：`cache-manager.js` 被刪改成 `js/services/CacheService.js`，卻沒改 `index.html` 與呼叫端）。

---

## 8. AI 自我驗證協議（改完必須自己跑，不等使用者發現 bug）

> **核心心態**：「我改了，所以我驗。」不跑完 e2e 就說「完成了」等同交了半成品。

### 8.1 強制循環：改 → 驗 → 修 → 再驗，直到綠燈

```
改程式碼
   │
   ▼
寫 / 選 測試腳本
   │
   ▼
node pool-run.mjs tests/<腳本>.mjs
   │
   ├─ ❌ 有失敗 ──▶ 看錯誤 → 改程式碼 → 回到「跑腳本」
   │
   └─ ✅ 全過   ──▶ 腳本存入 tests/ + git add → 可以 commit
```

**跳過這個循環 = 違反紅線（§7）。**

### 8.2 先查現有腳本，不重複造輪子

**`tests/` 裡已有完整工具庫**，詳見 [`tests/README.md`](tests/README.md)。
動手寫新腳本前先查：

| 我想做的事 | 直接用 |
|---|---|
| 驗洗牌 + 翻牌流程有沒有壞 | `tests/verify-flip-shuffle.mjs` |
| 驗 API 錯誤後 UI 狀態 | `tests/verify-error-handling.mjs` |
| 全流程視覺截圖（Desktop + Mobile） | `tests/ux-review.mjs` |
| 診斷背景/Canvas/CSS 變數 | `tests/self-review.mjs` |
| 開始按鈕點不到？ | `tests/debug-startbtn.mjs` |
| 動畫有問題？ | `tests/inspect-animations.mjs` |

**只需改兩個變數就能用**（腳本頂部）：
```js
const PORT = 'http://localhost:8001';                              // ← 你的 port
const SHOT = 'D:/HAN/web/rune-divination/.wt/<你的目錄>/tests/shots/'; // ← 截圖目錄
```

**只有在現有腳本沒涵蓋的功能時才寫新的**，模板如下：
```js
// tests/<功能>-verify.mjs
// 偵測目標：<描述在驗什麼、為什麼寫它>
// 跑法：node pool-run.mjs tests/<功能>-verify.mjs
async (page) => {
  const PORT = 'http://localhost:8001'; // ← 改成你的 port
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto(PORT + '/');

  const ok1 = (await page.title()).includes('盧恩');

  await page.click('#some-button');
  await page.waitForSelector('.some-result', { timeout: 5000 });
  const ok2 = await page.isVisible('.some-result');

  await page.screenshot({
    path: 'D:/HAN/web/rune-divination/.wt/<你的目錄>/verify-shot.png'
  });

  return { ok1, ok2, pass: ok1 && ok2 };
};
```

### 8.3 重複性問題 → 腳本長期留存，不只修掉就算

遇到「這個 bug 以後可能再出現」的問題（例如：CSS class 對不上、API 失敗後 UI 卡死、動畫被打斷），**不要只是修掉就算**，要：

1. 在 `tests/` 寫一支能**重現並驗證**這個問題已修好的腳本。
2. `git add tests/<腳本>.mjs` → 和修復一起 commit。
3. 未來任何人改到相關程式碼，先跑這支腳本確認沒有 regression。

這樣「修過一次的 bug 不會因為別人的改動偷偷復活」。

### 8.4 什麼時候可以說「完成」

| 狀況 | 能不能說完成 |
|---|---|
| 改了程式碼，但沒跑 e2e | ❌ 不行 |
| 跑了 e2e，但有項目失敗，沒修 | ❌ 不行 |
| 跑了 e2e 全過，但腳本一次性沒存 `tests/` | ⚠️ 下次還要重寫；除非是偵錯用的臨時腳本 |
| 跑了 e2e 全過，腳本存入 `tests/` + git | ✅ 可以 commit + merge |

---
**維護者**: han (pig3629@gmail.com) ・ 主分支 `main`
