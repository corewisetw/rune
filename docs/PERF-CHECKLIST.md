# 效能 Checklist — Reflow / Repaint / Canvas / 載入

> 根據本專案實際查到並修過的問題整理。  
> 每次改動 DOM / CSS / Canvas 後，對照勾選。  
> 自動驗證：`node pool-run.mjs tests/perf-render-load.mjs`

---

## 一、CSS Transition / Animation

### ✅ 語法確認

- [ ] **`transition` 每個屬性都帶自己的 duration**  
  ```css
  /* ❌ 壞：只有最後一個 box-shadow 有 duration，其他瞬間切換 */
  transition: color, background-color, transform, box-shadow 0.3s ease;

  /* ✅ 好：每個屬性各自帶 duration */
  transition:
    color 0.3s ease,
    background-color 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s ease;
  ```
  > 本專案曾在 `button.css`、`card.css`、`navbar.css`、`form.css`、  
  > `history.css`、`rune-library.css`、`homepage.css`、`main.css` 共 **16 處** 犯這個錯。

- [ ] **動畫屬性優先用 Composite（不觸發 Layout）**  

  | 屬性 | 觸發 | 建議 |
  |---|---|---|
  | `transform`, `opacity` | Composite ✅ | 動畫首選 |
  | `color`, `background-color`, `border-color`, `box-shadow` | Repaint 🟡 | UI hover 可接受，動畫迴圈不用 |
  | `width`, `height`, `top`, `margin`, `padding` | Reflow 🔴 | 動畫禁用 |

- [ ] **`will-change` 只加在「確定會動」的元素，動完移除**  
  ```css
  /* ✅ hover 時才建 GPU 層，離開後自動移除 */
  .btn:hover { will-change: transform; }
  /* ❌ 全站所有 .btn 常駐 GPU 層 → 浪費顯存 */
  .btn { will-change: transform; }
  ```

---

## 二、Reflow（版面重算）防治

### ✅ 讀寫分離

- [ ] **禁止在迴圈裡交錯讀寫 DOM**  
  ```js
  // ❌ 壞：每次讀都強制觸發 Reflow
  elements.forEach(el => {
    const h = el.offsetHeight;        // 讀 → 強制 Layout
    el.style.height = (h + 10) + 'px'; // 寫 → 下一次讀又重算
  });

  // ✅ 好：先批次讀，再批次寫（只 Reflow 一次）
  const heights = elements.map(el => el.offsetHeight);
  elements.forEach((el, i) => el.style.height = (heights[i] + 10) + 'px');
  ```

- [ ] **下列屬性讀取會立刻觸發 Reflow（熱路徑要快取）**  
  ```
  offsetTop / offsetLeft / offsetWidth / offsetHeight
  scrollTop / scrollLeft / scrollWidth / scrollHeight
  clientTop / clientWidth / clientHeight
  getBoundingClientRect() / getComputedStyle()
  ```

### ✅ RAF 熱路徑（每幀 60fps）

- [ ] **`getComputedStyle()` 不放進 `_loop()`**  
  本專案 `CardHoverAuraCanvas._loop()` 曾在每幀呼叫 `getComputedStyle(el).borderTopLeftRadius`  
  → **修法：在 `pointerover` 時讀一次、快取到 `this._cachedBorderRadius`**

- [ ] **`getBoundingClientRect()` 在 RAF 中是否必要？**  
  `CardHoverAuraCanvas` 需要每幀讀以追蹤 hover 卡片位置 → 可接受（位置隨時可能變）  
  但若目標是靜態元素 → 在 `mouseenter` 讀一次並快取。

- [ ] **canvas 屬性讀取快取到區域變數**  
  ```js
  // ❌ 每幀讀 canvas.width
  function draw() { ctx.clearRect(0, 0, canvas.width, canvas.height); }

  // ✅ 快取
  const W = canvas.width, H = canvas.height;
  function draw() { ctx.clearRect(0, 0, W, H); }
  ```

