const NVIDIA_CHAT_COMPLETIONS_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MAX_UPSTREAM_RESPONSE_BYTES = 256 * 1024;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

export class ProviderError extends Error {
    constructor(code, status, { retryable = false, retryAfterMs = 0, cause } = {}) {
        super(code, { cause });
        this.name = 'ProviderError';
        this.code = code;
        this.status = status;
        this.retryable = retryable;
        this.retryAfterMs = retryAfterMs;
    }
}

export async function requestNvidiaChat({
    apiKey,
    model,
    messages,
    maxTokens,
    temperature,
    timeoutMs,
    signal: parentSignal,
    fetchImpl = globalThis.fetch,
}) {
    if (!apiKey) throw new ProviderError('API_KEY_MISSING', 503);
    if (typeof fetchImpl !== 'function') throw new ProviderError('FETCH_UNAVAILABLE', 503);

    const controller = new AbortController();
    const abortFromParent = () => controller.abort(parentSignal?.reason);
    if (parentSignal?.aborted) abortFromParent();
    else parentSignal?.addEventListener('abort', abortFromParent, { once: true });
    const timeoutId = setTimeout(() => controller.abort(new Error('upstream_timeout')), timeoutMs);

    try {
        const response = await fetchImpl(NVIDIA_CHAT_COMPLETIONS_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                model,
                messages,
                max_tokens: maxTokens,
                temperature,
                stream: false,
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            const retryAfterHeader = response.headers?.get?.('retry-after');
            const retryAfterSeconds = Number(retryAfterHeader);
            const retryAfterDate = Date.parse(retryAfterHeader || '');
            const retryAfterMs = Number.isFinite(retryAfterSeconds) && retryAfterHeader?.trim() !== ''
                ? Math.max(0, Math.min(retryAfterSeconds * 1000, 5_000))
                : Number.isFinite(retryAfterDate)
                    ? Math.max(0, Math.min(retryAfterDate - Date.now(), 5_000))
                    : 0;
            throw new ProviderError('UPSTREAM_HTTP_ERROR', response.status, {
                retryable: RETRYABLE_STATUSES.has(response.status),
                retryAfterMs,
            });
        }

        const contentLength = Number(response.headers?.get?.('content-length'));
        if (Number.isFinite(contentLength) && contentLength > MAX_UPSTREAM_RESPONSE_BYTES) {
            throw new ProviderError('UPSTREAM_RESPONSE_TOO_LARGE', 502);
        }

        const raw = await response.text();
        if (new TextEncoder().encode(raw).byteLength > MAX_UPSTREAM_RESPONSE_BYTES) {
            throw new ProviderError('UPSTREAM_RESPONSE_TOO_LARGE', 502);
        }

        let data;
        try {
            data = JSON.parse(raw);
        } catch (cause) {
            throw new ProviderError('UPSTREAM_INVALID_JSON', 502, { cause });
        }

        const content = data?.choices?.[0]?.message?.content;
        const text = typeof content === 'string'
            ? content.trim()
            : Array.isArray(content)
                ? content.map(part => typeof part?.text === 'string' ? part.text : '').join('').trim()
                : '';
        if (!text) throw new ProviderError('UPSTREAM_EMPTY_RESPONSE', 502);

        return { text };
    } catch (error) {
        if (error instanceof ProviderError) throw error;
        if (controller.signal.aborted) {
            const clientAborted = parentSignal?.aborted === true;
            throw new ProviderError(clientAborted ? 'CLIENT_ABORTED' : 'UPSTREAM_TIMEOUT', clientAborted ? 499 : 504, {
                retryable: false,
                cause: error,
            });
        }
        // A dropped connection can happen after the provider processed and billed the request.
        // Do not automatically issue a second paid generation when delivery is ambiguous.
        throw new ProviderError('UPSTREAM_NETWORK_ERROR', 502, { retryable: false, cause: error });
    } finally {
        clearTimeout(timeoutId);
        parentSignal?.removeEventListener('abort', abortFromParent);
    }
}
