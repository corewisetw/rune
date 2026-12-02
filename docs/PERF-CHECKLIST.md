# 效能 Checklist — Reflow / Repaint / Canvas / 燈光效應 / 載入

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
  > 本專案曾在 8 個 CSS 檔案共 **16 處** 犯這個錯。

- [ ] **動畫屬性優先用 Composite（不觸發 Layout）**

  | 屬性 | 觸發 | 建議 |
  |---|---|---|
  | `transform`, `opacity` | Composite ✅ GPU | 動畫首選 |
  | `color`, `background-color`, `box-shadow` | Repaint 🟡 | UI hover 可接受 |
  | `filter`, `backdrop-filter` | Repaint+Composite 🟠 | 昂貴，節制使用 |
  | `width`, `height`, `top`, `margin` | Reflow 🔴 | 動畫禁用 |

- [ ] **`@keyframes` 只用 `transform` / `opacity`（本專案全部合格 ✅）**
  ```css
  /* ✅ 本專案所有 keyframes 都只用 composite 屬性 */
  @keyframes float    { 0%,100% { transform: translateY(0); } }
  @keyframes pulse    { 0%,100% { opacity: 1; } }
  @keyframes rotate   { from { transform: rotate(0deg); } }
  @keyframes cardFloat { 0%,100% { transform: translateY(0) rotate(var(--rot,0deg)); } }
  ```

- [ ] **`will-change` 只加在「確定會動」的元素**
  ```css
  /* ✅ 本專案：float 動畫元素才常駐 GPU 層 */
  .rune-card-large { will-change: transform; }

  /* ✅ hover 時才建 GPU 層，離開後自動移除 */
  .btn:hover { will-change: transform; }

  /* ❌ 全站所有 .btn 常駐 GPU 層 → 浪費顯存 */
  .btn { will-change: transform; }
  ```

---

## 二、CSS 燈光效應（Lighting Effects）

> 本專案大量使用燈光效果，需特別注意效能層級。

### ✅ backdrop-filter（最貴）

`backdrop-filter: blur()` 需要 GPU 合成所有背後的像素，是 CSS 中**最貴的操作之一**。

- [ ] **`backdrop-filter` 數量與使用範圍**

  | 元素 | 本專案現況 | 建議 |
  |---|---|---|
  | `.navbar` | `blur(16px) saturate(1.4)` 常駐 | 可接受，但低端裝置考慮降級 |
  | `.modal__content` | `blur(10px)` 開啟時 | ✅ 只在 modal 開啟時作用 |
  | `.interpretation` | `blur(12px)` 結果頁常駐 | 可接受 |
  | `.result-actions` | `blur(4px)` 固定列常駐 | ✅ 模糊值小 |

- [ ] **有在用 `backdrop-filter` 的元素，底層盡量避免複雜 Canvas 動畫重疊**
- [ ] **低端裝置 / 省電模式降級**：
  ```css
  @media (prefers-reduced-motion: reduce) {
    .navbar { backdrop-filter: none; background: rgba(10, 10, 20, 0.95); }
  }
  ```

### ✅ filter: drop-shadow（中等）

- [ ] **`drop-shadow` 比 `box-shadow` 貴**（需額外 alpha compositing）
  ```css
  /* ✅ 本專案 rune-card-stone 用 drop-shadow（符石去背，需要） */
  .rune-card-stone { filter: drop-shadow(0 12px 22px rgba(0,0,0,0.72)); }

  /* ⚠️ 若元素是矩形，改用 box-shadow 更便宜 */
  .card { box-shadow: 0 12px 22px rgba(0,0,0,0.72); }
  ```
- [ ] **`drop-shadow` 大模糊半徑（> 15px）在大量卡片時要審慎**
  > 4 張符石卡 × `drop-shadow(0 12px 22px)` = 4 個 GPU compositing 操作

### ✅ box-shadow / text-shadow（輕量）

- [ ] **多層 `box-shadow` 疊加（glow + shadow）計算量會累加**
  ```css
  /* ✅ 本專案按鈕 hover */
  box-shadow: var(--shadow-lg), var(--shadow-glow-gold-lg); /* 兩層，可接受 */

  /* ⚠️ 超過 3 層 box-shadow 要注意 */
  ```
