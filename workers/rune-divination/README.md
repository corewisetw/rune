# Cloudflare NVIDIA LLM Gateway

> **已部署**：`https://rune-ai.corewise-me.workers.dev`  
> **Admin 頁**：`https://rune-ai.corewise-me.workers.dev/admin`（輸入 `config_token`）  
> **維護手冊**：見 [`docs/MAINTENANCE.md`](../../docs/MAINTENANCE.md)

這個 Worker 把符石網站的 `/api/interpret`、`/api/math-interpret` 轉送到 NVIDIA NIM OpenAI-compatible Chat Completions API。瀏覽器只呼叫 Worker；NVIDIA API key、模型選擇、功能開關都留在 Worker / Cloudflare，絕不放進前端。

共用元件放在 `workers/shared/`：`nvidia-provider.mjs` 處理固定 NVIDIA endpoint、timeout、錯誤分類與回應解析；`llm-config.mjs` 驗證跨站共用的設定 schema。不同網站 shell 可重用 provider/config，再各自提供 route adapter 和 prompt。

## 一次性部署

1. 安裝並登入 Wrangler：
   ```sh
   npx wrangler login
   ```
2. 建立 KV namespace：
   ```sh
   npx wrangler kv namespace create RUNE_LLM_CONFIG
   ```
   把輸出的 ID 加入 `wrangler.toml`，取消註解 `[[kv_namespaces]]` 區塊，binding 名稱必須是 `LLM_CONFIG`。這是管理頁即時存取設定的儲存空間。
3. `wrangler.toml` 預設允許 `https://corewise.me` 與 `https://rune2.corewise.me`。若更換前端網域，部署前更新 `ALLOWED_ORIGINS`；本機開發則在被 gitignore 的 `.dev.vars` 覆寫為 localhost origins。不要使用 `*`。
4. 設定密鑰（不要放在 JSON 或 git）：
   ```sh
   npx wrangler secret put NVIDIA_API_KEY
   npx wrangler secret put config_token
   ```
   > ✅ 已在 Cloudflare Dashboard → corewise-me 帳號設定完成。
   `config_token` 請用密碼管理器產生至少 32 bytes 隨機值。Worker 不會在任何回應或 log 中記錄它。
5. **正式環境必須手動**到 Cloudflare 為 Worker 加 Workers Rate Limiting binding，名稱 `API_RATE_LIMITER`，以 `CF-Connecting-IP` 做 key（建議先採每 IP 每分鐘 10 次，再按實際流量調整）。`wrangler.toml` 預設 `REQUIRE_RATE_LIMITER=true`；忘記建立 binding 時 Worker 會 fail closed，不會送出付費 API 請求。
6. 部署：
   ```sh
   npx wrangler deploy
   ```
7. 將 Worker URL 設為 GitHub Actions repository variable `PUBLIC_LLM_WORKER_URL`（例如 `https://<worker-name>.<account>.workers.dev`）。Cloudflare Pages build 會把此公開 URL 注入產物的 `app-config.js`；它不是 secret，切勿填入 NVIDIA API key。若未設定，網站中的 AI 功能會保持停用。

第一次部署的 `config/llm-config.json` 預設 `enabled: false`，所以還不會呼叫 NVIDIA。請到 `https://<worker-host>/admin` 開管理頁，貼上 `config_token`，按「讀取目前 JSON」，確認 `models` 裡的 ID 是你 NVIDIA NIM 帳號可用的模型，再設定 `activeModel` 並將 `enabled` 改為 `true`，最後儲存。管理 JSON 寫入 KV，不需因為換模型或開關 API 重新部署 Worker。

## 只改管理 JSON

| 欄位 | 用途 |
|---|---|
| `enabled` | 全域 NVIDIA API 總開關；`false` 時不會發出上游請求 |
| `activeModel` | 目前使用的 NVIDIA model ID，必須出現在 `models` allowlist |
| `models` | 可被選用的模型與管理頁顯示名稱；只接受 NVIDIA model ID 字串，不可設定 endpoint |
| `fallbackModels` | 上游回傳 429/5xx 或網路失敗時依序嘗試的備援 model（最多 2 個） |
| `features.interpretation` | 一般占卜解讀路由開關 |
| `features.mathPolish` | 數學引擎草稿潤飾開關；預設關閉 |
| `timeoutMs` | 整個請求（含 fallback）的總時間上限，1–25 秒；前端 30 秒 timeout 前會安全結束 |
| `maxTokens` / `temperature` | Chat Completions 生成設定 |

`config/llm-config.json` 是無 KV 或 KV 尚未設定時的唯讀安全預設；**管理頁成功儲存後，KV 內容是執行時的唯一真相**。KV 更新跨 Cloudflare 節點可能稍有延遲。

## 容錯與安全

- API 關閉、KV 壞掉、API key 遺漏、驗證失敗、超時、NVIDIA 429/5xx、空回應、非 JSON 回應都有明確錯誤碼；前端既有 `AIInterpreter` 會退回本地牌義。
- 只在明確的 429/5xx 回應切換 allowlist 中的 fallback model，並在總 timeout 內遵守 `Retry-After`；模糊的網路中斷與 timeout 不重送，避免上游已處理時重複計費。
- 模型 endpoint 固定為 `https://integrate.api.nvidia.com/v1/chat/completions`，不允許管理 JSON 指定 URL，避免 SSRF。
- 語系只接受 `zh-TW`、`en`、`ja` 和明確列出的 alias；system instruction 的輸出語言由 Worker allowlist 決定，不信任前端的 `outputLanguage`。
- CORS 只允許 `ALLOWED_ORIGINS`；Body 有大小與 prompt 長度上限。API key 不回傳給前端。
- JSON structured logs 含 `requestId`/Cloudflare Ray ID、route、model、狀態、延遲與錯誤碼；**不記錄 prompt、回應內容、API key 或 IP**。錯誤回應的 `requestId` 可用於 Cloudflare Workers Logs / `npx wrangler tail` 查詢。
- Admin API 要求 Bearer `config_token`；頁面只將 token 留在記憶體，不寫 `localStorage`。管理頁回應加上嚴格 CSP、`X-Frame-Options: DENY`、`no-store` 與 `no-referrer`。KV/secret 的 Cloudflare 控制台仍應啟用 MFA。

## 本機開發與測試

```sh
cd workers/rune-divination
cp .dev.vars.example .dev.vars   # 填入測試用 key/token；REQUIRE_RATE_LIMITER=false 僅供本機使用
npx wrangler dev
```

根目錄測試涵蓋 Worker 路由、關閉開關、CORS、KV admin 權限/驗證、model failover、timeout、日誌脫敏與 client URL 設定：

```sh
npm test
```

管理頁 BrowserPool smoke test（需另開本機 Worker）：

```sh
npx wrangler dev --local --port 8790
# 另一個 terminal，在專案根目錄
node pool-run.mjs tests/cloudflare-llm-admin.mjs
```

**目前尚未拿實際 NVIDIA key 呼叫模型**；測試以 mock Provider 驗證 Worker 行為。`config/llm-config.json` 內的兩個 model ID 是範例，部署前請確認 NVIDIA NIM catalog 中的可用名稱與帳號權限。
