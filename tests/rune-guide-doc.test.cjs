'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RUNES_DATA } = require('../runes-data.js');

const guidePath = path.join(__dirname, '..', 'docs/guides/rune-meanings-and-five-elements.md');
const guide = fs.readFileSync(guidePath, 'utf8');

function runeSections() {
    const headings = [...guide.matchAll(/^### (\d{2}) · (.+)$/gm)];
    return headings.map((heading, index) => ({
        number: Number(heading[1]),
        title: heading[2],
        body: guide.slice(heading.index, headings[index + 1]?.index ?? guide.length),
    }));
}

test('friend-facing guide covers all 24 Elder Futhark runes and Wyrd', () => {
    const sections = runeSections();
    assert.equal(RUNES_DATA.length, 25);
    assert.equal(sections.length, 25);

    RUNES_DATA.forEach((rune, index) => {
        const section = sections[index];
        assert.equal(section.number, index + 1);
        assert.ok(section.title.includes(rune.symbol), `missing glyph for ${rune.name}`);
        assert.ok(section.title.includes(rune.name), `missing name for ${rune.name}`);
        assert.ok(section.title.includes(rune.chineseName), `missing Chinese name for ${rune.name}`);
        assert.match(section.body, /\*\*核心意義：\*\*/);
        assert.match(section.body, /\*\*正位：\*\*/);
        assert.match(section.body, /\*\*逆位：\*\*/);
        assert.match(section.body, /\*\*五行參照：\*\*/);
        assert.match(section.body, /金|木|水|火|土|無固定五行/);
    });
});

test('five-element labels are explicitly analogies and Wyrd is not presented as historical Elder Futhark', () => {
    assert.match(guide, /不是同一套傳統/);
    assert.match(guide, /不為了湊齊五行而硬配/);
    assert.match(guide, /不是歷史上的第 25 個 Elder Futhark 符文/);
    const sections = runeSections();
    for (const [name, label] of [['Fehu', '金（鬆散類比）'], ['Hagalaz', '水（鬆散類比）'], ['Isa', '水（鬆散類比）']]) {
        const section = sections.find(item => item.title.includes(name));
        assert.ok(section, `missing section for ${name}`);
        assert.ok(section.body.includes(label), `${name} should explain its weak element analogy`);
    }
    for (const [name, label] of [['Ingwaz', '弱聯想木'], ['Dagaz', '弱聯想火']]) {
        const section = sections.find(item => item.title.includes(name));
        assert.ok(section, `missing section for ${name}`);
        assert.ok(section.body.includes(label), `${name} should label the element as an optional analogy`);
    }

    for (const name of ['Uruz', 'Thurisaz', 'Ansuz', 'Raidho', 'Gebo', 'Wunjo', 'Nauthiz', 'Perthro', 'Algiz', 'Tiwaz', 'Ehwaz', 'Mannaz', 'Wyrd']) {
        const section = runeSections().find(item => item.title.includes(name));
        assert.ok(section, `missing section for ${name}`);
        assert.match(section.body, /\*\*五行參照：\*\* \*\*無固定五行\*\*/i, `${name} should not be forced into a five-element category`);
    }
});
