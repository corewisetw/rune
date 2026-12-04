const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

test('production build stages the app and rewrites paths to /rune/', () => {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rune-pages-build-'));
  try {
    const result = spawnSync(process.execPath, ['scripts/build-pages.mjs'], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, BUILD_OUTPUT_DIR: outputDir, PUBLIC_BASE_PATH: '/rune/' },
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);

    const index = fs.readFileSync(path.join(outputDir, 'rune', 'index.html'), 'utf8');
    const runePage = fs.readFileSync(path.join(outputDir, 'rune', 'runes', 'fehu.html'), 'utf8');
    const redirects = fs.readFileSync(path.join(outputDir, '_redirects'), 'utf8');
    const previewIndex = fs.readFileSync(path.join(outputDir, 'index.html'), 'utf8');
    const builtReadings = JSON.parse(fs.readFileSync(path.join(outputDir, 'rune', 'rune-readings.json'), 'utf8'));
    const sourceReadings = JSON.parse(fs.readFileSync(path.join(root, 'rune-readings.json'), 'utf8'));
    const interpreter = fs.readFileSync(path.join(outputDir, 'rune', 'js', 'services', 'AIInterpreter.js'), 'utf8');

    assert.match(index, /<base href="\/rune\/">/);
    assert.match(index, /<title data-i18n="meta\.title">/);
    assert.match(index, /<meta name="description"[^>]*data-i18n-content="meta\.description">/);
    assert.match(index, /href="css\/main\.css"/);
    assert.match(runePage, /href="\/rune\/"/);
    assert.match(redirects, /^\/rune\/runes\/:slug \/rune\/runes\/:slug\.html 200/m);
    assert.match(previewIndex, /url=\/rune\//);
    assert.match(interpreter, /fetch\(['"]rune-readings\.json['"]\)/);
    assert.deepEqual(builtReadings, sourceReadings);
    assert.ok(fs.existsSync(path.join(outputDir, 'rune', 'css', 'main.css')));
    assert.ok(fs.existsSync(path.join(outputDir, 'rune', 'js', 'app-main.js')));
    for (const locale of ['zh-TW', 'en', 'ja']) {
      assert.ok(fs.existsSync(path.join(outputDir, 'rune', 'js', 'data', 'rune-content', `${locale}.js`)), `${locale} rune content must ship`);
      assert.match(index, new RegExp(`js/data/rune-content/${locale}\\.js`));
    }
  } finally {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
});

test('source homepage stays relative for local root development', () => {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(index, /<base href="\.\/">/);
});
