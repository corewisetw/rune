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
        for (const label of ['符文組', '四元素參照', '天然水晶參照', '五行參照']) {
            const marker = `- **${label}：**`;
            const line = section.body.split(/\r?\n/).find(item => item.startsWith(marker));
            assert.ok(line && line.slice(marker.length).trim(), `${rune.name} needs a non-empty ${label} entry`);
        }
        assert.match(section.body, /金|木|水|火|土|無固定五行/);
    });

    for (const [start, end, group] of [[0, 8, '第一 Ætt'], [8, 16, '第二 Ætt'], [16, 24, '第三 Ætt']]) {
        for (let index = start; index < end; index++) {
            assert.ok(sections[index].body.includes(group), `${sections[index].title} belongs to ${group}`);
        }
    }
    assert.match(sections[24].body, /不屬於任何 Ætt/);
});

test('cross-system labels are caveated and Wyrd is not presented as historical Elder Futhark', () => {
    assert.match(guide, /不是同一套傳統/);
    assert.match(guide, /不為了湊齊五行而硬配/);
    assert.match(guide, /不是歷史上的第 25 個 Elder Futhark 符文/);
    assert.match(guide, /三組、每組八個/);
    assert.match(guide, /Freyr／Freyja Ætt/);
    assert.match(guide, /Heimdall Ætt/);
    assert.match(guide, /Týr Ætt/);
    assert.match(guide, /四元素（火、水、風／氣、土）是另一套象徵系統/);
    assert.match(guide, /不是古代盧恩的固定配對/);
    assert.match(guide, /不表示水晶能治療疾病/);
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
