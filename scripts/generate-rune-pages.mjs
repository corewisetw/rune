/**
 * 生成 24 個 Elder Futhark + Wyrd 空白符石 SEO 內容頁（多語言版）
 * 用法：node scripts/generate-rune-pages.mjs
 *
 * 設計原則：
 *   - 單一 HTML 檔內嵌所有語言資料（JSON object）
 *   - 頁面載入時偵測 navigator.language，自動顯示對應語系
 *   - 使用者可手動切換語系，以 localStorage 記憶選擇
 *   - 語系切換以 CSS fade（opacity）淡入淡出呈現
 */
import { writeFileSync, mkdirSync } from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const root  = path.resolve(__dir, '..');
const SITE_PATH = '/rune';
const SITE_URL = `https://corewise.me${SITE_PATH}`;
const writeHtml = (file, content) => writeFileSync(file, content.replace(/\r?\n/g, '\r\n'), 'utf8');
const req   = createRequire(root + '/package.json');

const { RUNES_DATA }     = req(root + '/runes-data.js');
const { RUNES_EXTENDED } = req(root + '/js/data/runes-extended.js');
const RUNES_ORIENTATION_EN = req(root + '/js/data/runes-orientation-en.js');

mkdirSync(path.join(root, 'runes'), { recursive: true });

// ── 合併基本資料 + 擴充資料 ────────────────────────────────────────────────
const merged = RUNES_DATA
    .map(r => {
        const slug = r.name.toLowerCase();
        const ext = RUNES_EXTENDED.find(e => e.slug === slug);
        const orientationEn = RUNES_ORIENTATION_EN[slug];
        if (!orientationEn?.upright?.short || !orientationEn?.upright?.detailed
            || !orientationEn?.reversed?.short || !orientationEn?.reversed?.detailed) {
            throw new Error(`Missing English orientation copy for rune: ${slug}`);
        }
        return { ...r, ...(ext || {}), orientationEn };
    });

// ── UI 標籤 i18n ───────────────────────────────────────────────────────────
const UI = {
    'zh-TW': {
        upright:    '▲ 正位',
        reversed:   '▽ 逆位',
        love:       '💕 感情',
        career:     '💼 事業',
        wealth:     '💰 財富',
        etymology:  '📜 詞源與歷史',
        mythology:  '⚡ 北歐神話連結',
        poem:       '📖 古代盧恩詩',
        poemNote:   '※ 盧恩詩為公共領域歷史文獻（Anglo-Saxon / Norwegian / Icelandic Rune Poems）',
        ctaTitle:   (name) => `🔮 親身體驗 ${name} 的指引`,
        ctaDesc:    '透過 AI 輔助解讀，探索盧恩符石為你帶來的個人洞見',
        ctaBtn:     '立即免費占卜',
        prevLabel:  '上一個符石',
        nextLabel:  '下一個符石',
        allTitle:   '24 個 Elder Futhark 符石 + Wyrd 空白符石',
        breadcrumb: '盧恩符石圖鑑',
        aettLabel:  (a) => a,
        elemLabel:  (e) => `元素：${e}`,
        badge:      'Elder Futhark',
    },
    'en': {
        upright:    '▲ Upright',
        reversed:   '▽ Reversed',
        love:       '💕 Love',
        career:     '💼 Career',
        wealth:     '💰 Wealth',
        etymology:  '📜 Etymology & History',
        mythology:  '⚡ Norse Mythology',
        poem:       '📖 Ancient Rune Poem',
        poemNote:   '※ Rune poems are public domain historical texts (Anglo-Saxon, Norwegian, Icelandic).',
        ctaTitle:   (name) => `🔮 Experience ${name}'s Guidance`,
        ctaDesc:    'Receive AI-guided personal insights through rune divination',
        ctaBtn:     'Free Divination',
        prevLabel:  'Previous Rune',
        nextLabel:  'Next Rune',
        allTitle:   '24 Elder Futhark Runes + Wyrd Blank Rune',
        breadcrumb: 'Rune Library',
        aettLabel:  (a) => a,
        elemLabel:  (e) => `Element: ${e}`,
        badge:      'Elder Futhark',
    },
};

