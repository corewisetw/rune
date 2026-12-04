# 維護手冊

> 此文件記錄**已部署的真實狀態**，不是教學。有疑問看這裡，不用翻其他檔案。

---

## 1. 網站與服務網址

| 服務 | URL |
|---|---|
| **前端（正式）** | `https://corewise.me/rune/` |
| **前端（備用）** | `https://rune2.corewise.me/` |
| **AI Worker** | `https://rune-ai.corewise-me.workers.dev` |
| **Worker Admin 頁** | `https://rune-ai.corewise-me.workers.dev/admin` |
| **Worker 健康檢查** | `https://rune-ai.corewise-me.workers.dev/health` |
| **Worker AI 開關狀態** | `https://rune-ai.corewise-me.workers.dev/api/config` |
| **GitHub 倉庫** | `https://github.com/corewisetw/rune` |

---

## 2. AI 開關管理（最常用）

### 開啟 / 關閉 AI 解讀

1. 打開 `https://rune-ai.corewise-me.workers.dev/admin`
2. 輸入 `config_token`（存在 Cloudflare → Workers → rune-ai → Settings → Secrets）
3. 點「讀取目前 JSON」
4. 修改 `enabled` 欄位：
   - `true` → 客人占卜頁出現 AI 開關按鈕
   - `false` → AI 開關按鈕完全消失
5. 點「儲存」→ 約 60 秒內全球生效（無需重新部署）

### 切換 AI 模型

同上流程，修改 `activeModel` 欄位，填入 `models` 清單內的 ID。

### 客人使用限制

- 預設：**關閉**（需客人自己點開）
- 每日免費：**3 次**（午夜 UTC+8 重置）
- 設定位置：`js/config/app-config.js` → `usageLimits.dailyFreeInterpretations`

---

## 3. Worker 設定（Cloudflare 控制台）

**帳號**：`corewise-me`（Cloudflare Dashboard 右上角切換）

| 項目 | 值 |
|---|---|
| Worker 名稱 | `rune-ai` |
| KV Namespace | `RUNE_LLM_CONFIG`，ID：`9bcecfc349934081851545dc4117c8cc` |
| Secret：`NVIDIA_API_KEY` | NVIDIA NIM API key |
| Secret：`config_token` | Admin 頁認證 token（至少 32 字元） |
| Variable：`ALLOWED_ORIGINS` | `https://corewise.me,https://rune2.corewise.me` |
| Variable：`REQUIRE_RATE_LIMITER` | `true` |

> **KV 是 AI 設定的執行時真相**：Admin 頁儲存後寫入 KV，重新部署不會覆蓋 KV 內容。

---

## 4. CI / CD 自動部署

**觸發條件**：push 到 `main` 分支

**流程**：
```
push to main
  → npm test（跑所有單元測試）
  → wrangler deploy（部署 Worker rune-ai）
  → pages deploy（部署前端到 Cloudflare Pages）
```

**GitHub Secrets（Settings → Secrets and variables → Actions）**：

| 名稱 | 說明 |
|---|---|
| `CLOUDFLARE_API_TOKEN` | corewise-me 帳號的 API Token（需有 Workers + Pages 編輯權限） |
| `CLOUDFLARE_ACCOUNT_ID` | corewise-me 帳號的 Account ID |

**GitHub Variables**：

| 名稱 | 值 |
|---|---|
| `CF_PAGES_PROJECT` | Cloudflare Pages 專案名稱 |

> CI workflow 路徑：`.github/workflows/deploy-cloudflare-pages.yml`

---

## 5. Worker 設定 JSON 欄位說明

Admin 頁管理的 JSON（存在 KV）：

```json
{
  "enabled": true,          // AI 全域開關（影響客人頁面是否顯示 AI 按鈕）
  "activeModel": "...",     // 目前使用的 NVIDIA 模型 ID
  "models": [...],          // 可選用的模型清單
  "fallbackModels": [...],  // 上游 429/5xx 時的備援模型（最多 2 個）
  "timeoutMs": 25000,       // 整個請求的總 timeout（ms）
  "maxTokens": 1200,        // AI 最大輸出長度
  "temperature": 0.7,       // AI 創意度（0=保守，1=發散）
  "features": {
    "interpretation": true, // 一般占卜解讀路由
    "mathPolish": false     // 數學引擎草稿潤飾（預設關閉）
  }
}
```

---

## 6. 前端如何讀取 AI 開關

```
客人載入頁面
  → fetch https://rune-ai.corewise-me.workers.dev/api/config
  → 回傳 { aiEnabled: true/false, activeModel: "..." }
  → aiEnabled=true  → 顯示 AI 開關按鈕（客人預設 OFF，需手動開）
  → aiEnabled=false → 完全不顯示 AI 開關按鈕
  → fetch 失敗/timeout → AI 保持關閉，不影響占卜主流程
```

設定位置：`js/config/app-config.js` → `llm.workerUrl`

---

## 7. 本機開發

```bash
# 啟動前端（主目錄）
npx serve -l 8000 .

# 啟動 Worker（本機測試）
cd workers/rune-divination
cp .dev.vars.example .dev.vars   # 填入測試用 key
npx wrangler dev --port 8790

# 跑測試
npm test
node pool-run.mjs tests/btn-quick.mjs
```

---

## 8. 常見維護動作

| 情境 | 動作 |
|---|---|
| 開啟/關閉 AI | Admin 頁 → 修改 `enabled` → 儲存 |
| 換 AI 模型 | Admin 頁 → 修改 `activeModel` → 儲存 |
| 改每日免費次數 | `js/config/app-config.js` → `dailyFreeInterpretations` → push main |
| 改 Worker CORS 允許來源 | Cloudflare Dashboard → rune-ai → Settings → Variables → `ALLOWED_ORIGINS` |
| 緊急關閉所有 AI 呼叫 | Admin 頁 → `enabled: false` → 儲存（60 秒生效，不需部署）|
| 更新前端程式碼 | `git push origin main` → CI 自動部署 |
| 更新 Worker 程式碼 | `git push origin main` → CI 自動部署 |
