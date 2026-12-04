'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
let configPromise;
const getConfig = () => configPromise ||= import('../workers/shared/llm-config.mjs');
const defaults = JSON.parse(fs.readFileSync(path.join(root, 'workers/rune-divination/config/llm-config.json'), 'utf8'));

test('shared LLM config accepts shell-specific boolean flags and strips unknown root fields', async () => {
    const { validateLlmConfig } = await getConfig();
    const config = validateLlmConfig({
        ...defaults,
        features: { interpretation: true, mathPolish: false, anotherShellSearch: true },
        providerSecret: 'must-not-survive-validation',
    });

    assert.deepEqual(config.features, {
        interpretation: true,
        mathPolish: false,
        anotherShellSearch: true,
    });
    assert.equal(Object.hasOwn(config, 'providerSecret'), false);
});

test('shared LLM config rejects unsafe feature keys, non-boolean flags and excessive flags', async () => {
    const { validateLlmConfig } = await getConfig();
    assert.throws(() => validateLlmConfig({ ...defaults, features: { 'bad.key': true } }), /名稱格式錯誤/);
    assert.throws(() => validateLlmConfig({ ...defaults, features: { search: 'true' } }), /必須是 boolean/);
    assert.throws(() => validateLlmConfig({
        ...defaults,
        features: Object.fromEntries(Array.from({ length: 33 }, (_, index) => [`feature${index}`, true])),
    }), /最多只能有 32 個開關/);
});

test('production Worker config fails closed without rate limiting; local example explicitly opts out', () => {
    const wrangler = fs.readFileSync(path.join(root, 'workers/rune-divination/wrangler.toml'), 'utf8');
    const localVars = fs.readFileSync(path.join(root, 'workers/rune-divination/.dev.vars.example'), 'utf8');
    assert.match(wrangler, /^REQUIRE_RATE_LIMITER\s*=\s*"true"$/m);
    assert.match(wrangler, /^ALLOWED_ORIGINS\s*=\s*"https:\/\/rune2\.corewise\.me"$/m);
    assert.match(localVars, /^REQUIRE_RATE_LIMITER=false$/m);
    assert.match(localVars, /^ALLOWED_ORIGINS=http:\/\/localhost:8000,http:\/\/127\.0\.0\.1:8000$/m);
});
