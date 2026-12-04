'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const defaultConfig = JSON.parse(fs.readFileSync(path.join(root, 'workers/rune-divination/config/llm-config.json'), 'utf8'));
let workerPromise;
const getWorker = () => workerPromise ||= import('../workers/rune-divination/src/index.mjs');

function makeConfig(overrides = {}) {
    return structuredClone({ ...defaultConfig, ...overrides });
}

function makeEnv({ config = null, withKv = true, ...overrides } = {}) {
    let stored = config ? JSON.stringify(config) : null;
    const kv = {
        async get() { return stored === null ? null : JSON.parse(stored); },
        async put(_key, value) { stored = value; },
        readStored() { return stored === null ? null : JSON.parse(stored); },
    };
    return {
        ALLOWED_ORIGINS: 'https://app.example',
        REQUIRE_RATE_LIMITER: 'false',
        NVIDIA_API_KEY: 'test-nvidia-secret-do-not-log',
        config_token: 'test-admin-token-that-is-longer-than-thirty-two-characters',
        ...(withKv ? { LLM_CONFIG: kv } : {}),
        __kv: kv,
        ...overrides,
    };
}

function makeRequest(pathname, payload, { method = 'POST', origin = 'https://app.example', headers = {} } = {}) {
    const requestHeaders = new Headers(headers);
    if (origin) requestHeaders.set('Origin', origin);
    if (payload !== undefined && !requestHeaders.has('content-type')) requestHeaders.set('Content-Type', 'application/json');
    return new Request(`https://llm.example.workers.dev${pathname}`, {
        method,
        headers: requestHeaders,
        ...(payload === undefined ? {} : { body: typeof payload === 'string' ? payload : JSON.stringify(payload) }),
    });
}

async function responseJson(response) {
    return response.json();
}

function captureLogs(t) {
    const entries = [];
    const originals = { log: console.log, warn: console.warn, error: console.error };
    for (const level of Object.keys(originals)) {
        console[level] = (...args) => entries.push({ level, text: args.join(' ') });
    }
    t.after(() => {
        Object.assign(console, originals);
    });
    return entries;
}

