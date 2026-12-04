# tests/ — 測試腳本目錄

> 用法：`node pool-run.mjs tests/<腳本>.mjs`（在主倉庫根執行）
>
> **新 AI 進來先看這份**：動手寫腳本前，先查下面的表——很可能輪子已經造好了，改兩個變數就能跑。

---

## 快速自定義：改頂部兩個常數

**所有腳本頂部都有 `const PORT` 和（視覺類）`const SHOT`**，只要改這兩行，邏輯不用動：

```js
const PORT = 'http://localhost:8001'; // ← 改成你的 worktree port（唯一要改的 URL）
const SHOT = 'D:/HAN/web/rune-divination/.wt/<你的目錄>/tests/shots/'; // ← 截圖目錄（視覺類腳本才有）
```

改完直接跑：
```bash
node pool-run.mjs tests/ux-review.mjs
```

> `verify-*` 和 `debug-*` 系列只有 PORT（無截圖）；視覺巡檢系列兩個都要改。  
> **截圖目錄要先建好**：`mkdir -p <SHOT 路徑>`（腳本不會自動建目錄）。

---

## ⚡ 最快回歸（每次改完先跑這兩支）

```bash
node pool-run.mjs tests/btn-quick.mjs        # 11 項基礎功能（< 15 秒）
node pool-run.mjs tests/perf-render-load.mjs # CSS transition + Long Task（< 20 秒）
```

---

## 腳本目錄

### A. 基礎回歸（改什麼都要跑）

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| **`btn-quick.mjs`** | **11 項核心功能**：startBtn/navBtn 可見、圖鑑/歷史 modal 開啟、洗牌 canvas 出現、JS 無錯 | PORT |
| **`perf-render-load.mjs`** | **CSS transition 語法正確**（color/bg 均有 duration）、Long Task < 100ms | PORT |

---

### B. 功能驗證（有 pass/fail 斷言，改完跑就知道有沒有壞）

#### B1. 完整占卜流程

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `verify-flip-shuffle.mjs` | 完整流程：頁面載入 → 洗牌 Canvas → 結果頁 → 翻牌渲染 | PORT |
| `verify-ai-interpretation-toggle.mjs` | 開關只控制 AI API 呼叫；關閉仍顯示牌義且歷史內頁隱藏 AI 閘門，開啟才執行 AI | PORT |
| `verify-mobile-shuffle-bounds.mjs` | 320–430px 手機洗牌/四牌展開無裁切，且無 console INFO/debug 訊息 | PORT |
| `verify-reversed-flip.mjs` | 逆位翻牌：canvas 建立時旋轉（無閃變） | PORT |
| `verify-reversed-flip-preload.mjs` | 逆位由下往上揭牌 + 結果頁開啟前預載完成 | PORT |
| `verify-back-then-flip.mjs` | 翻牌前顯示背面石頭、翻牌後顯示正面符石 | PORT |
| `verify-card-background-stable.mjs` | 翻牌完成後不再切換/淡出 Canvas（背景穩定） | PORT |
| `verify-shuffle-aurora.mjs` | 洗牌期間 aurora z-index 升到 9998、shuffle canvas 無背景色 | PORT |

