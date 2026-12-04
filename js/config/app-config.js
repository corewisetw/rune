/* Shared browser configuration. The Worker remains the authority for provider/model availability. */
(function installRuneConfig(global) {
    // Set this public URL once after deploying the Cloudflare Worker. Never put provider secrets here.
    const llmWorkerUrl = 'https://rune-ai.corewise-me.workers.dev';
    const config = Object.freeze({
        features: Object.freeze({
            // The UI is available only after a Worker URL is configured; the Worker JSON can still disable upstream calls.
            aiInterpretationEnabled: Boolean(llmWorkerUrl),
        }),
        llm: Object.freeze({
            workerUrl: llmWorkerUrl,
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
