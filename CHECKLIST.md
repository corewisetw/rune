# CHECKLIST.md — 功能回歸清單

> **目的**：每次改動任何檔案後，先對照這份清單確認「已修好的東西沒有被改壞」。  
> **跑法**：自動化項目用 `node pool-run.mjs tests/regression.mjs`；截圖項目另外開腳本。
>
> 標記說明：🤖 = 自動化（regression.mjs 包含）｜📸 = 需截圖目視確認｜👀 = 純手動

---

## A. 頁面基礎 ── 每次改完必跑

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| A1 | 頁面載入無 JS 錯誤 | 🤖 | `pageerror` 事件 0 筆 |
| A2 | 核心 JS 類別存在 | 🤖 | `CardShuffleCanvas`、`CardMistRevealCanvas`、`RuneCardRenderer`、`FloatingRunesCanvas` 均 `!== undefined` |
| A3 | `#startBtn` 可見、可點擊 | 🤖 | `isVisible` + `getBoundingClientRect().width > 0` |
| A4 | navbar 兩個按鈕都在 | 🤖 | `#navHistoryBtn`、`#navIntroBtn` 均 visible |

---

## B. 背景 Canvas ── FloatingRunesCanvas

> 修復歷史：`fix: 恢復背景浮動符文 canvas（移除 body background-color）` + DPR 支援

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| B1 | 背景 canvas 存在且 running | 🤖 | DOM 內有 `canvas[data-role="bg"]` 或類似；JS 物件 `running === true` |
| B2 | 背景 canvas 有像素（不全黑） | 🤖 | 取樣中心 pixel，`r+g+b > 0` |
| B3 | `body` 沒有蓋住背景的純色 | 🤖 | `getComputedStyle(body).backgroundColor` 不是不透明純色（alpha < 1 或 transparent） |
| B4 | 背景畫面清晰（DPR 支援） | 📸 | 截圖目視：浮動符文邊緣銳利，不模糊 |

---

## C. 完整占卜流程 ── 核心路徑

> 修復歷史：`feat(assets): CardShuffleCanvas 洗牌展牌 + CardMistRevealCanvas 翻牌動畫`

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| C1 | 點「開始占卜」→ 洗牌 canvas 出現 | 🤖 | 3 秒內出現 `z-index >= 9000` 的 canvas |
| C2 | 洗牌完成 → 結果頁出現 | 🤖 | 12 秒內 `#resultPage:not(.page--hidden)` visible |
| C3 | 結果頁有 4 張符石 canvas | 🤖 | `#selectedRunes .result-rune-card__canvas` count === 4 |
| C4 | 洗牌 canvas 在結果頁後移除 | 🤖 | `canvas[style*="position:fixed"]` count === 0（或 `data-role="shuffle"` 不存在） |
| C5 | AI 解讀文字出現 | 🤖 | `#interpretationText` 有 `textContent.length > 0` |
| C6 | 洗牌動畫清晰（scale 而非降解析度） | 📸 | 目視：洗牌中符石邊緣不模糊 |
| C7 | 動畫尺寸足夠大（非縮小版） | 📸 | 目視：洗牌牌面佔畫面夠大比例（≥ 40% 寬） |

---

## C2. 結果頁操作按鈕 ── 曾出現 `this.reset is not a function`

> 修復歷史：`fix: 補 reset() 方法` + `fix(ux): result-actions fixed bottom`  
> **易復發風險**：任何人重構 `RuneDivinationApp` 時刪除/改名 `reset()` 都會讓這些按鈕爆掉。

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|----------|
| C2-1 | `#backBtn`（🏠）在結果頁**可見** | 🤖 | `isVisible() === true`，`inViewport === true` |
| C2-2 | `#backBtn` 點擊 → 回首頁，無 TypeError | 🤖 | homepage display !== none；無 `reset` 相關 pageerror |
| C2-3 | `#newDivinationBtn`（再次占卜）在結果頁**不需捲動即可見** | 🤖 | `inViewport === true`，`blocked === false` |
| C2-4 | `#newDivinationBtn` 點擊 → 回首頁，無 TypeError | 🤖 | homepage display !== none；無 `reset` 相關 pageerror |
| C2-5 | `#shareBtn`（分享結果）在結果頁**不需捲動即可見** | 🤖 | `inViewport === true`，`blocked === false` |
| C2-6 | `reload 後 sessionStorage 恢復 → 點卡片不爆` | 🤖 | modal 開啟，無 `detailed` / `RuneCard` 相關 pageerror |

```bash
# 一鍵跑 C2 全項
node pool-run.mjs tests/verify-reset.mjs
node pool-run.mjs tests/verify-rune-modal.mjs  # 含 reload 路徑（test 12）
```

---

## C3. Mobile 側邊選單 ── 曾出現 `this.openSideMenu is not a function`

