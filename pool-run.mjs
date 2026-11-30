// 透過常駐 BrowserPool（共用池 :9302）跑一段 Playwright 測試，複用瀏覽器、不自己開關。
// 規則：先 browser_tabs new → browser_run_code_unsafe(測試) → browser_tabs close（不帶 index）。
// 用法：node pool-run.mjs <測試檔.mjs>
//   測試檔需 export default 一個「async (page) => {...}」的函式原始碼會被送進池執行，
//   回傳值（物件）會被印出。截圖請在測試裡用絕對路徑 page.screenshot({path})。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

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
  await client.connect(new SSEClientTransport(new URL(SSE)));
  // 共用池：先開自己的分頁
  const nt = await client.callTool({ name: 'browser_tabs', arguments: { action: 'new' } });
  openedTab = !nt.isError;

  const r = await client.callTool({ name: 'browser_run_code_unsafe', arguments: { code } });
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
  try { if (openedTab) await client.callTool({ name: 'browser_tabs', arguments: { action: 'close' } }); } catch {}
  await client.close().catch(() => {});
}
