'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { RUNES_DATA } = require('../runes-data.js');
const RUNES_ORIENTATION_EN = require('../js/data/runes-orientation-en.js');
const ORIENTATION_FIELDS = ['uptShort', 'uptDetail', 'revShort', 'revDetail'];
const CJK = /[\u3400-\u9fff]/;

function readGeneratedLanguages(slug) {
    const html = fs.readFileSync(path.join(__dirname, '..', 'runes', `${slug}.html`), 'utf8');
    const match = html.match(/const LANGS = (\{[\s\S]*?\n\});/);
    assert.ok(match, `${slug}.html should embed its localized page data`);
    return JSON.parse(match[1]);
}

test('all English rune SEO pages have translated upright and reversed copy', () => {
    const runes = RUNES_DATA;
    assert.equal(runes.length, 25);

    for (const rune of runes) {
        const slug = rune.name.toLowerCase();
        const translation = RUNES_ORIENTATION_EN[slug];
        assert.ok(translation, `missing English orientation data for ${slug}`);

        for (const direction of ['upright', 'reversed']) {
            for (const field of ['short', 'detailed']) {
                const copy = translation[direction]?.[field];
                assert.ok(copy, `missing ${direction}.${field} English copy for ${slug}`);
                assert.doesNotMatch(copy, CJK, `${slug} ${direction}.${field} must not fall back to Chinese`);
            }
        }

        const html = fs.readFileSync(path.join(__dirname, '..', 'runes', `${slug}.html`), 'utf8');
        assert.match(html, /href="\.\/[a-z]+\.html"/);
        const englishPage = readGeneratedLanguages(slug).en;
        const expected = {
            uptShort: translation.upright.short,
            uptDetail: translation.upright.detailed,
            revShort: translation.reversed.short,
            revDetail: translation.reversed.detailed,
        };
        for (const field of ORIENTATION_FIELDS) {
            assert.equal(englishPage[field], expected[field], `${slug} English ${field} should use its translation`);
            assert.doesNotMatch(englishPage[field], CJK, `${slug} English ${field} must not contain Chinese text`);
        }
    }
});

test('rune directory links resolve to generated HTML pages and includes the Wyrd blank rune', () => {
    const root = path.resolve(__dirname, '..');
    const slugs = RUNES_DATA.map(rune => rune.name.toLowerCase());
    const directory = fs.readFileSync(path.join(root, 'runes/index.html'), 'utf8');
    const directoryLinks = [...directory.matchAll(/<a class="rune-card" href="\.\/([^\"]+)">/g)]
        .map(([, target]) => target);

    assert.equal(directoryLinks.length, 25);
    assert.deepEqual(directoryLinks, slugs.map(slug => `${slug}.html`));

    for (const slug of slugs) {
        const html = fs.readFileSync(path.join(root, 'runes', `${slug}.html`), 'utf8');
        const runeLinks = [...html.matchAll(/href="(\.\/[a-z]+\.html)"/g)].map(([, href]) => href);
        assert.ok(runeLinks.length >= 27, `${slug} should link to adjacent runes and the full directory`);
        for (const href of runeLinks) {
            const target = path.join(root, 'runes', href.slice(2));
            assert.ok(fs.existsSync(target), `${slug} links to missing page ${href}`);
        }
    }

    const wyrd = fs.readFileSync(path.join(root, 'runes/wyrd.html'), 'utf8');
    assert.match(wyrd, /not part of the historical 24-rune Elder Futhark/i);
    assert.match(wyrd, /Wyrd Blank Rune Meaning/);
    const wyrdEnglish = readGeneratedLanguages('wyrd').en;
    assert.match(wyrdEnglish.poem, /modern addition/i);
    assert.doesNotMatch(wyrdEnglish.poem, CJK);
});