- [ ] **`sort()` 移出 RAF 迴圈**  
  `FloatingRunesCanvas` 曾在每幀 sort 符文陣列 → **修法：移到 `resize()` 裡只排一次**

---

## 三、Canvas 效能

### ✅ DPR（devicePixelRatio）

- [ ] **canvas bitmap 設為 CSS 尺寸 × DPR（限制最大 2×）**  
  ```js
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width  = cssW * dpr;
  canvas.height = cssH * dpr;
  canvas.style.width  = cssW + 'px';
  canvas.style.height = cssH + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // 之後用 CSS 座標寫
  ```

- [ ] **viewport 改變時 canvas bitmap 要更新**  
  用 `ResizeObserver` 而非 `window.resize + debounce`  
  ```js
  const ro = new ResizeObserver(entries => {
    const { width, height } = entries[0].contentRect;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = Math.round(width  * dpr);
    canvas.height = Math.round(height * dpr);
  });
  ro.observe(canvas);
  ```

### ✅ Canvas 動畫角色分工（本專案最常踩的坑）

- [ ] **Canvas 只負責「動畫期間」，動畫後改由 CSS 顯示**  
  ```
  翻牌動畫（canvas 負責）
    ↓ 完成
  --flipped CSS class 加上，CSS front face 淡入（0.2s）
    ↓ 320ms 後
  canvas.style.visibility = 'hidden'   ← 交棒
  ```
  > **本專案踩過**：canvas 翻牌後繼續覆蓋 CSS front face，  
  > viewport 改變（F12/tablet）時 canvas 比例跑掉 → 卡片變暗。  
  > CSS front face 有 `brightness(1.2)` + 自動縮放，更可靠。

- [ ] **背景 canvas 加 debounce resize（200ms）**  
  ```js
  this._onResize = () => {
    clearTimeout(this._resizeTimer);
    this._resizeTimer = setTimeout(() => this.resize(), 200);
  };
  ```

- [ ] **gradient 快取到 instance，只在 resize 重建**  
  `FloatingRunesCanvas` 曾每幀 `createRadialGradient()` → **修法：快取 `this._bgGradient`**

- [ ] **動畫用 `requestAnimationFrame`，不用 `setInterval`**  
  `setInterval` 在 RAF 迴圈中是禁止的（幀率不穩、無法隨頁面暫停）

- [ ] **`new Image()` 在迴圈外預載，不在 `draw()` 裡 new**

### ✅ Canvas 生命週期

- [ ] **元件銷毀時必須 `cancelAnimationFrame` + `removeEventListener`**  
  ```js
  destroy() {
    cancelAnimationFrame(this.rafId);
    clearTimeout(this._resizeTimer);
    window.removeEventListener('resize', this._onResize);
    if (this._ro) this._ro.disconnect();
  }
  ```

---

## 四、JS 效能

### ✅ 記憶體分配

- [ ] **迴圈內不 `new` 物件（尤其是熱路徑）**  
  ```js
  // ❌ secureShuffle 曾在迴圈內每次 new Uint32Array(1)（25 次分配）
  for (let i = arr.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1); // ← 壞
    crypto.getRandomValues(buf);
  }
  // ✅ 迴圈外預分配
  const buf = new Uint32Array(1);
  for (let i = arr.length - 1; i > 0; i--) {
    crypto.getRandomValues(buf);
  }
  ```

- [ ] **事件 listener 存引用，能在 destroy 時移除**  
  ```js
  this._onClick = this.handleClick.bind(this);
  el.addEventListener('click', this._onClick);
  // destroy:
  el.removeEventListener('click', this._onClick);
  ```

### ✅ Throttle / Debounce

- [ ] **`resize` 事件加 debounce（200ms）**
- [ ] **`scroll` / `mousemove` 加 throttle（16ms ≈ 60fps）**
- [ ] **setInterval 有 cleanup（`clearInterval`），不會 leak**  
  本專案 `CacheService` 有保存 `_cleanupTimer` 並在 `destroy()` 清掉 ✅

