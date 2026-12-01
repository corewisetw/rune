/* Shared browser/server configuration. Change dailyFreeInterpretations here. */
(function installRuneConfig(global) {
    const config = Object.freeze({
        usageLimits: Object.freeze({
            // Allows the first 3 readings; attempt 4 and later is locked until reset.
            dailyFreeInterpretations: 3,
            storageKey: 'rune_quota',
        }),
        apiRateLimit: Object.freeze({
            // Independent burst protection for the API, not the free daily quota.
            limit: 20,
            windowMs: 15 * 60 * 1000,
            maxEntries: 10_000,
        }),
    });

    global.RUNE_CONFIG = config;
    if (typeof module !== 'undefined' && module.exports) module.exports = config;
})(globalThis);
