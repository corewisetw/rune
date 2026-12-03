// 透過常駐 BrowserPool（共用池 :9302）跑一段 Playwright 測試，複用瀏覽器、不自己開關。
// 規則：先 browser_tabs new → browser_run_code_unsafe(測試) → browser_tabs close（不帶 index）。
// 用法：node pool-run.mjs <測試檔.mjs>
//   測試檔需 export default 一個「async (page) => {...}」的函式原始碼會被送進池執行，
//   回傳值（物件）會被印出。截圖請在測試裡用絕對路徑 page.screenshot({path})。
//
// Timeout 設計（防止卡死）：
//   CONNECT_TIMEOUT  預設 10s — SSE 連線建立
//   TOOL_TIMEOUT     預設 20s — browser_tabs new/close
//   RUN_TIMEOUT      預設 90s — browser_run_code_unsafe（測試腳本執行）
//   可用環境變數覆蓋：BP_CONNECT_MS / BP_TOOL_MS / BP_RUN_MS

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const CONNECT_MS = Number(process.env.BP_CONNECT_MS) || 10_000;
const TOOL_MS    = Number(process.env.BP_TOOL_MS)    || 20_000;
const RUN_MS     = Number(process.env.BP_RUN_MS)     || 90_000;

/** Promise.race 版 timeout — 超時就 reject */
function withTimeout(promise, ms, label) {
  let timer;
  const race = Promise.race([
    promise,
    new Promise((_, rej) => {
      timer = setTimeout(() => rej(new Error(`⏱ timeout: ${label} (${ms}ms)`)), ms);
    }),
  ]);
  race.finally(() => clearTimeout(timer)).catch(() => {});
  return race;
}

// 複用 BrowserPool client 目錄已安裝的 MCP SDK
const require = createRequire('D:/HAN/web/.claude/tools/browser-pool/client/package.json');
const imp = (sub) => import(pathToFileURL(require.resolve(sub)).href);
const { Client } = await imp('@modelcontextprotocol/sdk/client/index.js');
const { SSEClientTransport } = await imp('@modelcontextprotocol/sdk/client/sse.js');

const SSE = process.env.BP_SSE || 'http://localhost:9302/sse';
const testFile = process.argv[2];
if (!testFile) { console.error('用法: node pool-run.mjs <測試檔.mjs>'); process.exit(2); }

// 測試檔內容就是函式原始碼字串（async (page) => { ... }）
const code = readFileSync(testFile, 'utf8');
const txt = (r) => (r.content || []).map((c) => c.text || '').join('\n');

const client = new Client({ name: 'pool-run', version: '1.0.0' });
let openedTab = false;
try {
  // ── 1. 連線（有 timeout）
  await withTimeout(
    client.connect(new SSEClientTransport(new URL(SSE))),
    CONNECT_MS,
    `connect ${SSE}`,
  );

  // ── 2. 開新分頁（有 timeout）
  const nt = await withTimeout(
    client.callTool({ name: 'browser_tabs', arguments: { action: 'new' } }),
    TOOL_MS,
    'browser_tabs new',
  );
  openedTab = !nt.isError;

  // ── 3. 執行測試腳本（最長 RUN_MS）
  const r = await withTimeout(
    client.callTool({ name: 'browser_run_code_unsafe', arguments: { code } }),
    RUN_MS,
    `run ${testFile}`,
  );
  const body = txt(r);
  if (r.isError) { console.error('❌ 執行失敗:\n' + body.slice(0, 2000)); process.exitCode = 1; }
  else {
    // 取出測試回傳的最後一段 JSON
    const matches = body.match(/\{[\s\S]*\}/g);
    console.log(matches ? matches[matches.length - 1] : body);
  }
} catch (e) {
  console.error('❌ 連線/執行例外:', e && e.message || e);
  process.exitCode = 1;
} finally {
  // ── 4. 關分頁（給 5s，超時直接放棄，不阻塞退出）
  try {
    if (openedTab) {
      await withTimeout(
        client.callTool({ name: 'browser_tabs', arguments: { action: 'close' } }),
        5_000,
        'browser_tabs close',
      );
    }
  } catch {}
  try { await withTimeout(client.close(), 3_000, 'client.close'); } catch {}
  // 強制退出，避免 SSE keep-alive 或 pending timer 拖住 process
  process.exit(process.exitCode || 0);
}
