#!/usr/bin/env node
/**
 * scripts/inject-meta.mjs
 * ─────────────────────────────────────────────────────────────
 * 讀取 js/config/site-meta.js → 自動寫入：
 *   • index.html  的 <!-- @@META-START@@ … @@META-END@@ --> 區塊
 *   • site.webmanifest
 *
 * 用法：node scripts/inject-meta.mjs
 * ─────────────────────────────────────────────────────────────
 */

import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, resolve } from 'path';
import { createRequire } from 'module';

const __dir  = dirname(fileURLToPath(import.meta.url));
const ROOT   = resolve(__dir, '..');
const _req   = createRequire(import.meta.url);
const META   = _req(resolve(ROOT, 'js/config/site-meta.js'));

// ── 1. 產生 HTML 片段 ─────────────────────────────────────────

function buildMetaHtml(m) {
    const f = m.favicon;
    return `
    <!-- @@META-START@@ — 由 scripts/inject-meta.mjs 自動生成，請勿手動修改；改 js/config/site-meta.js 後重跑腳本 — -->

    <!-- ── 主要 SEO ── -->
    <title data-i18n="meta.title">${m.title}</title>
    <meta name="description" content="${m.description}" data-i18n-content="meta.description">
    <meta name="keywords"    content="${m.keywords}">
    <meta name="author"      content="${m.author}">
    <link rel="canonical"    href="${m.canonical}">

    <!-- ── Favicon / PWA ── -->
    <link rel="icon" type="image/x-icon"   href="${f.ico}">
    <link rel="icon" type="image/png" sizes="16x16"   href="${f.png16}">
    <link rel="icon" type="image/png" sizes="32x32"   href="${f.png32}">
    <link rel="icon" type="image/png" sizes="48x48"   href="${f.png48}">
    <link rel="icon" type="image/png" sizes="64x64"   href="${f.png64}">
    <link rel="icon" type="image/png" sizes="128x128" href="${f.png128}">
    <link rel="icon" type="image/png" sizes="256x256" href="${f.png256}">
    <link rel="apple-touch-icon" sizes="180x180"      href="${f.appleTouchIcon}">
    <link rel="manifest" href="${m.manifest}">

    <!-- ── 主題色 ── -->
    <meta name="theme-color" content="${m.themeColor}">

    <!-- ── Open Graph（FB / LINE / Discord 分享預覽）── -->
    <meta property="og:type"             content="${m.og.type}">
    <meta property="og:url"              content="${m.og.url}">
    <meta property="og:site_name"        content="${m.og.siteName}">
    <meta property="og:title"            content="${m.og.title}">
    <meta property="og:description"      content="${m.og.description}">
    <meta property="og:image"            content="${m.og.image}">
    <meta property="og:image:type"       content="${m.og.imageType}">
    <meta property="og:image:width"      content="${m.og.imageWidth}">
    <meta property="og:image:height"     content="${m.og.imageHeight}">
    <meta property="og:locale"           content="${m.og.locale}">
    <meta property="og:locale:alternate" content="${m.og.localeAlternate}">

    <!-- ── Twitter / X Card ── -->
    <meta name="twitter:card"        content="${m.twitter.card}">
    <meta name="twitter:title"       content="${m.twitter.title}">
    <meta name="twitter:description" content="${m.twitter.description}">
    <meta name="twitter:image"       content="${m.twitter.image}">

    <!-- @@META-END@@ -->`.trimStart();
}

// ── 2. 更新 index.html ───────────────────────────────────────

function injectHtml(meta) {
    const path   = resolve(ROOT, 'index.html');
    let   html   = readFileSync(path, 'utf8');
    const start  = '<!-- @@META-START@@';
    const end    = '<!-- @@META-END@@ -->';
    const si     = html.indexOf(start);
    const ei     = html.indexOf(end);

    if (si === -1 || ei === -1) {
        // 第一次：在 <base href> / <meta name="viewport"> 之後插入（charset/viewport/base 保持不動）
        const anchors = ['<base href', '<meta name="viewport"', '<meta charset'];
        let anchorEnd = -1;
        for (const a of anchors) {
            const idx = html.indexOf(a);
            if (idx !== -1) {
                // 找到該行的行尾
                anchorEnd = html.indexOf('\n', idx);
                if (anchorEnd !== -1) break;
            }
        }
        if (anchorEnd === -1) throw new Error('找不到 head 插入錨點');

        // 找原本舊 meta 區塊的結尾（<link rel="stylesheet" 之前那行）
        const ssIdx  = html.indexOf('<link rel="stylesheet"');
        const ssLine = html.lastIndexOf('\n', ssIdx);  // stylesheet 那行的前一個換行

        const before = html.slice(0, anchorEnd + 1);   // 保留到錨點行尾（含換行）
        const after  = html.slice(ssLine);              // 保留 stylesheet 那行起
        html = before + '\n' + buildMetaHtml(meta) + '\n' + after;
        console.log('  ✅ 首次注入：已建立 @@META@@ 區塊（charset/viewport/base 保持不動）');
    } else {
        // 後續更新：只替換區塊內容
        const before = html.slice(0, si);
        const after  = html.slice(ei + end.length);
        html = before + buildMetaHtml(meta) + after;
        console.log('  ✅ 已更新 @@META@@ 區塊');
    }

    writeFileSync(path, html, 'utf8');
}

// ── 3. 更新 site.webmanifest ─────────────────────────────────

function injectManifest(meta) {
    const path = resolve(ROOT, 'site.webmanifest');
    const f    = meta.favicon;
    const p    = meta.pwa;
    const manifest = {
        name:             p.name,
        short_name:       p.shortName,
        start_url:        p.startUrl,
        scope:            p.scope,
        display:          p.display,
        theme_color:      p.themeColor,
        background_color: p.backgroundColor,
        icons: [
            { src: f.android192, sizes: '192x192', type: 'image/png' },
            { src: f.android512, sizes: '512x512',  type: 'image/png', purpose: 'any maskable' },
        ],
    };
    writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    console.log('  ✅ site.webmanifest 已更新');
}

// ── 執行 ─────────────────────────────────────────────────────

console.log('📦 inject-meta.mjs 開始...');
try {
    injectHtml(META);
    injectManifest(META);
    console.log('🎉 完成！index.html 與 site.webmanifest 已同步更新。');
} catch (e) {
    console.error('❌ 錯誤：', e.message);
    process.exit(1);
}
