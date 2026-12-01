/**
 * 生成 sitemap.xml
 * 用法：node scripts/generate-sitemap.mjs [domain]
 * 範例：node scripts/generate-sitemap.mjs https://rune.corewise.app
 *
 * 若未指定 domain，使用環境變數 SITE_URL，否則用 placeholder。
 */
import { writeFileSync } from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const root  = path.resolve(__dir, '..');
const req   = createRequire(root + '/package.json');
const { RUNES_DATA } = req(root + '/runes-data.js');

const DOMAIN = process.argv[2] || process.env.SITE_URL || 'https://yourdomain.com';
const NOW    = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

// ── 頁面清單 ───────────────────────────────────────────────────────────────
const pages = [
    // 主頁：最高優先、每週更新
    { loc: '/',             priority: '1.0', changefreq: 'weekly'  },
    // 符石圖鑑目錄頁
    { loc: '/runes/',       priority: '0.8', changefreq: 'monthly' },
    // 24 個 Elder Futhark 符石與 Wyrd 空白符石頁：SEO 核心
    ...RUNES_DATA
        .map(r => ({
            loc:        `/runes/${r.name.toLowerCase()}.html`,
            priority:   '0.7',
            changefreq: 'monthly',
        })),
];

// ── 生成 XML ───────────────────────────────────────────────────────────────
const urls = pages.map(p => `
  <url>
    <loc>${DOMAIN}${p.loc}</loc>
    <lastmod>${NOW}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;

const out = path.join(root, 'sitemap.xml');
writeFileSync(out, xml.trim().replace(/\r?\n/g, '\r\n') + '\r\n', 'utf8');
console.log(`✅ sitemap.xml 生成完成（${pages.length} 個 URL）`);
console.log(`   網域：${DOMAIN}`);
console.log(`   輸出：${out}`);
