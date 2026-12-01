# AGENTS.md — 多 Session / Agent 協作體系

> **一句話規則**：本專案已上 git；**主目錄只用來合併，所有開發在各自的 git worktree 裡做**。進來先讀這份，再用 `scripts/wt.mjs` 認領工作區。
>
> **分工**：本檔（AGENTS）定義「協作流程」；結構與編碼規範（東西放哪、怎麼命名、怎麼寫）見 [CONVENTIONS.md](CONVENTIONS.md)。

> ### 🤖 AI 行為守則（所有 session 一致遵守）
> 1. **自己 commit，不問使用者。** 驗證通過後直接 `git add` + `git commit`，不要說「要 commit 嗎？」
> 2. **做完自己檢查能不能點/有沒有壞。** 每次修改後跑 `node pool-run.mjs tests/btn-quick.mjs` 確認。
> 3. **commit message 用 Conventional Commits。** 格式：`<type>(<scope>): <描述>` — 見下方 §8.5。
> 4. **不問「要不要 commit」「確認嗎」之類的廢話。** 測試過了就直接做。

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

### 8.5 commit SOP（**AI 一律自己做，不問使用者**）

> 這是每個 AI session 進來就要記住的：測試全過 = 自己 commit，不是問「要 commit 嗎？」。

#### Step 1：跑快速回歸測試
```bash
node pool-run.mjs tests/btn-quick.mjs   # 最少要過這戒
```
如果是專屬功能，加跑相關的 verify 腳本（e.g. `verify-rune-modal.mjs`）。

#### Step 2：自己 `git add` + `git commit`
```bash
git add <改動的檔案>
# 或全部：
git add -A
git commit -m "<type>(<scope>): <描述>"
```

#### Conventional Commits 格式表

| type | 用途 | 範例 |
|------|------|------|
| `feat` | 新功能 | `feat(modal): 新增符石含義小視窗` |
| `fix` | 修複 bug | `fix: RuneCard.fromJSON 補回 upright/reversed` |
| `style` | 純樣式，不動邏輯 | `style(modal): border 改為灰白 30%` |
| `perf` | 效能改善 | `perf: transition:all 消滅、dead code 移除` |
| `refactor` | 重構，不增功能不修 bug | `refactor: 抄抽 Drawer 共用組件` |
| `test` | 新增或修改測試 | `test: 新增 verify-rune-modal.mjs` |
| `docs` | 文檔更新 | `docs: AGENTS.md 補充 commit SOP` |
| `chore` | 設定、編譯工具 | `chore: 更新 .gitignore` |

**複數不相關的改動分開 commit**，一次發一件事。

#### Step 3：要不要 push / PR？

```
情境一：在 worktree 分支開發  →  commit 到自己的分支，調用 node scripts/wt.mjs rm 前不用 push
情境二：在 main 直接修小問題    →  commit 到 main，不用 PR
情境三：要突顯此次變更   →  git push origin <branch>，再由使用者决定要不要開 PR
```

> **口訣**：本專案是本地開發為主，commit 到 main 就是「已完成」。  
> PR 對滞步重大的功能才需要（可問使用者）。

#### 完整範例
```bash
# 1. 跑測試
node pool-run.mjs tests/btn-quick.mjs
# 輸出: {"pass":true,"summary":"11/11 passed",...}

# 2. commit
git add css/components/modal.css js/app-main.js
git commit -m "fix(modal): 符石含義modal 視覺一致性調整"

# 3. 如果是 worktree 分支，驗證完再合回 main
git checkout main && git merge fix/modal-style && git branch -d fix/modal-style
```

---

## 9. 效能與資源優化規範（Performance & Resource）

> **核心心態**：「我改了 DOM / CSS / Canvas，我就要確認不製造 Reflow / Repaint 爆炸。」
> 效能問題往往無聲無息上線，等使用者回報才知道已經太晚。

---

### 9.1 先懂瀏覽器渲染管線，再動手

```
 JS → Style → Layout → Paint → Composite
       ↑          ↑        ↑        ↑
    CSS 計算   Reflow   Repaint  GPU 合成
                (貴)     (中)     (便宜)
```

| 階段 | 觸發條件 | 代價 | 範例屬性 |
|---|---|---|---|
| **Reflow（回流）** | 改變幾何：尺寸、位置、DOM 結構 | 🔴 最貴，整棵樹重算 | `width`、`height`、`margin`、`top`、`font-size`、`display` |
| **Repaint（重繪）** | 改變外觀但不影響佈局 | 🟡 中等 | `color`、`background`、`border-color`、`box-shadow` |
| **Composite（合成）** | 只動 transform / opacity | 🟢 便宜，GPU 完成 | `transform`、`opacity` |

**目標**：動畫盡量停在 Composite 層；無法避免時批次觸發、不在熱路徑裡反覆打斷。

---

### 9.2 Reflow 防治規則（強制）

