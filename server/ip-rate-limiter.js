'use strict';

/**
 * Creates a small in-memory IP rate-limit middleware for the example API.
 * For multi-instance production deployments, replace the Map with a shared
 * store (for example Redis) so limits are consistent across instances.
 */
function createIpRateLimiter({ limit, windowMs, now = Date.now, maxEntries = 10_000 } = {}) {
    if (!Number.isInteger(limit) || limit < 1) throw new TypeError('limit must be a positive integer');
    if (!Number.isFinite(windowMs) || windowMs < 1) throw new TypeError('windowMs must be positive');
    if (!Number.isInteger(maxEntries) || maxEntries < 1) throw new TypeError('maxEntries must be a positive integer');

    const buckets = new Map();

    return function ipRateLimiter(req, res, next) {
        const timestamp = now();
        let ip = req.ip || req.socket?.remoteAddress || 'unknown';
        let bucket = buckets.get(ip);

        if (!bucket || timestamp >= bucket.resetAt) {
            if (!bucket && buckets.size >= maxEntries) {
                for (const [key, value] of buckets) {
                    if (timestamp >= value.resetAt) buckets.delete(key);
                }
                // Bound memory use if a request flood supplies many unique IPs.
                if (buckets.size >= maxEntries) ip = '__overflow__';
            }
            bucket = buckets.get(ip);
            if (!bucket || timestamp >= bucket.resetAt) {
                bucket = { count: 0, resetAt: timestamp + windowMs };
                buckets.set(ip, bucket);
            }
        }

        bucket.count += 1;
        const remaining = Math.max(0, limit - bucket.count);
        const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - timestamp) / 1000));
        res.set('RateLimit-Limit', String(limit));
        res.set('RateLimit-Remaining', String(remaining));
        res.set('RateLimit-Reset', String(retryAfter));

        if (bucket.count > limit) {
            res.set('Retry-After', String(retryAfter));
            return res.status(429).json({
                success: false,
                error: '請求次數過多，請稍後再試。',
                retryAfterSeconds: retryAfter,
            });
        }

        return next();
    };
}

module.exports = { createIpRateLimiter };
