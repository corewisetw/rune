export const LLM_CONFIG_KEY = 'rune-divination-llm-config-v1';

const MODEL_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,119}$/;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 25_000;
const MIN_MAX_TOKENS = 64;
const MAX_MAX_TOKENS = 4_096;
const MAX_FEATURE_FLAGS = 32;
const FEATURE_KEY_PATTERN = /^[a-z][a-zA-Z0-9_-]{0,63}$/;

export function validateLlmConfig(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw new TypeError('設定必須是 JSON object');
    }
    if (input.version !== 1) throw new TypeError('version 必須為 1');
    if (typeof input.enabled !== 'boolean') throw new TypeError('enabled 必須是 boolean');

    if (!Array.isArray(input.models) || input.models.length < 1 || input.models.length > 20) {
        throw new TypeError('models 必須包含 1 到 20 個 model');
    }
    const seenModels = new Set();
    const models = input.models.map((model, index) => {
        if (!model || typeof model !== 'object' || Array.isArray(model)) {
            throw new TypeError(`models[${index}] 格式錯誤`);
        }
        const id = typeof model.id === 'string' ? model.id.trim() : '';
        const label = typeof model.label === 'string' ? model.label.trim() : '';
        if (!MODEL_ID_PATTERN.test(id)) throw new TypeError(`models[${index}].id 格式錯誤`);
        if (!label || label.length > 80) throw new TypeError(`models[${index}].label 必須是 1 到 80 字元`);
        if (seenModels.has(id)) throw new TypeError(`model 重複：${id}`);
        seenModels.add(id);
        return { id, label };
    });

    const activeModel = typeof input.activeModel === 'string' ? input.activeModel.trim() : '';
    if (!seenModels.has(activeModel)) throw new TypeError('activeModel 必須存在於 models allowlist');

    if (!Array.isArray(input.fallbackModels) || input.fallbackModels.length > 2) {
        throw new TypeError('fallbackModels 最多只能有 2 個 model');
    }
    const fallbackModels = input.fallbackModels.map((id, index) => {
        if (typeof id !== 'string' || !seenModels.has(id)) {
            throw new TypeError(`fallbackModels[${index}] 必須存在於 models allowlist`);
        }
        if (id === activeModel) throw new TypeError('fallbackModels 不可重複 activeModel');
        return id;
    });
    if (new Set(fallbackModels).size !== fallbackModels.length) {
        throw new TypeError('fallbackModels 不可重複');
    }

    const timeoutMs = input.timeoutMs;
    if (!Number.isInteger(timeoutMs) || timeoutMs < MIN_TIMEOUT_MS || timeoutMs > MAX_TIMEOUT_MS) {
        throw new TypeError(`timeoutMs 必須介於 ${MIN_TIMEOUT_MS} 到 ${MAX_TIMEOUT_MS}`);
    }
    const maxTokens = input.maxTokens;
    if (!Number.isInteger(maxTokens) || maxTokens < MIN_MAX_TOKENS || maxTokens > MAX_MAX_TOKENS) {
        throw new TypeError(`maxTokens 必須介於 ${MIN_MAX_TOKENS} 到 ${MAX_MAX_TOKENS}`);
    }
    const temperature = input.temperature;
    if (typeof temperature !== 'number' || !Number.isFinite(temperature) || temperature < 0 || temperature > 2) {
        throw new TypeError('temperature 必須介於 0 到 2');
    }
    if (!input.features || typeof input.features !== 'object' || Array.isArray(input.features)) {
        throw new TypeError('features 必須是 object');
    }
    const featureEntries = Object.entries(input.features);
    if (featureEntries.length > MAX_FEATURE_FLAGS) {
        throw new TypeError(`features 最多只能有 ${MAX_FEATURE_FLAGS} 個開關`);
    }
    const features = {};
    for (const [key, enabled] of featureEntries) {
        if (!FEATURE_KEY_PATTERN.test(key)) throw new TypeError(`features.${key} 名稱格式錯誤`);
        if (typeof enabled !== 'boolean') throw new TypeError(`features.${key} 必須是 boolean`);
        features[key] = enabled;
    }

    // Return only recognized config fields; each shell may define its own validated feature flags.
    return {
        version: 1,
        enabled: input.enabled,
        activeModel,
        fallbackModels,
        models,
        timeoutMs,
        maxTokens,
        temperature,
        features,
    };
}