#### ❌ 禁止：交錯讀寫 DOM（Forced Synchronous Layout）
```js
// 壞 — 每次讀都強制觸發 Reflow
for (const el of elements) {
  const h = el.offsetHeight;        // 讀 → 強制 Layout
  el.style.height = (h + 10) + 'px'; // 寫 → 下一次讀又要重算
}
```

#### ✅ 正確：先批次讀，再批次寫
```js
// 好 — 只 Reflow 一次
const heights = elements.map(el => el.offsetHeight);  // 批次讀
elements.forEach((el, i) => el.style.height = (heights[i] + 10) + 'px'); // 批次寫
```

#### 常見「讀」就觸發 Reflow 的屬性（碰到要警覺）
```
offsetTop / offsetLeft / offsetWidth / offsetHeight
scrollTop / scrollLeft / scrollWidth / scrollHeight
clientTop / clientWidth / clientHeight
getBoundingClientRect() / getComputedStyle()
```

---

### 9.3 動畫：只用 Composite 屬性

```css
/* ✅ 只觸發 Composite（GPU 合成層） */
.card { transition: transform 0.3s ease, opacity 0.3s ease; }
.card:hover { transform: translateY(-4px); opacity: 0.9; }

/* ❌ 觸發 Reflow */
.card:hover { top: -4px; margin-top: -4px; }

/* ❌ 觸發 Repaint */
.card:hover { box-shadow: 0 8px 24px rgba(0,0,0,.4); } /* 可接受但要節制 */
```

#### 提升為獨立合成層（謹慎使用，不要濫用）
```css
/* 告訴瀏覽器「這個元素會動」→ 提前建立 GPU 層 */
.canvas-overlay { will-change: transform; }

/* 動完後移除，避免記憶體浪費 */
/* JS: el.style.willChange = 'auto'; */
```

> ⚠️ `will-change` 濫用會增加 GPU 記憶體用量。只給「確定會頻繁動」的元素加。

---

### 9.4 Canvas 效能（本專案核心，FloatingRunesCanvas / CardShuffleCanvas 等）

#### DPR（devicePixelRatio）必須正確處理
```js
// ✅ 正確：物理像素 = CSS 尺寸 × DPR
const dpr = Math.min(window.devicePixelRatio || 1, 2); // 限制最大 2 倍，避免 4K 爆記憶體
canvas.width  = cssWidth  * dpr;
canvas.height = cssHeight * dpr;
canvas.style.width  = cssWidth  + 'px';
canvas.style.height = cssHeight + 'px';
ctx.scale(dpr, dpr); // 之後所有 draw call 用 CSS 座標就好
```

#### 動畫用 `requestAnimationFrame`，不用 `setInterval`
```js
// ✅ 瀏覽器控制幀率，頁面隱藏時自動暫停
let rafId;
function draw() {
  ctx.clearRect(0, 0, w, h);
  // ... render
  rafId = requestAnimationFrame(draw);
}
rafId = requestAnimationFrame(draw);

// 離開頁面或元件銷毀時必須停止
function destroy() { cancelAnimationFrame(rafId); }
```

#### 減少不必要的 clear + redraw（靜態層分離）
```js
// 背景很少變 → 畫到 offscreenCanvas，主 canvas 只疊動態層
const bg = new OffscreenCanvas(w, h);
const bgCtx = bg.getContext('2d');
renderBackground(bgCtx); // 只算一次

// 每幀：只清主 canvas，直接 blit 背景
function draw() {
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(bg, 0, 0);  // 超便宜
  renderParticles(ctx);      // 只算動態部分
  requestAnimationFrame(draw);
}
```

#### 避免熱路徑裡讀 `canvas.width` / `ctx.getImageData`
```js
// ❌ 每幀讀 canvas 屬性 → 強制同步
function draw() {
  const w = canvas.width; // 每幀讀
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ✅ 快取到變數
const { width: W, height: H } = canvas;
function draw() { ctx.clearRect(0, 0, W, H); }
```

---

### 9.5 JS 效能規則

#### 防抖（Debounce）vs 節流（Throttle）
```js
// Debounce：等停止操作後才執行（輸入框搜尋、resize 重算）
function debounce(fn, ms) {
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
window.addEventListener('resize', debounce(handleResize, 200));

// Throttle：每隔固定時間最多執行一次（scroll 事件、mousemove）
function throttle(fn, ms) {
  let last = 0;
  return (...args) => { const now = Date.now(); if (now-last >= ms) { last=now; fn(...args); } };
}
window.addEventListener('mousemove', throttle(handleMove, 16)); // ~60fps
```

#### 記憶體洩漏防治（強制）
```js
class MyComponent {
  constructor(el) {
    this.el = el;
    this._onClick = this.handleClick.bind(this); // 保存參考才能移除
    el.addEventListener('click', this._onClick);
    this._rafId = requestAnimationFrame(this._tick.bind(this));
  }

  destroy() {
    // ✅ 必須清除，否則 el 被移除後 listener 仍在記憶體
    this.el.removeEventListener('click', this._onClick);
    cancelAnimationFrame(this._rafId);
    clearTimeout(this._timer);
    this.el = null; // 解除 DOM 參考
  }
}
```

