'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const config = require('../js/config/app-config.js');
const records = new Map();
globalThis.RUNE_CONFIG = config;
globalThis.window = globalThis;
globalThis.localStorage = {
    getItem(key) { return records.has(key) ? records.get(key) : null; },
    setItem(key, value) { records.set(key, String(value)); },
};
const RateLimiter = require('../js/services/RateLimiter.js');

test('allows exactly the configured three readings and locks attempt four onward', () => {
    const limiter = new RateLimiter();
    const startReading = () => {
        if (limiter.isExceeded()) return false;
        limiter.consume();
        return true;
    };

    assert.equal(limiter.dailyLimit, config.usageLimits.dailyFreeInterpretations);
    assert.equal(startReading(), true);
    assert.equal(startReading(), true);
    assert.equal(startReading(), true);
    assert.equal(limiter.getUsed(), 3);
    assert.equal(startReading(), false);
    assert.equal(startReading(), false);
    assert.equal(limiter.getUsed(), 3);
});
