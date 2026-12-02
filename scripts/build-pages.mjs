#!/usr/bin/env node
/**
 * Stage the static site for its public URL prefix without modifying source files.
 * Local source uses relative URLs; CI sets PUBLIC_BASE_PATH=/rune/ and deploys dist/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.resolve(root, process.env.BUILD_OUTPUT_DIR || 'dist');
const rawBasePath = (process.env.PUBLIC_BASE_PATH || '/rune/').trim();

function normalizeBasePath(value) {
  if (!value.startsWith('/')) throw new Error('PUBLIC_BASE_PATH must start with /.');
  if (value.includes('..') || value.includes('?') || value.includes('#')) {
    throw new Error('PUBLIC_BASE_PATH must be a plain URL path.');
  }
  const segments = value.split('/').filter(Boolean);
  return segments.length ? `/${segments.join('/')}/` : '/';
}

const basePath = normalizeBasePath(rawBasePath);
const mountPath = basePath === '/' ? '' : basePath.slice(0, -1);
const siteOutputDir = path.join(outputDir, mountPath.slice(1));
const staticEntries = [
  'index.html',
  'favicon.ico',
  'site.webmanifest',
  'runes-data.js',
  'rune-readings.json',
  'robots.txt',
  'sitemap.xml',
  'assets',
  'css',
  'js',
  'runes',
];
const textExtensions = new Set(['.html', '.js', '.css', '.xml', '.txt', '.json', '.webmanifest']);

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(siteOutputDir, { recursive: true });

for (const entry of staticEntries) {
  const source = path.join(root, entry);
  if (!fs.existsSync(source)) throw new Error(`Required deployment file is missing: ${entry}`);
  fs.cpSync(source, path.join(siteOutputDir, entry), { recursive: true });
}

function rewriteTextFiles(directory) {
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) {
      rewriteTextFiles(file);
      continue;
    }
    if (!textExtensions.has(path.extname(item.name).toLowerCase())) continue;

    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/<base\s+href=["'][^"']*["']\s*\/?\s*>/i, `<base href="${basePath}">`);
    content = content.replaceAll('/rune/', basePath);
    fs.writeFileSync(file, content);
  }
}

rewriteTextFiles(siteOutputDir);

// Cloudflare Pages reads _redirects at the output root; keep routes aligned with the mount path.
fs.writeFileSync(
  path.join(outputDir, '_redirects'),
  `${mountPath}/runes/:slug ${mountPath}/runes/:slug.html 200\n`,
);

// Make the Pages preview origin root useful while the app itself lives below /rune/.
fs.writeFileSync(
  path.join(outputDir, 'index.html'),
  `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${basePath}"><title>Rune</title></head><body><a href="${basePath}">Open Rune Divination</a><script>location.replace(${JSON.stringify(basePath)});</script></body></html>\n`,
);

console.log(`Built static site at ${path.relative(root, outputDir)} for base path ${basePath}`);