#### B2. UI 元件

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `verify-rune-modal.mjs` | 符石含義 modal 開啟、內容正確 | PORT |
| `verify-rune-modal-shared-surface.mjs` | 本次占卜符石含義 modal 與圖鑑 modal 共用表面一致 | PORT |
| `verify-rune-meaning-nav-hover.mjs` | 符石含義 modal 左右導航 hover 效果 | PORT |
| `verify-rune-meaning-orient-style.mjs` | 符石含義 modal 正逆位樣式正確 | PORT |
| `verify-modal-control-consistency.mjs` | 所有 modal 的開關控制一致性 | PORT |
| `verify-sidemenu.mjs` | 側選單（手機版）開關、連結可點 | PORT |
| `verify-reset.mjs` | 結果頁 backBtn/newDivinationBtn/shareBtn 可見可點（防 reset() 錯誤） | PORT |
| `verify-result-cards-size.mjs` | 四石陣卡片尺寸正確（desktop 不過小、mobile 不溢出） | PORT |
| `verify-result-columns-equal-height.mjs` | Desktop 結果頁左右欄等高 | PORT |
| `verify-layered-card.mjs` | 分層疊圖卡片結構：底層背景永遠正向、石頭逆位正確 | PORT |
| `verify-card-layer-alignment.mjs` | 符石含義 modal 疊圖對齊 + 卡片背景提亮設定 | PORT |
| `verify-footer-kofi-image.mjs` | Footer Ko-fi 圖片顯示正常 | PORT |
| `v3-start-button-glow.mjs` | v3 首頁開始占卜按鈕呼吸光暈、減少動態偏好與點擊流程 | PORT |
| `v3-overall-stone-label-glow.mjs` | 系統自動選擇整體石頭後，標籤發光並尊重減少動態偏好 | PORT |
| `v3-language-selector.mjs` | v3 首頁繁中／英文／日文切換、持久化與手機版位置 | PORT |
| `v3-app-language-switch.mjs` | Registry 語系選單、英文／日文結果標籤與符石內容、AI 語系參數、歷史 fallback 及持久化 | PORT |
| `i18n-perf-verify.mjs` | 5 秒語系切換量測、Long Task 與切換同步耗時（< 100ms） | PORT |

#### B3. 資料與 API

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `verify-readings-table.mjs` | 25 顆符石靜態查表解讀完整性 | PORT + SHOT |
| `deploy-path.test.cjs` | CI `/rune/` 舊路徑與 Cloudflare Pages 子網域 `/` artifact、SEO origin 和 Worker URL 注入 | `node --test tests/deploy-path.test.cjs` |
| `verify-rune-fromjson.mjs` | RuneCard.fromJSON 序列化/反序列化正確 | PORT |
| `verify-manifest-fetch.mjs` | site.webmanifest 本機路徑可正確 fetch（防 404） | PORT |
| `verify-github-pages-subpath.mjs` | 模擬 GitHub Pages `/rune/` 子路徑，檢查 CSS、JS、符石圖片與手機版溢位 | PORT |
| `deploy-prep-browser-verify.mjs` | 模擬 `/rune/` 部署，驗證 LINE OG JPG URL、MIME/尺寸及 Rune 頁面 | PORT |
| `rune-stone-assets-verify.mjs` | 新符石素材集、圖片映射、主畫面使用的圖片 | PORT |
| `verify-aurora-bg.mjs` | AuroraNebulaCanvas 已載入並運作 | PORT |
| `interpretation-guard.test.cjs` | 禁用詞、必備牌面關鍵詞、字數／句數／三段格式、重試與純演算法 fallback | `node --test` |
| `interpretation-guard-verify.mjs` | Browser lazy-loader、AI 重試一次後退回無禁用詞三段 fallback | PORT |
| `cloudflare-llm-worker.test.cjs` | Worker API 開關、CORS、KV 管理授權、模型 fallback、Retry-After、避免模糊網路錯誤重複計費 | `node --test tests/cloudflare-llm-worker.test.cjs` |
| `cloudflare-llm-admin.mjs` | Worker 管理頁呈現、Bearer 驗證錯誤與頁面 JS 無錯 | Wrangler local :8790 + BrowserPool |
| `nvidia-provider.test.cjs` | NVIDIA 相容 API adapter、timeout、429 與錯誤回應處理 | `node --test tests/nvidia-provider.test.cjs` |
| `llm-client-config.test.cjs` | 瀏覽器只讀公開 Worker URL、明確 `null` 仍可停用 API | `node --test tests/llm-client-config.test.cjs` |
| `llm-config.test.cjs` | 共用設定允許不同 shell 的布林功能旗標，正式限流預設 fail-closed | `node --test tests/llm-config.test.cjs` |