// ── 建構單頁 HTML ──────────────────────────────────────────────────────────
function buildPage(rune, allRunes) {
    const prev = allRunes[(allRunes.indexOf(rune) - 1 + allRunes.length) % allRunes.length];
    const next = allRunes[(allRunes.indexOf(rune) + 1) % allRunes.length];

    // 嵌入 HTML 的 JSON 多語言資料
    const langs = {
        'zh-TW': {
            metaTitle:       rune.metaTitle?.zh   || `${rune.name}（${rune.chineseName}）符石意義`,
            metaDesc:        rune.metaDesc?.zh    || '',
            uptShort:        rune.upright.short,
            uptDetail:       rune.upright.detailed,
            revShort:        rune.reversed.short,
            revDetail:       rune.reversed.detailed,
            etymology:       rune.etymology?.zh   || '',
            mythology:       rune.mythology?.zh   || '',
            poem:            rune.poem?.zh        || '',
            love:            rune.aspects?.love?.zh    || '',
            career:          rune.aspects?.career?.zh  || '',
            wealth:          rune.aspects?.wealth?.zh  || '',
            aett:            rune.aettZh          || rune.aett || '',
            element:         rune.elementZh       || rune.element || '',
        },
        'en': {
            metaTitle:       rune.metaTitle?.en   || `${rune.name} Rune Meaning`,
            metaDesc:        rune.metaDesc?.en    || '',
            uptShort:        rune.orientationEn.upright.short,
            uptDetail:       rune.orientationEn.upright.detailed,
            revShort:        rune.orientationEn.reversed.short,
            revDetail:       rune.orientationEn.reversed.detailed,
            etymology:       rune.etymology?.en   || '',
            mythology:       rune.mythology?.en   || '',
            poem:            rune.poem?.en || rune.poem?.zh || '',
            love:            rune.aspects?.love?.en    || '',
            career:          rune.aspects?.career?.en  || '',
            wealth:          rune.aspects?.wealth?.en  || '',
            aett:            rune.aett            || '',
            element:         rune.element         || '',
        },
    };

    const esc = (s) => String(s || '').replace(/`/g, '\\`').replace(/\$/g, '\\$');

    return `<!DOCTYPE html>
<html lang="zh-Hant" data-lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title id="page-title">${esc(langs['zh-TW'].metaTitle)}</title>
  <meta name="description"  id="page-desc"    content="${esc(langs['zh-TW'].metaDesc)}">
  <link rel="canonical"     href="${SITE_URL}/runes/${rune.slug}.html">
  <link rel="icon" type="image/png" sizes="512x512" href="${SITE_PATH}/assets/icons/transparent-symbol/bindrune-gold-512x512.png">
  <meta property="og:url"   content="${SITE_URL}/runes/${rune.slug}.html">
  <meta property="og:image" content="${SITE_URL}/assets/og-image/og-image-square-1200x1200.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="1200">
  <meta property="og:title" id="og-title"     content="${esc(langs['zh-TW'].metaTitle)}">
  <meta property="og:type"  content="article">

  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"Article","headline":"${esc(langs['zh-TW'].metaTitle)}","about":{"@type":"Thing","name":"${rune.name} Rune"}}
  </script>

  <style>
    /* ── 設計變數 ── */
    :root {
      --bg: #0a0a0a; --bg2: #131620; --bg3: #1e2030;
      --text: #e8e6df; --text2: #b0aaa0;
      --gold: #d4af37; --gold2: #f4d03f;
      --purple: #9e8cc8;
      --border: #2a2d3e; --r: 12px;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--text);
           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
           line-height: 1.75; }

    /* ── 導覽 ── */
    .nav { background: var(--bg2); border-bottom: 1px solid var(--border);
           padding: 14px 24px; display: flex; align-items: center;
           justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .nav__left { display: flex; align-items: center; gap: 10px; }
    .nav__logo  { color: var(--gold); font-weight: 700; text-decoration: none; font-size: 1.1rem; }
    .nav__sep   { color: #3a3d4e; }
    .nav__crumb { color: var(--text2); font-size: 0.88rem; }

    /* ── 語系切換器 ── */
    .lang-switcher { display: flex; gap: 6px; }
    .lang-btn {
      background: transparent; border: 1px solid var(--border);
      color: var(--text2); border-radius: 6px; padding: 4px 12px;
      font-size: 0.82rem; cursor: pointer; transition: all .2s;
    }
    .lang-btn:hover  { border-color: var(--gold); color: var(--gold); }
    .lang-btn.active { background: rgba(212,175,55,.12); border-color: var(--gold); color: var(--gold); }

    /* ── 淡入淡出過渡 ── */
    .fade-wrap {
      transition: opacity .25s ease;
    }
    .fade-wrap.fading { opacity: 0; }

    /* ── 主容器 ── */
    .container { max-width: 820px; margin: 0 auto; padding: 40px 24px 80px; }

    /* ── 標題卡 ── */
    .rune-hero {
      display: flex; align-items: center; gap: 28px;
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--r); padding: 32px; margin-bottom: 28px;
    }
    .rune-symbol {
      font-size: 5rem; line-height: 1; color: var(--gold); flex-shrink: 0;
      text-shadow: 0 0 32px rgba(212,175,55,.35);
    }
    .rune-hero h1       { font-size: 1.9rem; color: var(--gold2); margin-bottom: 8px; }
    .rune-hero__meaning { margin-top: 8px; color: var(--text2); }
    .badges             { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .badge {
      background: rgba(212,175,55,.1); border: 1px solid rgba(212,175,55,.25);
      color: var(--gold); border-radius: 20px; padding: 2px 10px; font-size: 0.78rem;
    }

    /* ── 卡片 ── */
    .card {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--r); padding: 26px; margin-bottom: 16px;
    }
    .card-title { color: var(--gold); font-size: 1rem; font-weight: 600; margin-bottom: 14px; }
    .card p     { color: var(--text2); }

    /* ── 正逆位 ── */
    .orientations { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
    @media (max-width: 540px) { .orientations { grid-template-columns: 1fr; } }
    .orient-card {
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: var(--r); padding: 20px;
    }
    .orient-label { font-size: 0.78rem; font-weight: 700; text-transform: uppercase;
                    letter-spacing: .06em; margin-bottom: 8px; }
    .orient-card--up  .orient-label { color: var(--gold); }
    .orient-card--rev .orient-label { color: var(--purple); }
    .orient-short  { font-weight: 600; margin-bottom: 8px; }
    .orient-detail { font-size: 0.88rem; color: var(--text2); }

    /* ── 三面向 ── */
    .aspects { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 16px; }
    @media (max-width: 540px) { .aspects { grid-template-columns: 1fr; } }
    .aspect-card {
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: 10px; padding: 16px;
    }
    .aspect-label { font-size: 0.82rem; color: var(--gold); font-weight: 600; margin-bottom: 8px; }
    .aspect-text  { font-size: 0.87rem; color: var(--text2); }

    /* ── 引用 ── */
    blockquote {
      border-left: 3px solid var(--gold);
      padding: 10px 18px; margin: 0 0 10px;
      color: var(--text2); font-style: italic;
      background: rgba(212,175,55,.04); border-radius: 0 8px 8px 0;
    }
    blockquote cite { display: block; font-size: 0.78rem; color: #555;
                      font-style: normal; margin-top: 6px; }
    .poem-note { font-size: 0.78rem; color: #555; margin-top: 10px; }

    /* ── CTA ── */
    .cta {
      text-align: center;
      background: linear-gradient(135deg, rgba(212,175,55,.07), rgba(212,175,55,.02));
      border: 1px solid rgba(212,175,55,.22);
      border-radius: var(--r); padding: 36px; margin: 28px 0;
    }
    .cta h2 { color: var(--gold2); margin-bottom: 10px; font-size: 1.25rem; }
    .cta p  { color: var(--text2); margin-bottom: 20px; }
    .btn-cta {
      display: inline-block; background: var(--gold); color: #0a0a0a;
      font-weight: 700; padding: 13px 30px; border-radius: 8px;
      text-decoration: none; font-size: 0.95rem; transition: background .2s;
    }
    .btn-cta:hover { background: var(--gold2); }

    /* ── 相鄰導航 ── */
    .rune-nav {
      display: flex; justify-content: space-between; gap: 10px; margin-top: 28px;
    }
    .rune-nav a {
      flex: 1; display: flex; align-items: center; gap: 10px;
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: 10px; padding: 14px 16px;
      text-decoration: none; color: var(--text); transition: border-color .2s;
    }
    .rune-nav a:hover   { border-color: var(--gold); }
    .rune-nav a.--next  { justify-content: flex-end; text-align: right; }
    .rune-nav__sym      { font-size: 1.8rem; color: var(--gold); flex-shrink: 0; }
    .rune-nav__sub      { font-size: 0.75rem; color: var(--text2); display: block; }
    .rune-nav__name     { font-size: 0.9rem; font-weight: 600; }

    /* ── 全部符石格 ── */
    .rune-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .rune-chip {
      display: flex; align-items: center; gap: 6px;
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: 8px; padding: 6px 11px; text-decoration: none;
      color: var(--text); font-size: 0.83rem; transition: border-color .15s;
    }
    .rune-chip:hover         { border-color: var(--gold); }
    .rune-chip.--current     { border-color: var(--gold); background: rgba(212,175,55,.08); }
    .rune-chip__sym          { color: var(--gold); font-size: 1.1rem; }
  </style>
</head>
<body>

<!-- 導覽 -->
<nav class="nav">
  <div class="nav__left">
    <a class="nav__logo" href="${SITE_PATH}/">🔮 Rune</a>
    <span class="nav__sep">›</span>
    <span class="nav__crumb i18n" data-key="breadcrumb"></span>
    <span class="nav__sep">›</span>
    <span class="nav__crumb">${rune.name}</span>
  </div>
  <!-- 語系切換器 -->
  <div class="lang-switcher" role="group" aria-label="Language">
    <button class="lang-btn" data-lang="zh-TW">繁中</button>
    <button class="lang-btn" data-lang="en">EN</button>
  </div>
</nav>

<!-- 淡入淡出包裝層 -->
<div class="fade-wrap" id="fadeWrap">
<div class="container">

  <!-- 標題卡 -->
  <div class="rune-hero">
    <div class="rune-symbol">${rune.symbol}</div>
    <div>
      <h1>${rune.name}（${rune.chineseName}）</h1>
      <div class="badges">
        <span class="badge i18n" data-key="aettBadge"></span>
        <span class="badge i18n" data-key="elemBadge"></span>
        <span class="badge">Elder Futhark</span>
      </div>
      <p class="rune-hero__meaning">${rune.meaning}</p>
    </div>
  </div>

  <!-- 正位 / 逆位 -->
  <div class="orientations">
    <div class="orient-card orient-card--up">
      <div class="orient-label i18n" data-key="upright"></div>
      <div class="orient-short  i18n" data-key="uptShort"></div>
      <div class="orient-detail i18n" data-key="uptDetail"></div>
    </div>
    <div class="orient-card orient-card--rev">
      <div class="orient-label i18n" data-key="reversed"></div>
      <div class="orient-short  i18n" data-key="revShort"></div>
      <div class="orient-detail i18n" data-key="revDetail"></div>
    </div>
  </div>

  <!-- 三面向 -->
  <div class="aspects">
    <div class="aspect-card">
      <div class="aspect-label i18n" data-key="love"></div>
      <div class="aspect-text  i18n" data-key="love_text"></div>
    </div>
    <div class="aspect-card">
      <div class="aspect-label i18n" data-key="career"></div>
      <div class="aspect-text  i18n" data-key="career_text"></div>
    </div>
    <div class="aspect-card">
      <div class="aspect-label i18n" data-key="wealth"></div>
      <div class="aspect-text  i18n" data-key="wealth_text"></div>
    </div>
  </div>

  <!-- 詞源 -->
  <div class="card">
    <div class="card-title i18n" data-key="etymology"></div>
    <p class="i18n" data-key="etymology_text"></p>
  </div>

  <!-- 神話 -->
  <div class="card">
    <div class="card-title i18n" data-key="mythology"></div>
    <p class="i18n" data-key="mythology_text"></p>
  </div>

  <!-- 古代詩句 -->
  <div class="card">
    <div class="card-title i18n" data-key="poem"></div>
    <blockquote>
      <p class="i18n" data-key="poem_text"></p>
      <cite>— ${rune.poem?.source || 'Rune Poem'}</cite>
    </blockquote>
    <p class="poem-note i18n" data-key="poemNote"></p>
  </div>

  <!-- CTA -->
  <div class="cta">
    <h2 class="i18n" data-key="ctaTitle"></h2>
    <p  class="i18n" data-key="ctaDesc"></p>
    <a class="btn-cta" href="${SITE_PATH}/"><span class="i18n" data-key="ctaBtn"></span></a>
  </div>

  <!-- 相鄰符石 -->
  <div class="rune-nav">
    <a href="./${prev.slug}.html">
      <div class="rune-nav__sym">${prev.symbol}</div>
      <div>
        <span class="rune-nav__sub i18n" data-key="prevLabel"></span>
        <span class="rune-nav__name">${prev.name}（${prev.chineseName}）</span>
      </div>
    </a>
    <a class="--next" href="./${next.slug}.html">
      <div>
        <span class="rune-nav__sub i18n" data-key="nextLabel"></span>
        <span class="rune-nav__name">${next.name}（${next.chineseName}）</span>
      </div>
      <div class="rune-nav__sym">${next.symbol}</div>
    </a>
  </div>

  <!-- 全部符石 -->
  <div class="card" style="margin-top:16px;">
    <div class="card-title i18n" data-key="allTitle"></div>
    <div class="rune-grid">
      ${allRunes.map(r =>
        `<a class="rune-chip${r.slug === rune.slug ? ' --current' : ''}" href="./${r.slug}.html">` +
        `<span class="rune-chip__sym">${r.symbol}</span><span>${r.name}</span></a>`
      ).join('\n      ')}
    </div>
  </div>

</div><!-- /.container -->
</div><!-- /#fadeWrap -->

<script>
// ── 多語言資料 ────────────────────────────────────────────────────────────
const LANGS = ${JSON.stringify(langs, null, 2)};

const UI = {
  'zh-TW': {
    breadcrumb: '盧恩符石圖鑑',
    upright:    '▲ 正位',
    reversed:   '▽ 逆位',
    love:       '💕 感情',
    career:     '💼 事業',
    wealth:     '💰 財富',
    etymology:  '📜 詞源與歷史',
    mythology:  '⚡ 北歐神話連結',
    poem:       '📖 古代盧恩詩',
    poemNote:   ${JSON.stringify(rune.name === 'Wyrd' ? '※ 空白符石沒有古代盧恩詩，是現代增補。' : '※ 盧恩詩為公共領域歷史文獻（Anglo-Saxon / Norwegian / Icelandic Rune Poems）')},
    ctaTitle:   '🔮 親身體驗 ${rune.name} 的指引',
    ctaDesc:    '透過 AI 輔助解讀，探索盧恩符石為你帶來的個人洞見',
    ctaBtn:     '立即免費占卜',
    prevLabel:  '上一個符石',
    nextLabel:  '下一個符石',
    allTitle:   '24 個 Elder Futhark 符石 + Wyrd 空白符石',
  },
  'en': {
    breadcrumb: 'Rune Library',
    upright:    '▲ Upright',
    reversed:   '▽ Reversed',
    love:       '💕 Love',
    career:     '💼 Career',
    wealth:     '💰 Wealth',
    etymology:  '📜 Etymology & History',
    mythology:  '⚡ Norse Mythology',
    poem:       '📖 Ancient Rune Poem',
    poemNote:   ${JSON.stringify(rune.name === 'Wyrd' ? '※ The blank rune has no historical rune poem; it is a modern addition.' : '※ Rune poems are public domain historical texts.')},
    ctaTitle:   '🔮 Experience ${rune.name}\\'s Guidance',
    ctaDesc:    'Receive AI-guided personal insights through rune divination',
    ctaBtn:     'Free Divination',
    prevLabel:  'Previous Rune',
    nextLabel:  'Next Rune',
    allTitle:   '24 Elder Futhark Runes + Wyrd Blank Rune',
  },
};

// ── 語系初始化 ────────────────────────────────────────────────────────────
function detectLang() {
    const saved  = localStorage.getItem('rune_ui_lang');
    if (saved && LANGS[saved]) return saved;
    const sys = (navigator.language || 'zh-TW');
    if (sys.startsWith('zh')) return 'zh-TW';
    return LANGS[sys] ? sys : 'en';
}

// ── 渲染指定語系 ───────────────────────────────────────────────────────────
function render(lang) {
    const data = LANGS[lang] || LANGS['zh-TW'];
    const ui   = UI[lang]   || UI['zh-TW'];

    // 合併渲染用資料
    const ctx = {
        ...ui,
        uptShort:      data.uptShort,
        uptDetail:     data.uptDetail,
        revShort:      data.revShort,
        revDetail:     data.revDetail,
        etymology_text:  data.etymology,
        mythology_text:  data.mythology,
        poem_text:       data.poem,
        love_text:       data.love,
        career_text:     data.career,
        wealth_text:     data.wealth,
        aettBadge:  lang === 'en' ? data.aett   : data.aett   ,
        elemBadge:  lang === 'en' ? 'Element: ' + data.element : '元素：' + data.element,
    };

    // 填入所有 i18n 元素
    document.querySelectorAll('.i18n[data-key]').forEach(el => {
        const val = ctx[el.dataset.key];
        if (val !== undefined) el.textContent = val;
    });

    // 更新 meta / html lang
    document.title = data.metaTitle;
    document.querySelector('meta[name="description"]').content = data.metaDesc;
    document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant' : lang;
    document.documentElement.dataset.lang = lang;

    // 更新語系按鈕狀態
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
}

// ── 語系切換（淡出 → 更新 → 淡入）────────────────────────────────────────
const wrap = document.getElementById('fadeWrap');

function switchLang(lang) {
    if (!LANGS[lang]) return;
    wrap.classList.add('fading');
    setTimeout(() => {
        render(lang);
        localStorage.setItem('rune_ui_lang', lang);
        wrap.classList.remove('fading');
    }, 240);  // 配合 CSS transition: opacity .25s
}

// 語系按鈕點擊
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => switchLang(btn.dataset.lang));
});

// 初始渲染（不需要淡入淡出，直接渲染）
render(detectLang());
// 初始標記正確的 active 按鈕
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === detectLang());
});
</script>
</body>
</html>`;
}

// ── 生成所有頁面 ───────────────────────────────────────────────────────────
let count = 0;
for (const rune of merged) {
    if (!rune.slug) { console.warn(`⚠️  跳過 ${rune.name}（無 slug）`); continue; }
    writeHtml(path.join(root, 'runes', `${rune.slug}.html`), buildPage(rune, merged));
    console.log(`✅  runes/${rune.slug}.html`);
    count++;
}

// ── 目錄頁 runes/index.html ────────────────────────────────────────────────
const indexHtml = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>24 Elder Futhark Runes + Wyrd Blank Rune Guide | Rune</title>
  <meta name="description" content="探索 24 個 Elder Futhark 盧恩符石與現代增補的 Wyrd 空白符石，了解其詞源、神話、感情、事業與財富解讀。">
  <link rel="canonical" href="${SITE_URL}/runes/">
  <link rel="icon" type="image/png" sizes="512x512" href="${SITE_PATH}/assets/icons/transparent-symbol/bindrune-gold-512x512.png">
  <meta property="og:url" content="${SITE_URL}/runes/">
  <meta property="og:title" content="Elder Futhark 24 Runes + Wyrd Blank Rune Guide | Rune">
  <meta property="og:image" content="${SITE_URL}/assets/og-image/og-image-square-1200x1200.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="1200">
  <style>
    :root { --bg:#0a0a0a; --bg2:#131620; --text:#e8e6df; --text2:#b0aaa0;
            --gold:#d4af37; --gold2:#f4d03f; --border:#2a2d3e; --r:12px; }
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{background:var(--bg);color:var(--text);font-family:system-ui,sans-serif;line-height:1.7;}
    .nav{background:var(--bg2);border-bottom:1px solid var(--border);padding:14px 24px;}
    .nav a{color:var(--gold);text-decoration:none;font-weight:700;}
    .container{max-width:900px;margin:0 auto;padding:48px 24px 80px;}
    h1{font-size:1.9rem;color:var(--gold2);margin-bottom:10px;}
    .sub{color:var(--text2);margin-bottom:40px;}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;}
    .rune-card{
      display:flex;align-items:center;gap:14px;
      background:var(--bg2);border:1px solid var(--border);
      border-radius:var(--r);padding:16px;
      text-decoration:none;color:var(--text);
      transition:border-color .2s,transform .2s;
    }
    .rune-card:hover{border-color:var(--gold);transform:translateY(-2px);}
    .sym{font-size:2.2rem;color:var(--gold);}
    .name{font-weight:600;font-size:0.95rem;}
    .zh{font-size:0.82rem;color:var(--text2);}
    .kw{font-size:0.78rem;color:#555;margin-top:2px;}
  </style>
</head>
<body>
<nav class="nav"><a href="${SITE_PATH}/">🔮 Rune</a></nav>
<div class="container">
  <h1>🔮 Elder Futhark 24 個符石 + Wyrd 空白符石圖鑑</h1>
  <p class="sub">24 個古老北歐符石與現代 Wyrd 空白符石的完整解析——詞源、神話、感情 · 事業 · 財富</p>
  <div class="grid">
    ${merged.map(r =>
      `<a class="rune-card" href="./${r.slug}.html">` +
      `<div class="sym">${r.symbol}</div>` +
      `<div><div class="name">${r.name}</div>` +
      `<div class="zh">${r.chineseName}</div>` +
      `<div class="kw">${(r.keywords || []).slice(0,2).join(' · ')}</div></div></a>`
    ).join('\n    ')}
  </div>
</div>
</body>
</html>`;

writeHtml(path.join(root, 'runes', 'index.html'), indexHtml);
console.log(`\n✅  runes/index.html`);
console.log(`\n🎉 共生成 ${count} 個符石頁 + 1 個目錄頁`);