- [ ] **`text-shadow` 大模糊半徑在每幀更新的元素上要慎用**
  ```css
  /* ⚠️ 本專案首頁符號：0 0 30px glow — 靜態元素可接受 */
  .rune-card-large__symbol { text-shadow: 0 0 30px var(--color-glow-gold); }
  /* ❌ 若在動畫 @keyframes 內每幀更新 text-shadow → 觸發大量 Repaint */
  ```

---

## 三、Canvas 燈光效應（`ctx.shadowBlur`）

`ctx.shadowBlur` 是 Canvas 中**最昂貴的 GPU 操作之一**，每次設定都觸發 GPU 狀態切換。

### ✅ shadowBlur 使用原則

- [ ] **相同 shadowBlur 的 draw call 合批，不要每粒子各設一次**
  ```js
  // ❌ 壞：52 次 GPU 狀態切換（本專案 CardHoverAuraCanvas 現況）
  for (let i = 0; i < 52; i++) {
    ctx.save();
    ctx.shadowBlur = 10;   // ← 每次都設
    ctx.shadowColor = '#ffd700';
    ctx.beginPath(); ctx.arc(...); ctx.fill();
    ctx.restore();
  }

  // ✅ 好：1 次設定，52 個 arc 連續畫，1 次 reset
  ctx.save();
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#ffd700';
  for (let i = 0; i < 52; i++) {
    ctx.beginPath(); ctx.arc(...); ctx.fill(); // 不再重設 shadow
  }
  ctx.shadowBlur = 0;
  ctx.restore();
  ```

- [ ] **動畫結束後必須 `ctx.shadowBlur = 0`（防止影響其他 draw call）**

  | Canvas | 有沒有 reset | 狀態 |
  |---|---|---|
  | `FloatingRunesCanvas` | `shadowBlur = 0` ✅ | OK |
  | `CardShuffleCanvas` | `shadowBlur = 0` ✅ | OK |
  | `CardHoverAuraCanvas` | 用 save/restore 包裹 ✅ | OK，但可優化批次 |
  | `CardGoldenRiseCanvas` | 動畫結束，canvas 被隱藏 | 可接受 |

- [ ] **靜態畫面不用 shadowBlur**：只在「正在動的東西」上加 blur
  ```js
  // ❌ 靜態背景每幀仍在算 shadow
  ctx.shadowBlur = 20;
  ctx.fillRect(0, 0, w, h); // 背景不需要 shadow

  // ✅ 只給粒子加 shadow
  ctx.shadowBlur = 0;
  ctx.fillRect(0, 0, w, h); // 背景
  ctx.shadowBlur = 10;
  drawParticles();
  ctx.shadowBlur = 0;
  ```

### ✅ globalCompositeOperation

- [ ] **`'screen'` / `'multiply'` 比 `'source-over'` 昂貴，限制使用**
  > 本專案 `AuroraNebulaCanvas` 使用 `'screen'` 疊加極光（3 條 ribbon），合理且已快取 gradient ✅

- [ ] **使用完立即 restore 回 `'source-over'`**
  ```js
  ctx.globalCompositeOperation = 'screen';
  drawAurora();
  ctx.globalCompositeOperation = 'source-over'; // ← 必須 restore
  ```

---

## 四、粒子系統（Particle System）

### ✅ GC 壓力

- [ ] **每幀 `push({...})` 分配新物件 → GC 壓力**

  | Canvas | 現況 | 優化方向 |
  |---|---|---|
  | `CardHoverAuraCanvas` | 每幀 ~40% 機率 push 1 個粒子物件 | 可用物件池 |
  | `CardShuffleCanvas` | 每次 `_spawnSpark` push 1 個 spark | 一次性動畫，可接受 |
  | `FloatingRunesCanvas` | dust/rune 在 `resize()` 時建立，不在每幀 new ✅ | OK |