#### B4. 額度系統

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `quota-limit-verify.mjs` | 第 4 次鎖定、不呼叫 AI、倒數、Ko-fi sub-CTA 配色及 hover | PORT |
| `quota-midnight-verify.mjs` | 模擬午夜前額度用盡，跨日後確認恢復 3 次免費解讀 | PORT |
| `verify-ratelimit-history.mjs` | 超過免費次數時，占卜紀錄仍被儲存到 cache | PORT |

#### B5. 多語系 / 內容

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `rune-en-orientation-verify.mjs` | 切換英文符石頁，確認正逆位文案為英文且繁中切換正常 | PORT |
| `rune-directory-links-verify.mjs` | 點擊圖鑑連結驗證 Fehu / Wyrd 導頁，確認空白符石內容 | PORT |
| `btn-kofi-hidden-verify.mjs` | Ko-fi 按鈕在結果頁正確顯示/隱藏 | PORT |
| `rune-en-orientation.test.cjs` | 靜態檢查 25 個生成頁都有完整英文正逆位內容 | 無 |
| `rune-content-locales.test.cjs` | 驗證 zh-TW／en／ja 各有完整 25 顆符石牌義檔，且 schema 一致 | `node --test tests/rune-content-locales.test.cjs` |
| `rune-guide-doc.test.cjs` | 25 顆符文指南完整性（意義、正逆位、三大組、四元素） | 無 |

---

### C. 效能檢查

| 腳本 | 在驗什麼 | 改什麼 | 備註 |
|---|---|---|---|
| **`perf-render-load.mjs`** | CSS transition 語法 + Long Task < 100ms + Canvas DPR | PORT | **基礎回歸必跑** |
| `perf-longtask-check.mjs` | Long Task 診斷：列出耗時的 script、worst ms | PORT | 懷疑有 Long Task 時用 |
| `perf-visual-verify.mjs` | 視覺截圖確認 hover/transition/動畫正常 | PORT + SHOT | 10 張截圖 |
| `perf-audit.mjs` | 綜合效能審計（偏舊） | PORT | 參考用 |
| `perf-verify.mjs` | 效能優化 e2e 驗證（偏舊） | PORT | 參考用 |
| `perf-longtask-main.mjs` | main 分支 Long Task 基準值 | 無需改 | 比較用 |

---

### D. 視覺巡檢（截圖留證）

| 腳本 | 拍什麼 | 改什麼 | 截圖數 |
|---|---|---|---|
| `ux-review.mjs` | **最完整**：Desktop + Mobile 全流程（首頁→洗牌→結果→Modal→紀錄→符石圖鑑） | PORT + SHOT | ~15 張 |
| `self-review.mjs` | Desktop + Mobile 首頁截圖 + 完整診斷資料（背景/Canvas/CSS 變數） | PORT + SHOT | ~5 張 |
| `inspect-all-issues.mjs` | 多問題點：背景像素取樣 + 占卜紀錄 drawer Desktop/Mobile | PORT + SHOT | ~8 張 |
| `inspect-animations.mjs` | 動畫各階段：洗牌中、展牌、翻牌前/後 | PORT + SHOT | ~6 張 |
| `visual-inspect.mjs` | 多裝置快速全覽（iPhone/Desktop/Tablet） | PORT + SHOT | ~6 張 |
| `check-result-page.mjs` | 結果頁版面（繞過洗牌動畫直接跳） | PORT + SHOT | ~3 張 |
| `perf-visual-verify.mjs` | hover/transition 視覺確認 + 洗牌/結果頁截圖 | PORT + SHOT | 10 張 |

**選哪支？**
- 不知道選哪支 → 先跑 `ux-review.mjs`（最全面）
- 只看背景/Canvas → `self-review.mjs`（有 CSS 診斷資料）
- 動畫有問題 → `inspect-animations.mjs`
- 效能/transition 問題 → `perf-visual-verify.mjs`

---

### E. Debug 診斷（快速定位問題，不截圖）

