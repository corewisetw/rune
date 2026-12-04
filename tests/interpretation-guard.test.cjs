const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ console: { warn() {} }, setTimeout, clearTimeout, AbortController, URL });
vm.runInContext(fs.readFileSync(path.join(root, 'js/services/InterpretationGuard.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/services/AIInterpreter.js'), 'utf8'), context);
vm.runInContext('this.InterpretationGuard = InterpretationGuard; this.AIInterpreter = AIInterpreter;', context);
const guard = new context.InterpretationGuard();
const dataContext = vm.createContext({});
dataContext.window = dataContext;
vm.runInContext(fs.readFileSync(path.join(root, 'js/data/rune-content/zh-TW.js'), 'utf8'), dataContext);
vm.runInContext(fs.readFileSync(path.join(root, 'runes-data.js'), 'utf8'), dataContext);
vm.runInContext('this.runeRecords = RUNES_DATA;', dataContext);

function makeSession() {
    const words = [
        ['整體', ['平衡', '方向']],
        ['過去石', ['勇氣', '力量']],
        ['當下石', ['溝通', '智慧']],
        ['未來石', ['收穫', '成長']],
    ];
    return {
        selectedRunes: words.map(([chineseName, keywords]) => ({ chineseName, keywords })),
    };
}

function paragraphText(html) {
    return html.replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, '').trim();
}

test('fallback is clean three-paragraph prose within target length and retains every rune core', () => {
    const session = makeSession();
    const html = guard.fallback(session);
    const text = paragraphText(html);
    const paragraphs = html.match(/<p>/g) || [];
    const count = text.replace(/\s/g, '').length;

    assert.equal(paragraphs.length, 3);
    assert.ok(count >= 350 && count <= 450, `fallback char count: ${count}`);
    assert.ok((text.match(/[。！？!?]/g) || []).length >= 6);
    for (const rune of session.selectedRunes) {
        assert.ok(rune.keywords.some(word => text.includes(word)), `missing ${rune.chineseName} keyword`);
    }
    for (const term of context.InterpretationGuard.SYSTEM_TERMS) {
        assert.ok(!text.includes(term), `fallback contains forbidden term ${term}`);
    }
    assert.equal(guard.evaluate(html, session).requiresRetry, false);
});

test('fallback stays mechanically valid with every production rune record', () => {
    for (const rune of dataContext.runeRecords) {
        const session = { selectedRunes: [rune, rune, rune, rune] };
        const fallback = guard.fallback(session);
        const result = guard.evaluate(fallback, session);
        assert.equal(result.requiresRetry, false, `${rune.chineseName}: ${result.issues.map(issue => issue.code).join(', ')}`);
    }
});

test('mechanical cleanup removes Markdown, repairs cliches, and reflows prose into three paragraphs', () => {
    const session = makeSession();
    const source = `# 總而言之，過去的勇氣仍在。\n\n值得注意的是，當下的溝通需要耐心。\n\n這代表著未來的收穫值得期待，整體方向仍有平衡。`;
    const result = guard.evaluate(source, session);

    assert.equal((result.html.match(/<p>/g) || []).length, 3);
    assert.ok(!result.text.includes('總而言之'));
    assert.ok(!result.text.includes('值得注意的是'));
    assert.ok(!result.text.includes('這代表著'));
    assert.ok(!result.text.includes('#'));
});

test('strict system vocabulary and missing core terms are reported for retry', () => {
    const session = makeSession();
    const bad = `我們從客觀結構看見答案。當下的內在心境仍在變化。未來還有未知。${'你可以慢慢調整自己的步伐，辨認真正重要的事情。'.repeat(9)}`;
    const result = guard.evaluate(bad, session);

    assert.ok(result.requiresRetry);
    assert.ok(result.issues.some(issue => issue.code === 'system-terms'));
    assert.ok(result.issues.some(issue => issue.code === 'missing-core'));
});

test('list output, severely short output, and sentence-count drift are marked for retry', () => {
    const session = makeSession();
    const list = guard.evaluate('- 勇氣\n- 溝通\n- 收穫', session);
    const short = guard.evaluate('過去勇氣。當下溝通。未來收穫。', session);
    const tooFewSentences = guard.evaluate(
        '過去的勇氣和當下的溝通仍需要放在一起衡量，未來的收穫不必急著定論，整體平衡會隨著每次選擇慢慢形成，請把步伐放穩並在條件改變時重新整理方向，讓現有經驗成為下一步的參考而不是限制。'.repeat(5),
        session,
    );

    assert.ok(list.issues.some(issue => issue.code === 'list-format'));
    assert.ok(short.issues.some(issue => issue.code === 'too-short'));
    assert.ok(tooFewSentences.issues.some(issue => issue.code === 'sentence-count'));
});

test('minor overlength is truncated only at a complete sentence boundary', () => {
    const session = makeSession();
    const base = guard.fallback(session);
    const longThird = `${base.slice(base.indexOf('</p>') + 4, base.lastIndexOf('<p>'))}`;
    const prose = paragraphText(base).split(/(?<=[。！？!?])/);
    const padded = `${prose.slice(0, 2).join('')}\n\n${prose.slice(2).join('')}${'這句用來補足有限的字數。'.repeat(4)}`;
    const result = guard.evaluate(padded, session);
    const lastParagraph = result.text.split('\n\n')[2] || '';

    assert.ok(longThird.length > 0);
    assert.ok(result.count <= 450, `char count: ${result.count}`);
    assert.ok(/[。！？!?]$/.test(lastParagraph));
});

