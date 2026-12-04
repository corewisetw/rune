'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

let providerPromise;
const getProvider = () => providerPromise ||= import('../workers/shared/nvidia-provider.mjs');
const baseRequest = {
    apiKey: 'test-key',
    model: 'meta/llama-3.1-8b-instruct',
    messages: [{ role: 'user', content: 'test' }],
    maxTokens: 128,
    temperature: 0.5,
    timeoutMs: 100,
};

test('NVIDIA adapter parses OpenAI-compatible text and content blocks', async () => {
    const { requestNvidiaChat } = await getProvider();
    const stringResult = await requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async (url, options) => {
            assert.equal(url, 'https://integrate.api.nvidia.com/v1/chat/completions');
            assert.equal(options.method, 'POST');
            assert.equal(options.headers.Authorization, 'Bearer test-key');
            return new Response(JSON.stringify({ choices: [{ message: { content: '  hello  ' } }] }), { status: 200 });
        },
    });
    assert.equal(stringResult.text, 'hello');

    const blockResult = await requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => new Response(JSON.stringify({
            choices: [{ message: { content: [{ type: 'text', text: 'one' }, { type: 'text', text: ' two' }] } }],
        }), { status: 200 }),
    });
    assert.equal(blockResult.text, 'one two');
});

test('NVIDIA adapter classifies rate limits for safe model failover', async () => {
    const { requestNvidiaChat, ProviderError } = await getProvider();
    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => new Response('private provider body', {
            status: 429,
            headers: { 'Retry-After': '3' },
        }),
    }), error => {
        assert.ok(error instanceof ProviderError);
        assert.equal(error.code, 'UPSTREAM_HTTP_ERROR');
        assert.equal(error.status, 429);
        assert.equal(error.retryable, true);
        assert.equal(error.retryAfterMs, 3000);
        assert.doesNotMatch(error.message, /private provider body/);
        return true;
    });
});

test('NVIDIA adapter parses HTTP-date Retry-After and marks ambiguous network errors non-retryable', async () => {
    const { requestNvidiaChat, ProviderError } = await getProvider();
    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => new Response('temporary failure', {
            status: 503,
            headers: { 'Retry-After': new Date(Date.now() + 2_000).toUTCString() },
        }),
    }), error => {
        assert.ok(error instanceof ProviderError);
        assert.equal(error.retryable, true);
        assert.ok(error.retryAfterMs > 0 && error.retryAfterMs <= 2_000);
        return true;
    });

    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => { throw new Error('connection lost'); },
    }), error => {
        assert.ok(error instanceof ProviderError);
        assert.equal(error.code, 'UPSTREAM_NETWORK_ERROR');
        assert.equal(error.retryable, false);
        return true;
    });
});

test('NVIDIA adapter aborts at the configured timeout and never retries a timed-out request', async () => {
    const { requestNvidiaChat, ProviderError } = await getProvider();
    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        timeoutMs: 10,
        fetchImpl: async (_url, options) => new Promise((_resolve, reject) => {
            options.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
        }),
    }), error => {
        assert.ok(error instanceof ProviderError);
        assert.equal(error.code, 'UPSTREAM_TIMEOUT');
        assert.equal(error.retryable, false);
        return true;
    });
});

test('NVIDIA adapter rejects empty and malformed provider output', async () => {
    const { requestNvidiaChat } = await getProvider();
    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => new Response('not-json', { status: 200 }),
    }), error => error.code === 'UPSTREAM_INVALID_JSON');
    await assert.rejects(requestNvidiaChat({
        ...baseRequest,
        fetchImpl: async () => new Response(JSON.stringify({ choices: [] }), { status: 200 }),
    }), error => error.code === 'UPSTREAM_EMPTY_RESPONSE');
});
