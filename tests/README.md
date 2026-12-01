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

## 腳本目錄

### A. 功能驗證（有 pass/fail 斷言，改完跑就知道有沒有壞）

| 腳本 | 在驗什麼 | 改什麼 |
|---|---|---|
| `verify-flip-shuffle.mjs` | 完整占卜流程：頁面載入 → 洗牌 Canvas → 結果頁 → 翻牌渲染 | PORT |
| `verify-error-handling.mjs` | AI API 失敗後 UI 是否正確顯示錯誤狀態（不卡死） | PORT |
| `quota-limit-verify.mjs` | 驗證第 4 次鎖定、不呼叫 AI、秒級倒數與手機版版面；檢查 Ko-fi sub-CTA 配色及 hover | PORT
| `quota-midnight-verify.mjs` | 模擬午夜前額度用盡，跨日後確認恢復 3 次免費解讀，第 4 次再鎖定 | PORT
| `rune-en-orientation-verify.mjs` | 切換英文符石頁，確認正位、逆位文案為英文且繁中切換正常 | PORT
| `rune-directory-links-verify.mjs` | 點擊圖鑑連結驗證 Fehu / Wyrd 導頁，並確認空白符石內容 | PORT
| `rune-en-orientation.test.cjs` | 靜態檢查 25 個生成頁都有完整英文正逆位內容 | 無
| `rune-guide-doc.test.cjs` | 檢查 25 顆符文指南涵蓋意義、正逆位、三大符文組、四元素與水晶參照 | 無

**使用方式**：
```bash
# 在腳本頂部把 PORT 改成自己的，然後：
node pool-run.mjs tests/verify-flip-shuffle.mjs
# 回傳：{ pass: true, summary: "6/6 passed", results: [...] }
```

---

### B. 視覺巡檢（截圖留證，讓人或 AI 肉眼確認）

| 腳本 | 拍什麼 | 改什麼 | 截圖數 |
|---|---|---|---|
| `ux-review.mjs` | **最完整**：Desktop + Mobile 全流程（首頁→洗牌→結果→Modal→紀錄→符石圖鑑） | PORT + SHOT | ~15 張 |
| `self-review.mjs` | Desktop + Mobile 首頁截圖 + 完整診斷資料（背景/Canvas/CSS 變數） | PORT + SHOT | ~5 張 |
| `inspect-all-issues.mjs` | 多問題點：背景像素取樣 + 占卜紀錄 drawer Desktop/Mobile | PORT + SHOT | ~8 張 |
| `inspect-animations.mjs` | 動畫各階段：洗牌中、展牌、翻牌前/後 | PORT + SHOT | ~6 張 |
| `visual-inspect.mjs` | 多裝置快速全覽（iPhone/Desktop/Tablet） | PORT + SHOT | ~6 張 |
| `check-result-page.mjs` | 結果頁版面（繞過洗牌動畫直接跳） | PORT + SHOT | ~3 張 |

**使用方式**：
```bash
# 1. 先確認截圖目錄存在（腳本不會自動建）
mkdir -p D:/HAN/web/rune-divination/.wt/<你的目錄>/tests/shots

# 2. 改好 PORT + SHOT 後跑
node pool-run.mjs tests/ux-review.mjs
# 截圖會寫到 SHOT 目錄；用 read 工具或直接開資料夾查看
```

**選哪支？**
- 不知道選哪支 → 先跑 `ux-review.mjs`（最全面）
- 只看背景/Canvas → `self-review.mjs`（有 CSS 診斷資料）
- 動畫有問題 → `inspect-animations.mjs`

---

### C. Debug 診斷（回傳 JSON，不截圖，快速定位問題）

| 腳本 | 回傳什麼 | 改什麼 |
|---|---|---|
| `debug-startbtn.mjs` | 開始按鈕的 `display`/`visibility`/`getBoundingClientRect` | PORT |
| `debug-bg.mjs` | `body`/`.container`/`#homepage` 的 `backgroundColor`/`backgroundImage`/`zIndex` | PORT |
| `debug-bg-canvas.mjs` | Canvas 元素存在？`running`？像素取樣？JS 錯誤？ | PORT |
| `debug-css.mjs` | `--color-bg-primary` 等 CSS 變數的 computed 值 | PORT |

**使用方式**：
```bash
node pool-run.mjs tests/debug-startbtn.mjs
# 直接在終端印出 JSON，不用看截圖
```

---

### D. 歷史 worktree 腳本（硬編碼舊 port，參考邏輯用，不要直接跑）

| 腳本 | 當初驗什麼 | 注意 |
|---|---|---|
| `dpr-verify.mjs` | Canvas DPR（device pixel ratio）渲染清晰度 | port 8006，路徑已過期 |
| `sharp-verify.mjs` | 洗牌清晰度修復 | port 8005，路徑已過期 |
| `anim-compare.mjs` | 動畫縮放 scale 修復前後對比 | port 8004，路徑已過期 |
| `visual-verify.mjs` | UI 細節修復驗證（brand rename、色板） | port 8003，路徑已過期 |

> 這些腳本的「斷言邏輯」可以當範本複製；直接跑會連到不存在的 port。

---

## 寫新腳本的時機

只有在以下情況才需要寫新腳本：

| 情況 | 做什麼 |
|---|---|
| 上面沒有涵蓋的功能 | 新增 `tests/<功能>-verify.mjs`，參考 §8.2 模板 |
| 修了一個以後可能復活的 bug | 寫能重現並驗證這個 bug 已修好的腳本，存入 git |
| 現有腳本邏輯能用，只是 port/路徑不同 | **直接複製現有腳本改兩行**，不要從零寫 |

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

> 在 worktree 裡跑時，把路徑改成 worktree 底下的目錄（避免截圖混入主倉庫）。