test('AI JSON renderer validates the schema and escapes untrusted HTML before rendering', () => {
    const interpreter = new context.AIInterpreter('https://api.example.test');
    const rendered = interpreter.renderJSON({
        positions: [{ key: 'past', rune: '<img src=x onerror=alert(1)>', upright: true, text: '<script>alert(1)</script>' }],
        advice: '<svg onload=alert(1)>',
    }, 'en');

    assert.ok(rendered.includes('&lt;img src=x onerror=alert(1)&gt;'));
    assert.ok(rendered.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(rendered.includes('&lt;svg onload=alert(1)&gt;'));
    assert.doesNotMatch(rendered, /<img|<script|<svg/i);
    assert.equal(interpreter.renderJSON({ positions: [{ key: 'attacker-key', rune: 'x', upright: true, text: 'x' }], advice: '' }, 'en'), null);
    assert.equal(interpreter.renderJSON({ positions: [{ key: 'past', rune: 'x', upright: true, text: 'x' }, { key: 'past', rune: 'y', upright: false, text: 'y' }], advice: '' }, 'en'), null);
    assert.equal(interpreter.renderJSON({ positions: [{ key: 'past', rune: 'x', upright: true, text: 'x' }] }, 'en'), null);
    assert.equal(interpreter.renderJSON({ positions: [] }, 'en'), null);
});

test('AI polish retries once with violations and then returns algorithmic fallback', async () => {
    const session = makeSession();
    let calls = 0;
    const interpreter = new context.AIInterpreter('https://api.example.test');
    interpreter._buildMathDraft = () => 'math draft';
    context.fetch = async (_url, options) => {
        calls += 1;
        const body = JSON.parse(options.body);
        if (calls === 2) assert.match(body.draft, /本次輸出未通過機械檢查/);
        return {
            ok: true,
            json: async () => ({ success: true, interpretation: '我們在客觀結構中看見答案。' }),
        };
    };

    const result = await interpreter.getMathInterpretation(session);
    assert.equal(calls, 2);
    assert.equal((result.match(/<p>/g) || []).length, 3);
    assert.ok(!paragraphText(result).includes('客觀結構'));
    assert.ok(paragraphText(result).includes('勇氣'));
});

test('disabled math-polish feature falls through to the regular language-aware AI route', async () => {
    const originalFetch = context.fetch;
    const originalMathEngine = context.RuneMathEngine;
    const calls = [];
    context.RuneMathEngine = {};
    context.fetch = async (url) => {
        calls.push(url);
        if (url.endsWith('/api/math-interpret')) {
            return { ok: false, status: 503, json: async () => ({ code: 'FEATURE_DISABLED', error: 'feature disabled' }) };
        }
        return {
            ok: true,
            json: async () => ({
                success: true,
                interpretation: JSON.stringify({
                    positions: [{ key: 'overall', rune: 'Fehu', upright: true, text: 'General AI interpretation.' }],
                    advice: 'Take one step.',
                }),
            }),
        };
    };

    try {
        const session = {
            type: 'four-runes',
            language: 'zh-TW',
            generatePrompt: () => 'reading prompt',
        };
        const interpreter = new context.AIInterpreter('https://api.example.test');
        interpreter._buildMathDraft = () => 'math draft';
        const result = await interpreter.interpret(session);

        assert.deepEqual(calls, [
            'https://api.example.test/api/math-interpret',
            'https://api.example.test/api/interpret',
        ]);
        assert.match(result, /General AI interpretation\./);
    } finally {
        context.fetch = originalFetch;
        if (originalMathEngine === undefined) delete context.RuneMathEngine;
        else context.RuneMathEngine = originalMathEngine;
    }
});

test('math-polish and regular AI share one overall timeout budget', async () => {
    const originalFetch = context.fetch;
    const originalMathEngine = context.RuneMathEngine;
    let regularRequestAborted = false;
    context.RuneMathEngine = {};
    context.fetch = async (url, options) => {
        if (url.endsWith('/api/math-interpret')) {
            await new Promise(resolve => setTimeout(resolve, 35));
            return { ok: false, status: 503, json: async () => ({ code: 'FEATURE_DISABLED', error: 'feature disabled' }) };
        }
        return new Promise((resolve, reject) => {
            const abort = () => {
                regularRequestAborted = true;
                const error = new Error('request deadline reached');
                error.name = 'AbortError';
                reject(error);
            };
            if (options.signal.aborted) abort();
            else options.signal.addEventListener('abort', abort, { once: true });
        });
    };

    try {
        const interpreter = new context.AIInterpreter('https://api.example.test');
        interpreter.timeout = 50;
        interpreter._buildMathDraft = () => 'math draft';
        interpreter.getTableInterpretation = async () => '<p>local fallback</p>';
        const session = {
            type: 'four-runes',
            language: 'zh-TW',
            generatePrompt: () => 'reading prompt',
        };
        const startedAt = Date.now();
        const result = await interpreter.interpret(session);
        const elapsedMs = Date.now() - startedAt;

        assert.equal(regularRequestAborted, true);
        assert.match(result, /local fallback/);
        assert.ok(elapsedMs < 250, `workflow exceeded one bounded deadline: ${elapsedMs}ms`);
    } finally {
        context.fetch = originalFetch;
        if (originalMathEngine === undefined) delete context.RuneMathEngine;
        else context.RuneMathEngine = originalMathEngine;
    }
});