### ✅ DOM 批次操作

- [ ] **大量元素用 `DocumentFragment` 一次插入**  
  ```js
  const frag = document.createDocumentFragment();
  items.forEach(item => frag.appendChild(createEl(item)));
  container.appendChild(frag); // 只 Reflow 1 次
  ```

---

## 五、載入效能

### ✅ Script 載入順序

- [ ] **主要 JS 全部加 `defer`**（已做 ✅）
- [ ] **惰載入（不在首屏需要的 JS）**  
  ```js
  // ✅ 本專案已惰載入
  async _ensureAIServices() {
    if (typeof AIInterpreter === 'undefined') {
      await this._loadScript('js/services/AIInterpreter.js');
    }
  }
  ```
  - `AIInterpreter.js`：點解讀才載入 ✅
  - `RateLimiter.js`：同上 ✅
  - `html2canvas`：點分享才動態 import ✅

- [ ] **`runes-extended.js`（70KB）不在首頁載入**（僅 `runes/*.html` 用）✅

### ✅ 圖片 / 資產

- [ ] **Canvas 素材在進入 RAF 前預載完畢**  
  ```js
  // ✅ 洗牌動畫前先預載牌面
  const drawnRunes = this._prepareDrawnRunes(); // 內部觸發 _preloadRuneFront()
  // 然後才啟動 CardShuffleCanvas
  ```
- [ ] **大圖（> 100KB）壓縮或改 WebP**  
  本專案卡背 PNG 2.3MB → WebP 253KB ✅（已轉換，確認 CSS 引用正確的）
- [ ] **非首屏圖片加 `loading="lazy"`**

---

## 六、Long Task 監控

### ✅ 測量

```bash
# 自動測量（port 依當前 worktree 調整）
node pool-run.mjs tests/perf-render-load.mjs
node pool-run.mjs tests/perf-longtask-check.mjs
```

| 指標 | 紅線 | 本專案現況 |
|---|---|---|
| Long Task worst | > 100ms 要查 | ~54ms ✅ |
| CSS transition 語法 | 每屬性有 duration | 已修 16 處 ✅ |
| Canvas DPR | CSS 尺寸 × DPR | 已修 ✅ |

### ✅ 判斷依據

- **50ms** 以上：使用者開始感覺「卡」
- **100ms** 以上：**必須修**（本專案紅線）
- **300ms** 以上：肯定糟糕

---

## 七、自動測試腳本對照

| 想檢查什麼 | 跑這支 |
|---|---|
| CSS transition 語法 + Long Task | `tests/perf-render-load.mjs` |
| Long Task 詳細診斷（哪支 JS 慢） | `tests/perf-longtask-check.mjs` |
| 卡片 canvas 在 viewport 變化後正常 | `tests/verify-card-canvas-resize.mjs` |
| 視覺截圖（tablet / mobile 卡片對比） | `tests/perf-visual-verify.mjs` |
| 基礎功能（每次改完必跑） | `tests/btn-quick.mjs` |

---

## 八、改 CSS 前快速自問清單

```
□ 我加的 transition 有沒有寫 duration？（每個屬性都要）
□ 我用的 CSS 屬性是 transform/opacity，還是 width/top？
□ 有沒有在 hover 加 will-change？動完有沒有移除？
□ 有沒有把 Reflow 觸發屬性放在迴圈裡讀？
```

## 九、改 Canvas 前快速自問清單

```
□ canvas bitmap 有沒有設 DPR？（width = cssW * dpr）
□ DPR 或 CSS 尺寸改變時有沒有更新 bitmap？（ResizeObserver）
□ 動畫結束後 canvas 要不要交棒給 CSS？（visibility: hidden）
□ gradient / 靜態素材有沒有快取？（不在每幀 new）
□ 有沒有 cancelAnimationFrame + removeEventListener？
□ setInterval 在 RAF 裡用了嗎？（禁止）
```

---

*最後更新：整合自本專案 fix/perf-render-load、fix/card-canvas-resize 實際修復記錄*