#### 避免大迴圈裡操作 DOM
```js
// ❌ 每次 append 都觸發 Reflow
for (const item of items) {
  const div = document.createElement('div');
  container.appendChild(div); // 1000 次 Reflow
}

// ✅ DocumentFragment 一次插入
const frag = document.createDocumentFragment();
for (const item of items) {
  const div = document.createElement('div');
  frag.appendChild(div);
}
container.appendChild(frag); // 只 Reflow 1 次
```

---

### 9.6 CSS 資源優化

```css
/* ✅ 用 contain 限制 Reflow 影響範圍 */
.modal__content { contain: layout style; } /* 內部改動不影響外部 layout */

/* ✅ 字體防 FOUT（無樣式閃爍） */
@font-face { font-display: swap; } /* 先用 fallback，字體載入後替換 */

/* ❌ 過長的 selector chain → 樣式計算慢 */
div.container > ul.list > li.item > a.link > span { } /* 壞 */
.link__label { } /* 好，BEM 一層就夠 */
```

---

### 9.7 資源載入優化

| 資源 | 規則 |
|---|---|  
| 圖片 | 超過 100KB → 壓縮或改 WebP；`<img loading="lazy">` 用於非首屏 |
| Canvas 圖片素材 | `new Image()` 預載後再進 RAF 迴圈，不要在 `draw()` 裡 `new Image()` |
| JS 檔案 | 非首屏邏輯（圖鑑、歷史）→ 考慮 `import()` 動態載入 |
| 第三方腳本 | 加 `async` 或 `defer`；不阻塞首屏渲染 |
| 字體 | `<link rel="preload" as="font">` 關鍵字體預載 |

---

### 9.8 效能驗證（verify 階段必查）

#### 用 DevTools Performance 面板確認
```
改動動畫 / 大量 DOM 操作後，必須：
1. DevTools → Performance → Record 操作 5 秒
2. 確認 Layout 區塊（紫色）沒有連續密集爆發
3. 確認 Frame 時間 < 16ms（60fps）
4. Long Task（> 50ms）→ 必須拆解或移到 Web Worker
```

#### Playwright 量測 FPS / 長任務
```js
// tests/perf-check.mjs
async (page) => {
  await page.goto(PORT + '/');

  // 量測 Long Tasks（> 50ms 的 JS 阻塞）
  const longTasks = await page.evaluate(() => new Promise(resolve => {
    const tasks = [];
    const obs = new PerformanceObserver(list => {
      tasks.push(...list.getEntries().map(e => e.duration));
    });
    obs.observe({ type: 'longtask', buffered: true });
    setTimeout(() => { obs.disconnect(); resolve(tasks); }, 5000);
  }));

  const worst = Math.max(0, ...longTasks);
  return { longTaskCount: longTasks.length, worstMs: worst.toFixed(1), pass: worst < 100 };
}
```

#### 效能紅線（違反就要修，不能說「之後再說」）

| 指標 | 紅線 | 說明 |
|---|---|---|
| Long Task | > 100ms 就要修 | 超過 50ms 使用者感覺「卡」 |
| Reflow 次數 | 每幀 > 2 次 → 警告 | 連續 Reflow 是幀率殺手 |
| Canvas DPR | 未設定 DPR → 一律補 | 高解析螢幕模糊是品質問題 |
| 記憶體洩漏 | 元件銷毀後仍有 listener → 一律修 | DevTools Memory Snapshot 驗證 |
| `setInterval` 在 RAF 迴圈裡 | ❌ 完全禁止 | 與 RAF 衝突，幀率不穩 |
| 熱路徑裡 `new Object()` / `[]` | 每幀分配 → 要用物件池或快取 | GC pause 造成卡頓 |

---

### 9.9 本專案已知效能敏感點（開發前先看）

| 模組 | 敏感點 | 已知解法 |
|---|---|---|
| `FloatingRunesCanvas` | 每幀清全畫面 + 重繪所有符文 | DPR 限制 ≤ 2、粒子數量依螢幕大小動態調整 |
| `CardShuffleCanvas` | 大量卡片 transform 計算 | 只算可見卡片；用 `OffscreenCanvas` 預渲染卡背 |
| `CardGoldenRiseCanvas` | 每幀 Composite + glow 效果 | `will-change: transform` 提前建 GPU 層；動畫完移除 |
| `ModalManager.show()` | 開 Modal 時 Reflow（display: none → flex） | 改用 `visibility + opacity` 動畫可避開，但目前可接受 |
| `renderRuneLibraryGrid()` | 一次插入 25 個 Canvas 元素 | 已用 innerHTML 批次插入；未來考慮虛擬滾動 |
| `typeWriter()` 解讀文字 | 每字一次 `innerHTML +=` | 改用 `textContent` + `insertAdjacentText` 減少 parse |

---
**維護者**: han (corewise.me@gmail.com) ・ 主分支 `main`