| 腳本 | 回傳什麼 | 改什麼 |
|---|---|---|
| `debug-startbtn.mjs` | 開始按鈕的 `display`/`visibility`/`getBoundingClientRect` | PORT |
| `debug-bg.mjs` | `body`/`.container`/`#homepage` 的 `backgroundColor`/`backgroundImage`/`zIndex` | PORT |
| `debug-bg-canvas.mjs` | Canvas 元素存在？`running`？像素取樣？JS 錯誤？ | PORT |
| `debug-css.mjs` | `--color-bg-primary` 等 CSS 變數的 computed 值 | PORT |
| `diag-card-img.mjs` | 卡片圖片 src / 載入狀態診斷 | PORT |
| `diag-home-card.mjs` | 首頁卡片元素診斷 | PORT |
| `perf-longtask-check.mjs` | Long Task 診斷（worst ms、起始時間、慢腳本清單） | PORT |

---

### F. 歷史 worktree 腳本（硬編碼舊 port，參考邏輯用，不要直接跑）

| 腳本 | 當初驗什麼 | 注意 |
|---|---|---|
| `dpr-verify.mjs` | Canvas DPR（device pixel ratio）渲染清晰度 | port 8006，路徑已過期 |
| `sharp-verify.mjs` | 洗牌清晰度修復 | port 8005，路徑已過期 |
| `anim-compare.mjs` | 動畫縮放 scale 修復前後對比 | port 8004，路徑已過期 |
| `visual-verify.mjs` | UI 細節修復驗證（brand rename、色板） | port 8003，路徑已過期 |
| `favicon-bindrune-verify.mjs` | Favicon bindrune 圖示驗證 | port 舊，參考用 |
| `generate-og-image.mjs` | OG Image 生成 | 工具腳本，非測試 |
| `verify-after-move.mjs` | 檔案搬移後功能驗證 | 歷史用途 |
| `perf-simple-check.mjs` | 最小化連線測試 | 除錯工具 |
| `perf-longtask-main.mjs` | main port 8000 Long Task 基準 | 效能比較用 |

> 這些腳本的「斷言邏輯」可以當範本複製；直接跑會連到不存在的 port。

---

## 寫新腳本的時機

只有在以下情況才需要寫新腳本：

| 情況 | 做什麼 |
|---|---|
| 上面沒有涵蓋的功能 | 新增 `tests/<功能>-verify.mjs`，參考 §8.2 模板 |
| 修了一個以後可能復活的 bug | 寫能重現並驗證這個 bug 已修好的腳本，存入 git |
| 現有腳本邏輯能用，只是 port/路徑不同 | **直接複製現有腳本改兩行**，不要從零寫 |

### 注意事項（踩過的坑）
- 腳本最後一行 `}` **不要加 `;`**：pool 包裝成 `await (CODE)(page)` 後，`};` 在括號內會 SyntaxError
- 新建腳本需要 CRLF 換行（`unix2dos tests/<腳本>.mjs`），否則 pool 也會 SyntaxError
- `sessionStorage` 有 `rune_last_result` 時 app 會恢復結果頁 → 測試前先 `page.evaluate(() => sessionStorage.clear())`
- `#menuBtn` 是全域 `display:none`（側選單已廢棄，navbar 直接有按鈕），不要 click 它

---

## 截圖目錄對照

| 腳本 | 預設截圖目錄（主倉庫） |
|---|---|
| `self-review.mjs` | `tests/self-review-shots/` |
| `ux-review.mjs` | `tests/ux-shots/` |
| `inspect-all-issues.mjs` | `tests/issue-shots/` |
| `inspect-animations.mjs` | `tests/anim-shots/` |
| `visual-inspect.mjs` | `tests/screenshots/` |
| `check-result-page.mjs` | `screenshots/`（根目錄） |
| `perf-visual-verify.mjs` | `tests/perf-visual-shots/` |
| `verify-readings-table.mjs` | `tests/shots/` |

> 在 worktree 裡跑時，把路徑改成 worktree 底下的目錄（避免截圖混入主倉庫）。