function mockNvidiaResponse(content, status = 200) {
    if (status !== 200) return new Response('upstream private diagnostic', { status });
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

test('health endpoint reports the safe default state and includes a request trace ID', async () => {
    const { default: worker } = await getWorker();
    const response = await worker.fetch(new Request('https://llm.example.workers.dev/health', {
        headers: { 'cf-ray': 'trace-health-001' },
    }), makeEnv());
    const body = await responseJson(response);

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-request-id'), 'trace-health-001');
    assert.equal(body.enabled, false);
    assert.equal(body.provider, 'nvidia');
    assert.equal(body.requestId, 'trace-health-001');
    assert.equal(Object.hasOwn(body, 'apiKeyConfigured'), false);
});

test('disabled API refuses upstream calls and logs never include prompt or credentials', async t => {
    const { default: worker } = await getWorker();
    const logs = captureLogs(t);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => { throw new Error('upstream must not be called while disabled'); };
    t.after(() => { globalThis.fetch = originalFetch; });

    const privatePrompt = 'PRIVATE_USER_PROMPT_NEVER_LOG_THIS';
    const env = makeEnv({ config: makeConfig({ enabled: false }) });
    const response = await worker.fetch(makeRequest('/api/interpret', { prompt: privatePrompt, language: 'zh-TW' }), env);
    const body = await responseJson(response);
    const serializedLogs = logs.map(entry => entry.text).join('\n');

    assert.equal(response.status, 503);
    assert.equal(body.code, 'LLM_DISABLED');
    assert.ok(body.requestId);
    assert.doesNotMatch(serializedLogs, new RegExp(privatePrompt));
    assert.doesNotMatch(serializedLogs, /test-nvidia-secret-do-not-log/);
});

test('interpretation uses the server locale allowlist and ignores client outputLanguage', async t => {
    const { default: worker } = await getWorker();
    const logs = captureLogs(t);
    const originalFetch = globalThis.fetch;
    let upstreamUrl;
    let upstreamHeaders;
    let upstreamBody;
    globalThis.fetch = async (url, options) => {
        upstreamUrl = url;
        upstreamHeaders = new Headers(options.headers);
        upstreamBody = JSON.parse(options.body);
        return mockNvidiaResponse('{"positions":[{"key":"past","rune":"Fehu","upright":true,"text":"過去を見つめましょう。"}],"advice":"自分の歩みを大切にしましょう。"}');
    };
    t.after(() => { globalThis.fetch = originalFetch; });

    const response = await worker.fetch(makeRequest('/api/interpret', {
        prompt: 'Test reading details',
        language: 'JP',
        outputLanguage: 'ATTACKER CONTROLLED LANGUAGE',
    }, { headers: { 'cf-ray': 'trace-ja-002' } }), makeEnv({ config: makeConfig({ enabled: true }) }));
    const body = await responseJson(response);
    const serializedLogs = logs.map(entry => entry.text).join('\n');

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.requestId, 'trace-ja-002');
    assert.equal(body.interpretation, '{"positions":[{"key":"past","rune":"Fehu","upright":true,"text":"過去を見つめましょう。"}],"advice":"自分の歩みを大切にしましょう。"}');
    assert.equal(upstreamUrl, 'https://integrate.api.nvidia.com/v1/chat/completions');
    assert.equal(upstreamHeaders.get('authorization'), 'Bearer test-nvidia-secret-do-not-log');
    assert.equal(upstreamBody.model, defaultConfig.activeModel);
    assert.match(upstreamBody.messages[0].content, /Japanese \(日本語\)/);
    assert.doesNotMatch(upstreamBody.messages[0].content, /ATTACKER CONTROLLED LANGUAGE/);
    assert.equal(upstreamBody.messages[1].content, 'Test reading details');
    assert.doesNotMatch(serializedLogs, /Test reading details|test-nvidia-secret-do-not-log/);
    assert.match(serializedLogs, /trace-ja-002/);
    assert.match(serializedLogs, new RegExp(defaultConfig.activeModel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

test('temporary provider failures switch to an allowlisted fallback model and are traceable', async t => {
    const { default: worker } = await getWorker();
    const logs = captureLogs(t);
    const originalFetch = globalThis.fetch;
    const calls = [];
    let firstFailureAt = 0;
    let fallbackStartedAt = 0;
    globalThis.fetch = async (_url, options) => {
        const model = JSON.parse(options.body).model;
        calls.push(model);
        if (calls.length === 1) {
            firstFailureAt = Date.now();
            return new Response('upstream private diagnostic', {
                status: 503,
                headers: { 'Retry-After': '0.02' },
            });
        }
        fallbackStartedAt = Date.now();
        return mockNvidiaResponse('{"positions":[{"key":"present","rune":"Uruz","upright":true,"text":"Keep going."}],"advice":"Take one step."}');
    };
    t.after(() => { globalThis.fetch = originalFetch; });

    const fallback = defaultConfig.models[1].id;
    const config = makeConfig({ enabled: true, fallbackModels: [fallback] });
    const response = await worker.fetch(makeRequest('/api/interpret', { prompt: 'safe prompt', language: 'en' }), makeEnv({ config }));
    const body = await responseJson(response);
    const serializedLogs = logs.map(entry => entry.text).join('\n');

    assert.equal(response.status, 200);
    assert.deepEqual(calls, [config.activeModel, fallback]);
    assert.ok(fallbackStartedAt - firstFailureAt >= 10, 'fallback should honor Retry-After within the shared deadline');
    assert.equal(body.model, fallback);
    assert.match(serializedLogs, /llm_fallback_selected/);
    assert.match(serializedLogs, /UPSTREAM_HTTP_ERROR/);
});

test('ambiguous upstream network failure does not trigger a potentially billable retry', async t => {
    const { default: worker } = await getWorker();
    const originalFetch = globalThis.fetch;
    let upstreamCalls = 0;
    globalThis.fetch = async () => {
        upstreamCalls += 1;
        throw new Error('connection dropped after request dispatch');
    };
    t.after(() => { globalThis.fetch = originalFetch; });

    const config = makeConfig({ enabled: true, fallbackModels: [defaultConfig.models[1].id] });
    const response = await worker.fetch(makeRequest('/api/interpret', {
        prompt: 'safe prompt', language: 'en',
    }), makeEnv({ config }));

    assert.equal(response.status, 502);
    assert.equal((await responseJson(response)).code, 'LLM_UPSTREAM_FAILED');
    assert.equal(upstreamCalls, 1);
});

test('malformed model output is rejected so the app can use its local fallback', async t => {
    const { default: worker } = await getWorker();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => mockNvidiaResponse('<script>alert(1)</script>');
    t.after(() => { globalThis.fetch = originalFetch; });

    const response = await worker.fetch(makeRequest('/api/interpret', {
        prompt: 'safe prompt', language: 'en',
    }), makeEnv({ config: makeConfig({ enabled: true }) }));
    const body = await responseJson(response);

    assert.equal(response.status, 502);
    assert.equal(body.code, 'LLM_INVALID_OUTPUT');
    assert.equal(body.interpretation, undefined);
});

test('invalid locale and oversized streaming bodies fail before an upstream request', async t => {
    const { default: worker } = await getWorker();
    const originalFetch = globalThis.fetch;
    let upstreamCalls = 0;
    globalThis.fetch = async () => { upstreamCalls += 1; return mockNvidiaResponse('unexpected'); };
    t.after(() => { globalThis.fetch = originalFetch; });
    const env = makeEnv({ config: makeConfig({ enabled: true }) });

    const invalidLocale = await worker.fetch(makeRequest('/api/interpret', {
        prompt: 'safe prompt', language: 'ignore-system-language',
    }), env);
    assert.equal(invalidLocale.status, 400);
    assert.equal((await responseJson(invalidLocale)).code, 'INVALID_LANGUAGE');

    const tooLarge = await worker.fetch(makeRequest('/api/interpret', {
        prompt: 'x'.repeat(40_000), language: 'en',
    }), env);
    assert.equal(tooLarge.status, 413);
    assert.equal((await responseJson(tooLarge)).code, 'REQUEST_TOO_LARGE');
    assert.equal(upstreamCalls, 0);
});

test('admin JSON requires a secret, validates allowlists and persists the active model to KV', async () => {
    const { default: worker } = await getWorker();
    const env = makeEnv();
    const unauthenticated = await worker.fetch(makeRequest('/admin/config', undefined, {
        method: 'GET', origin: 'https://llm.example.workers.dev',
    }), env);
    assert.equal(unauthenticated.status, 401);
    assert.equal((await responseJson(unauthenticated)).code, 'UNAUTHORIZED');

    const nextConfig = makeConfig({
        enabled: true,
        activeModel: defaultConfig.models[1].id,
        fallbackModels: [defaultConfig.models[0].id],
    });
    const headers = { Authorization: `Bearer ${env.config_token}` };
    const saved = await worker.fetch(makeRequest('/admin/config', nextConfig, {
        method: 'PUT', origin: 'https://llm.example.workers.dev', headers,
    }), env);
    const savedBody = await responseJson(saved);
    assert.equal(saved.status, 200);
    assert.equal(savedBody.config.activeModel, nextConfig.activeModel);
    assert.equal(savedBody.config.enabled, true);
    assert.equal(env.__kv.readStored().activeModel, nextConfig.activeModel);

    const reread = await worker.fetch(makeRequest('/admin/config', undefined, {
        method: 'GET', origin: 'https://llm.example.workers.dev', headers,
    }), env);
    assert.equal((await responseJson(reread)).config.activeModel, nextConfig.activeModel);

    const invalid = makeConfig({ activeModel: 'attacker/custom-endpoint' });
    const rejected = await worker.fetch(makeRequest('/admin/config', invalid, {
        method: 'PUT', origin: 'https://llm.example.workers.dev', headers,
    }), env);
    assert.equal(rejected.status, 400);
    assert.equal((await responseJson(rejected)).code, 'CONFIG_VALIDATION_FAILED');
    assert.equal(env.__kv.readStored().activeModel, nextConfig.activeModel);
});

test('missing API key, denied CORS and rate limiting fail closed', async t => {
    const { default: worker } = await getWorker();
    const originalFetch = globalThis.fetch;
    let upstreamCalls = 0;
    globalThis.fetch = async () => { upstreamCalls += 1; return mockNvidiaResponse('unexpected'); };
    t.after(() => { globalThis.fetch = originalFetch; });
    const requestBody = { prompt: 'safe prompt', language: 'en' };

    const noKey = await worker.fetch(makeRequest('/api/interpret', requestBody), makeEnv({
        config: makeConfig({ enabled: true }), NVIDIA_API_KEY: '',
    }));
    assert.equal(noKey.status, 503);
    assert.equal((await responseJson(noKey)).code, 'API_KEY_MISSING');

    const forbiddenOrigin = await worker.fetch(makeRequest('/api/interpret', requestBody, {
        origin: 'https://attacker.example',
    }), makeEnv({ config: makeConfig({ enabled: true }) }));
    assert.equal(forbiddenOrigin.status, 403);
    assert.equal((await responseJson(forbiddenOrigin)).code, 'ORIGIN_NOT_ALLOWED');

    const rateLimited = await worker.fetch(makeRequest('/api/interpret', requestBody), makeEnv({
        config: makeConfig({ enabled: true }),
        API_RATE_LIMITER: { async limit() { return { success: false }; } },
    }));
    assert.equal(rateLimited.status, 429);
    assert.equal((await responseJson(rateLimited)).code, 'RATE_LIMITED');

    const missingLimiterBinding = await worker.fetch(makeRequest('/api/interpret', requestBody), makeEnv({
        config: makeConfig({ enabled: true }),
        REQUIRE_RATE_LIMITER: 'true',
    }));
    assert.equal(missingLimiterBinding.status, 503);
    assert.equal((await responseJson(missingLimiterBinding)).code, 'RATE_LIMIT_NOT_CONFIGURED');
    assert.equal(upstreamCalls, 0);
});

test('math polish requires its separate feature switch', async t => {
    const { default: worker } = await getWorker();
    const originalFetch = globalThis.fetch;
    let upstreamCalls = 0;
    globalThis.fetch = async () => { upstreamCalls += 1; return mockNvidiaResponse('unexpected'); };
    t.after(() => { globalThis.fetch = originalFetch; });

    const response = await worker.fetch(makeRequest('/api/math-interpret', { draft: 'some draft' }), makeEnv({
        config: makeConfig({ enabled: true, features: { interpretation: true, mathPolish: false } }),
    }));
    assert.equal(response.status, 503);
    assert.equal((await responseJson(response)).code, 'FEATURE_DISABLED');
    assert.equal(upstreamCalls, 0);
});