- [ ] **物件池範本（高頻粒子系統建議）**
  ```js
  class ParticlePool {
    constructor(size = 200) {
      this._pool = Array.from({length: size}, () => ({
        x: 0, y: 0, vx: 0, vy: 0, alpha: 0, r: 0, active: false
      }));
    }
    get() {
      return this._pool.find(p => !p.active) || this._pool[0]; // 循環使用
    }
  }
  ```

- [ ] **粒子陣列用 `active` flag + 固定長度，避免 `push/filter` 每幀分配**

---

## 五、Reflow（版面重算）防治

### ✅ 讀寫分離

- [ ] **禁止在迴圈裡交錯讀寫 DOM**
  ```js
  // ❌ 壞
  elements.forEach(el => {
    const h = el.offsetHeight;         // 讀 → 強制 Layout
    el.style.height = (h + 10) + 'px'; // 寫
  });

  // ✅ 好：批次讀，再批次寫
  const heights = elements.map(el => el.offsetHeight);
  elements.forEach((el, i) => el.style.height = (heights[i] + 10) + 'px');
  ```

- [ ] **下列屬性讀取會立刻觸發 Reflow**
  ```
  offsetTop / offsetLeft / offsetWidth / offsetHeight
  scrollTop / scrollLeft / scrollWidth / scrollHeight
  clientTop / clientWidth / clientHeight
  getBoundingClientRect() / getComputedStyle()
  ```

### ✅ RAF 熱路徑（每幀 60fps）

- [ ] **`getComputedStyle()` 不放進 `_loop()`**
  > 本專案曾在 `CardHoverAuraCanvas._loop()` 每幀呼叫 `getComputedStyle(el).borderTopLeftRadius`
  > **修法：在 `pointerover` 時讀一次、快取到 `this._cachedBorderRadius`** ✅

- [ ] **`canvas.width` / `canvas.height` 快取到區域變數**
  ```js
  const W = canvas.width, H = canvas.height; // 在迴圈外
  function draw() { ctx.clearRect(0, 0, W, H); }
  ```

- [ ] **`sort()` 移出 RAF 迴圈**
  > `FloatingRunesCanvas` 曾每幀 sort 符文陣列 → 移到 `resize()` 裡只排一次 ✅

---

## 六、Canvas 通則

### ✅ DPR 與 Viewport 變化

- [ ] **canvas bitmap = CSS 尺寸 × DPR（限制最大 2×）**
  ```js
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width  = cssW * dpr;
  canvas.height = cssH * dpr;
  canvas.style.width  = cssW + 'px';
  canvas.style.height = cssH + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ```

- [ ] **viewport 改變時用 `ResizeObserver` 更新 bitmap**（不用 window.resize）

- [ ] **Canvas 只負責「動畫期間」，動畫後交棒 CSS 顯示**
  ```js
  // ✅ 本專案翻牌 canvas 修法
  flipCard.flip(() => {
    slot.classList.add('rune-card-slot--flipped'); // CSS front face 淡入
    setTimeout(() => { canvas.style.visibility = 'hidden'; }, 320); // 交棒
  });
  ```
  > **F12 / tablet 卡片變暗的根本原因**：canvas 是靜態 bitmap，viewport 縮放時比例跑掉；  
  > CSS front face 有 responsive layout，永遠正確。

- [ ] **gradient 快取到 instance，只在 resize 重建**
  ```js
  // ✅ 本專案已優化
  resize() { this._bgGradient = ctx.createRadialGradient(...); } // 只在 resize
  _loop()  { ctx.fillStyle = this._bgGradient; }                 // 重用快取
  ```

- [ ] **背景 canvas 加 debounce resize（200ms）**

### ✅ 生命週期

- [ ] **元件銷毀時必須清理**
  ```js
  destroy() {
    cancelAnimationFrame(this.rafId);
    clearTimeout(this._resizeTimer);
    window.removeEventListener('resize', this._onResize);
    if (this._ro) this._ro.disconnect();
    if (this._canvas) this._canvas = null;
  }
  ```

- [ ] **動畫用 `requestAnimationFrame`，禁止 `setInterval` 在 RAF 迴圈裡**
- [ ] **`new Image()` 在迴圈外預載，不在 `draw()` 裡 new**

