/**
 * 網站 Meta 設定 — 單一真相
 * ─────────────────────────────────────────────────────────────
 * 修改任何 SEO / favicon / OG / Twitter / PWA 資訊，只需改這支檔案。
 * 改完執行：  node scripts/inject-meta.mjs
 * → 自動更新 index.html 與 site.webmanifest
 * ─────────────────────────────────────────────────────────────
 */

const SITE_META = {

    // ── 基本 SEO ────────────────────────────────────────────────
    title:       '盧恩符石占卜 | 免費 AI 解讀 · Rune Divination',
    description: '免費線上盧恩符石占卜，結合古老北歐 Elder Futhark 智慧與 AI 輔助解讀，探索感情、事業、人生指引。Free rune divination with AI interpretation.',
    keywords:    '盧恩符石,盧恩占卜,Elder Futhark,rune divination,rune reading,AI占卜',
    author:      'corewise',
    canonical:   'https://corewise.me/rune/',
    themeColor:  '#0a0f1e',

    // ── Favicon（路徑相對於 index.html 所在目錄）────────────────
    favicon: {
        ico:            'favicon.ico',                            // 瀏覽器自動請求 /favicon.ico
        png16:          'assets/icons/favicon-16x16.png',
        png32:          'assets/icons/favicon-32x32.png',
        png48:          'assets/icons/favicon-48x48.png',
        png64:          'assets/icons/favicon-64x64.png',
        png128:         'assets/icons/favicon-128x128.png',
        png256:         'assets/icons/favicon-256x256.png',
        png1024:        'assets/icons/favicon-1024x1024.png',
        appleTouchIcon: 'assets/icons/apple-touch-icon.png',      // 180x180，iOS 主畫面
        android192:     'assets/icons/android-chrome-192x192.png',
        android512:     'assets/icons/android-chrome-512x512.png',
    },
    manifest: 'site.webmanifest',

    // ── Open Graph（FB / LINE / Discord 分享預覽）───────────────
    og: {
        type:            'website',
        url:             'https://corewise.me/rune/',
        siteName:        '盧恩符石占卜',
        title:           '盧恩符石占卜 | 免費 AI 解讀',
        description:     '結合古老北歐 Elder Futhark 智慧與 AI，為你的感情、事業、人生提供指引。',
        image:           'https://corewise.me/rune/assets/og-image/og-image-square-1200x1200.jpg',
        imageType:       'image/jpeg',
        imageWidth:      1200,
        imageHeight:     1200,
        locale:          'zh_TW',
        localeAlternate: 'en_US',
    },

    // ── Twitter / X Card ────────────────────────────────────────
    twitter: {
        card:        'summary_large_image',
        title:       '盧恩符石占卜 | 免費 AI 解讀',
        description: '結合古老北歐 Elder Futhark 智慧與 AI，為你提供感情、事業、人生指引。',
        image:       'https://corewise.me/rune/assets/og-image/og-image-square-1200x1200.jpg',
    },

    // ── PWA Manifest ────────────────────────────────────────────
    pwa: {
        name:            '盧恩符石占卜',
        shortName:       '盧恩占卜',
        startUrl:        './',
        scope:           './',
        themeColor:      '#0a0f1e',
        backgroundColor: '#0d152e',
        display:         'standalone',
    },
};

// Node.js 相容（供 inject-meta.mjs 使用）
if (typeof module !== 'undefined') module.exports = SITE_META;