> 修復歷史：`fix: 補 openSideMenu / closeSideMenu 方法`  
> **易復發風險**：重構 `RuneDivinationApp` 時若刪除/改名，漢堡選單整組壞掉。

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|----------|
| C3-1 | `#menuBtn`（漢堡）mobile 可見 | 🤖 | `isVisible() === true`（390px viewport）|
| C3-2 | 點漢堡 → `#sideMenu` 加 `side-menu--active`，無 TypeError | 🤖 | classList 含 `side-menu--active`；無 `is not a function` |
| C3-3 | side-menu「占卜紀錄」→ `#historyModal` 開啟 | 🤖 | `display !== none` |
| C3-4 | side-menu「盧恩符石圖鑑」→ `#runeLibraryModal` 開啟 | 🤖 | `display !== none` |
| C3-5 | side-menu「首頁」→ homepage 顯示 + 選單關閉 | 🤖 | homepage visible；`side-menu--active` 移除 |
| C3-6 | `#closeSideMenu`（×）→ 選單關閉，無 TypeError | 🤖 | `side-menu--active` 移除；無 `is not a function` |

```bash
node pool-run.mjs tests/verify-sidemenu.mjs
```

---

## D. 容錯 / 防重入

> 修復歷史：`fix: 容錯、防重入、null保護、一致錯誤訊息`

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| D1 | 防重入：洗牌中再點開始，不疊加 canvas | 🤖 | 第二次呼叫後 shuffle canvas count 仍 ≤ 1 |
| D2 | AI API 失敗後不卡死 | 🤖 | Mock 失敗後 `#interpretationText` 顯示錯誤訊息（非空、非 loading 態） |
| D3 | 錯誤後回首頁可再次占卜 | 👀 | 點返回 → 點開始 → 流程正常跑完 |

---

## E. 歷史紀錄功能

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| E1 | 點「占卜紀錄」→ modal 開啟 | 🤖 | `#historyModal` class 包含 `modal--open`（或 `display !== none`） |
| E2 | 注入假資料 → 歷史列表顯示項目 | 🤖 | `#historyList .history__item` count ≥ 1 |
| E3 | 點列表項目 → 詳情顯示 | 🤖 | `#historyDetail` visible，`#historyList` hidden |
| E4 | 清除按鈕第一次：inline confirm（文字改變） | 🤖 | 點前後 `#historyClear` textContent 不同 |
| E5 | 清除按鈕第二次確認：列表清空 | 🤖 | 再點後 `localStorage.getItem('rune_divination_cache')` 為 null/空 |
| E6 | modal 外觀正確（有列表、有標題） | 📸 | 截圖目視 |

---

## F. 盧恩符石圖鑑（Library Modal）

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| F1 | 點「盧恩符石圖鑑」→ modal 開啟 | 🤖 | `#runeLibraryModal`（或對應 ID）visible |
| F2 | 圖鑑有符石卡片 | 🤖 | 卡片 count ≥ 24（Elder Futhark 完整 24 顆） |
| F3 | 點符石卡 → 詳情 modal 開啟 | 👀 | 詳情 modal 顯示符石名稱、含義 |

---

## G. UI 細節 ── 品牌 / 版面

> 修復歷史：`fix(ui): 品牌改名 + 視覺整合修復`

| # | 功能 | 驗法 | Pass 條件 |
|---|------|------|-----------|
| G1 | 標題含「盧恩符石」 | 🤖 | `document.title` 或 `h1` textContent 包含「盧恩符石」 |
| G2 | Home icon 在首頁隱藏（僅結果頁顯示） | 🤖 | 首頁 `#backBtn` `display === none` |
| G3 | Home icon 在結果頁顯示 | 🤖 | 結果頁後 `#backBtn` visible |
| G4 | Navbar 按鈕位置正確（頂端，不跑到中間） | 📸 | 目視：navbar 固定在頁面頂部 |
| G5 | Desktop 結果頁卡片尺寸夠大 | 📸 | 1280px 寬下卡片不縮成小張 |

---

## H. 視覺全覽（上線前完整跑一遍）

```bash
# 截圖存到 screenshots/checklist/
mkdir -p D:/HAN/web/rune-divination/screenshots/checklist
node pool-run.mjs tests/ux-review.mjs     # Desktop + Mobile 全流程 ~15 張
node pool-run.mjs tests/self-review.mjs   # Canvas/CSS 診斷
```

---

## 快速回歸指令（改完就跑這兩行）

```bash
# 1. 自動化斷言（A~G 中標 🤖 的項目）
node pool-run.mjs tests/regression.mjs

# 2. 目視截圖（B4、C6、C7、E6、G4、G5）
node pool-run.mjs tests/ux-review.mjs
```

`regression.mjs` 回傳範例：
```json
{
  "pass": true,
  "summary": "21/21 passed",
  "failed": [],
  "results": [ { "test": "A1 頁面載入無JS錯誤", "pass": true }, ... ]
}
```

---

## 什麼時候需要更新這份清單？

| 情況 | 動作 |
|---|---|
| 新增功能 | 在對應 Section 加新項目 + 更新 `regression.mjs` |
| 修了一個可能復活的 bug | 加進清單 + 寫對應測試 |
| 某個 Section 全部完成且穩定 | 可在 Section 標題加 ✅ 標記 |
| 功能移除/重構 | 刪除對應項目，避免清單過時 |
