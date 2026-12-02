/* Shared browser/server configuration. Use features.aiInterpretationEnabled as the global AI switch. */
(function installRuneConfig(global) {
    const config = Object.freeze({
        features: Object.freeze({
            // Global AI switch: false disables all AI calls; true enables AI unless the user turns it off in the UI.
            aiInterpretationEnabled: false,
        }),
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
