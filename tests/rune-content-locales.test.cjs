const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RUNES_DATA } = require('../runes-data.js');

const CJK = /[\u3400-\u9fff]/;
const LOCALE_PACKS = {
  'zh-TW': require('../js/data/rune-content/zh-TW.js'),
  en: require('../js/data/rune-content/en.js'),
  ja: require('../js/data/rune-content/ja.js'),
};
const RUNE_SLUGS = RUNES_DATA.map(rune => rune.name.toLowerCase()).sort();

test('each rune locale file has the same complete rune set and content schema', () => {
  assert.equal(RUNE_SLUGS.length, 25);

  for (const [locale, pack] of Object.entries(LOCALE_PACKS)) {
    assert.deepEqual(Object.keys(pack).sort(), RUNE_SLUGS, `${locale} must cover every rune`);
    for (const [slug, content] of Object.entries(pack)) {
      assert.ok(content.displayName, `${locale}/${slug} needs a displayName`);
      assert.ok(content.meaning, `${locale}/${slug} needs a meaning`);
      assert.ok(Array.isArray(content.keywords) && content.keywords.length > 0, `${locale}/${slug} needs localized keywords`);
      for (const direction of ['upright', 'reversed']) {
        assert.ok(content[direction]?.short, `${locale}/${slug} needs ${direction}.short`);
        assert.ok(content[direction]?.detailed, `${locale}/${slug} needs ${direction}.detailed`);
      }
      if (locale === 'en') {
        const copy = [content.displayName, content.meaning, ...content.keywords,
          content.upright.short, content.upright.detailed,
          content.reversed.short, content.reversed.detailed].join(' ');
        assert.doesNotMatch(copy, CJK, `${locale}/${slug} must not contain Chinese fallback text`);
      }
    }
  }
});

test('root rune records are composed from the zh-TW locale pack', () => {
  const zhTw = LOCALE_PACKS['zh-TW'];
  for (const rune of RUNES_DATA) {
    const source = zhTw[rune.name.toLowerCase()];
    assert.equal(rune.chineseName, source.chineseName);
    assert.equal(rune.meaning, source.meaning);
    assert.deepEqual(rune.keywords, source.keywords);
    assert.deepEqual(rune.upright, source.upright);
    assert.deepEqual(rune.reversed, source.reversed);
  }
});

test('browser loads all locale files before constructing default rune records', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [
    'js/data/rune-content/zh-TW.js',
    'js/data/rune-content/en.js',
    'js/data/rune-content/ja.js',
    'runes-data.js',
  ].map(source => html.indexOf(`src="${source}"`));
  assert.ok(scripts.every(index => index >= 0), 'index.html must load each locale module and rune core');
  assert.ok(scripts.every((index, i) => i === 0 || scripts[i - 1] < index), 'locale files must load before runes-data.js');
});