---

## 七、JS 效能

### ✅ 記憶體分配

- [ ] **迴圈內不 `new` 物件（尤其是熱路徑）**
  ```js
  // ❌ secureShuffle 曾每次迴圈 new Uint32Array(1)（25 次）
  const buf = new Uint32Array(1); // ✅ 移到迴圈外
  for (let i = arr.length - 1; i > 0; i--) {
    crypto.getRandomValues(buf); // 重用
  }
  ```

- [ ] **事件 listener 存引用，能在 destroy 時移除**

### ✅ Throttle / Debounce

- [ ] `resize` 加 debounce（200ms）
- [ ] `scroll` / `mousemove` 加 throttle（16ms）
- [ ] `setInterval` 有 cleanup（`clearInterval`），不 leak

### ✅ DOM 批次操作

- [ ] 大量元素用 `DocumentFragment` 一次插入（只 Reflow 1 次）

---

## 八、載入效能

### ✅ Script 載入

- [ ] 主要 JS 全部加 `defer` ✅
- [ ] 惰載入（首屏不需要的 JS）：`AIInterpreter`、`RateLimiter`、`html2canvas` ✅
- [ ] 非首頁資料（`runes-extended.js` 70KB）不在首頁載入 ✅

### ✅ 圖片 / 資產

- [ ] Canvas 素材在進入 RAF 前預載完畢 ✅
- [ ] 大圖（> 100KB）壓縮或改 WebP（卡背 PNG 2.3MB → WebP 253KB ✅）
- [ ] 非首屏圖片加 `loading="lazy"`

---

## 九、Long Task 監控

### ✅ 測量

```bash
node pool-run.mjs tests/perf-render-load.mjs      # CSS transition + Long Task
node pool-run.mjs tests/perf-longtask-check.mjs   # 診斷哪支 JS 慢
```

| 指標 | 紅線 | 本專案現況 |
|---|---|---|
| Long Task worst | > 100ms 要查 | ~54ms ✅ |
| CSS transition 語法 | 每屬性有 duration | 已修 16 處 ✅ |
| Canvas DPR | CSS 尺寸 × DPR | 已修 ✅ |
| backdrop-filter 層數 | 同一時間 ≤ 2 層 | 目前最多 1-2 層 ✅ |

### ✅ 判斷依據

- **50ms**：使用者開始感覺「卡」
- **100ms**：**必須修**
- **300ms**：肯定糟糕

---

## 十、自動測試腳本對照

| 想檢查什麼 | 跑這支 |
|---|---|
| CSS transition 語法 + Long Task | `tests/perf-render-load.mjs` |
| Long Task 詳細診斷（哪支 JS 慢） | `tests/perf-longtask-check.mjs` |
| 卡片 canvas 在 viewport 變化後正常 | `tests/verify-card-canvas-resize.mjs` |
| 視覺截圖（tablet / mobile 卡片對比） | `tests/perf-visual-verify.mjs` |
| 基礎功能（每次改完必跑） | `tests/btn-quick.mjs` |

---

## 十一、改 CSS 燈光前快速自問

```
□ 我用的是 backdrop-filter 嗎？有沒有超過 2 個同時作用？
□ 我的 filter: drop-shadow 半徑有多大？元素是矩形嗎（改 box-shadow 更便宜）？
□ text-shadow 大模糊半徑放在動畫 @keyframes 裡了嗎？（禁止）
□ 新 @keyframes 只用 transform / opacity 嗎？
□ transition 每個屬性都帶 duration 了嗎？
```

## 十二、改 Canvas 燈光前快速自問

```
□ shadowBlur 有沒有按相同值合批（不要每粒子各設一次）？
□ 迴圈後有沒有 shadowBlur = 0 ？
□ globalCompositeOperation 用完有沒有 restore 回 source-over？
□ 粒子系統每幀 push({...}) 次數有沒有超過 5？（考慮物件池）
□ gradient 有沒有快取（只在 resize 重建）？
□ 動畫結束後 canvas 是否應該交棒 CSS（visibility: hidden）？
```
