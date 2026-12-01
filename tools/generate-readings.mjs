/**
 * tools/generate-readings.mjs
 * 批次呼叫 NVIDIA 的 OpenAI-compatible API，為所有符文 × 位置 × 方向生成占卜解讀
 * 輸出：rune-readings.json（靜態查表，部署到 Cloudflare Pages 後無需 API Key）
 *
 * 用法：
 *   NVIDIA_API_KEY=nvapi-... node tools/generate-readings.mjs
 *
 * 中斷可重跑：已生成的條目存在 tools/readings-progress.json，不會重複呼叫
 */

import OpenAI from 'openai';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { RUNES_DATA } = require('../runes-data.js');

// ── 設定 ────────────────────────────────────────────────────────────────────
const MODEL          = 'meta/llama-3.3-70b-instruct';  // NVIDIA 免費模型
const MAX_TOKENS     = 300;
const DELAY_MS       = 400;   // 每次 API call 間隔（避免 rate limit）
const PROGRESS_FILE  = 'tools/readings-progress.json';
const OUTPUT_FILE    = 'rune-readings.json';

// 5 個位置（past/present/future 供三石陣與四石陣共用）
const POSITIONS = {
  guidance: { label: '單石指引',   desc: '作為整體指引與建議，直接給問卜者一個核心提示' },
  past:     { label: '過去影響',   desc: '代表影響當下處境的過去因素、已發生的事件或能量' },
  present:  { label: '當下狀況',   desc: '代表此刻的核心能量、當前面對的挑戰或機會' },
  future:   { label: '未來趨勢',   desc: '代表若沿著當前路徑前進，可能展現的結果或走向' },
  overall:  { label: '總體建議',   desc: '四石陣的核心主題牌，統攝整個占卜的整體指引與建議' },
};

// ── 初始化 ───────────────────────────────────────────────────────────────────
if (!process.env.NVIDIA_API_KEY) {
  console.error('❌ 缺少環境變數 NVIDIA_API_KEY');
  console.error('   用法：在 .env 填入 NVIDIA_API_KEY=nvapi-...');
  process.exit(1);
}

const client = new OpenAI({
  apiKey:  process.env.NVIDIA_API_KEY,
  baseURL: 'https://integrate.api.nvidia.com/v1',
});
const progress = existsSync(PROGRESS_FILE)
  ? JSON.parse(readFileSync(PROGRESS_FILE, 'utf-8'))
  : {};

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function saveProgress() {
  writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf-8');
}

// ── 核心：生成單一條目 ────────────────────────────────────────────────────────
async function generateOne(rune, orientation, posKey) {
  const cacheKey = `${rune.name.toLowerCase()}__${orientation}__${posKey}`;
  if (progress[cacheKey]) return progress[cacheKey]; // 命中快取，直接回傳

  const orientLabel = orientation === 'upright' ? '正位' : '逆位';
  const pos         = POSITIONS[posKey];

  const prompt =
`你是一位深諳北歐盧恩符文的占卜師，以古老智慧為現代人指引方向。

符文：${rune.name}（${rune.symbol}）— ${rune.chineseName}
核心意義：${rune.meaning}
關鍵詞：${rune.keywords.join('、')}
方向：${orientLabel}
占卜位置：${pos.label}（${pos.desc}）

請用繁體中文寫出這張牌在此位置的解讀。
規則：
- 2 至 3 句話，約 60～100 字
- 語氣神秘、溫暖而富有智慧，像真正的占卜師對問卜者說話
- 內容須結合「${pos.label}」位置的特定含義，而非只描述符文本身
- 逆位應帶出阻礙、內化或延遲的面向
- 直接給出解讀文字，不加任何標題、符號或說明`;

  const msg = await client.chat.completions.create({
    model:      MODEL,
    max_tokens: MAX_TOKENS,
    messages:   [{ role: 'user', content: prompt }],
  });

  const text = msg.choices[0].message.content.trim();
  progress[cacheKey] = text;
  saveProgress();
  return text;
}

// ── 主流程 ────────────────────────────────────────────────────────────────────
async function main() {
  const posKeys = Object.keys(POSITIONS);

  // 統計總數
  let total = 0;
  for (const rune of RUNES_DATA) {
    const orients = rune.reversible === false ? ['upright'] : ['upright', 'reversed'];
    total += orients.length * posKeys.length;
  }

  // 計算已快取數
  const cached = Object.keys(progress).length;
  console.log(`\n🔮 盧恩解讀生成器`);
  console.log(`   模型：${MODEL}`);
  console.log(`   總計：${total} 條 / 已快取：${cached} 條 / 待生成：${total - cached} 條\n`);

  const result = {};
  let done = 0;

  for (const rune of RUNES_DATA) {
    const runeKey  = rune.name.toLowerCase();
    result[runeKey] = { _meta: { name: rune.name, symbol: rune.symbol, chineseName: rune.chineseName } };

    const orients = rune.reversible === false ? ['upright'] : ['upright', 'reversed'];

    for (const orient of orients) {
      result[runeKey][orient] = {};

      for (const posKey of posKeys) {
        const text = await generateOne(rune, orient, posKey);
        result[runeKey][orient][posKey] = text;
        done++;

        const fromCache = progress[`${runeKey}__${orient}__${posKey}`] === text;
        const tag = fromCache ? '⚡快取' : '✨新增';
        console.log(`[${String(done).padStart(3)}/${total}] ${tag} ${rune.name.padEnd(10)} ${orient.padEnd(10)} ${posKey}`);

        if (!fromCache) await delay(DELAY_MS);
      }
    }
  }

  // 輸出最終 JSON
  writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2), 'utf-8');

  console.log(`\n✅ 完成！共 ${done} 條`);
  console.log(`📄 輸出：${OUTPUT_FILE}`);
  console.log(`💾 進度：${PROGRESS_FILE}（可刪除）\n`);
}

main().catch(err => {
  console.error('\n❌ 生成失敗：', err.message);
  process.exit(1);
});
