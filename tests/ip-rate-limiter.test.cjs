'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createIpRateLimiter } = require('../server/ip-rate-limiter');

function callLimiter(middleware, ip) {
    const headers = {};
    let statusCode = 200;
    let body;
    let nextCalled = false;
    const res = {
        set(name, value) { headers[name] = value; return this; },
        status(code) { statusCode = code; return this; },
        json(value) { body = value; return this; },
    };
    middleware({ ip }, res, () => { nextCalled = true; });
    return { headers, statusCode, body, nextCalled };
}

test('rejects requests after the configured per-IP limit and provides retry headers', () => {
    const limiter = createIpRateLimiter({ limit: 2, windowMs: 60_000, now: () => 1_000 });

    assert.equal(callLimiter(limiter, '192.0.2.1').nextCalled, true);
    assert.equal(callLimiter(limiter, '192.0.2.1').nextCalled, true);

    const blocked = callLimiter(limiter, '192.0.2.1');
    assert.equal(blocked.statusCode, 429);
    assert.equal(blocked.nextCalled, false);
    assert.equal(blocked.headers['RateLimit-Limit'], '2');
    assert.equal(blocked.headers['RateLimit-Remaining'], '0');
    assert.equal(blocked.headers['Retry-After'], '60');
    assert.equal(blocked.body.success, false);
});

test('isolates IP buckets and resets them after the time window', () => {
    let timestamp = 5_000;
    const limiter = createIpRateLimiter({ limit: 1, windowMs: 10_000, now: () => timestamp });

    assert.equal(callLimiter(limiter, '192.0.2.10').statusCode, 200);
    assert.equal(callLimiter(limiter, '192.0.2.11').statusCode, 200);
    assert.equal(callLimiter(limiter, '192.0.2.10').statusCode, 429);

    timestamp = 15_000;
    assert.equal(callLimiter(limiter, '192.0.2.10').statusCode, 200);
});
