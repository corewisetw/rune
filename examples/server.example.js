/**
 * 後端 API 伺服器範例
 * 用於安全地調用 AI API（避免在前端暴露 API 密鑰）
 * 
 * 使用方式：
 * 1. 在專案根目錄建立 .env 並設定 OPENAI_API_KEY
 * 2. 安裝依賴：npm install express cors dotenv openai
 * 3. 從專案根目錄運行：node examples/server.example.js
 * 4. 若部署在反向代理後，設定 TRUST_PROXY_HOPS 為可信代理層數；不要盲信 X-Forwarded-For。
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createIpRateLimiter } = require('../server/ip-rate-limiter');
const appConfig = require('../js/config/app-config');

const app = express();
const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (Number.isInteger(trustedProxyHops) && trustedProxyHops > 0) {
    // Set only to the known number of trusted reverse proxies in production.
    app.set('trust proxy', trustedProxyHops);
}
const apiRateLimit = createIpRateLimiter(appConfig.apiRateLimit);

// 中間件
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8000'
}));
// 在解析 JSON 前限流，避免超額請求先消耗 body parser 資源。
app.use('/api/interpret', apiRateLimit);
app.use(express.json());

// API 路由：每個 IP 每 15 分鐘最多 20 次；多實例部署請改用共享 store。
app.post('/api/interpret', async (req, res) => {
    try {
        const { prompt, language, outputLanguage: requestedOutputLanguage } = req.body;
        
        if (!prompt) {
            return res.status(400).json({ error: '缺少 prompt 參數' });
        }
        
        // OpenAI API 調用
        const interpretation = await callOpenAI(prompt, language, requestedOutputLanguage);
        
        res.json({
            success: true,
            interpretation: interpretation
        });
        
    } catch (error) {
        console.error('AI 解讀錯誤:', error);
        res.status(500).json({
            success: false,
            error: 'AI 解讀失敗，請稍後再試'
        });
    }
});

/**
 * 調用 OpenAI API
 */
async function callOpenAI(prompt, language = 'zh-TW', requestedOutputLanguage) {
    const outputLanguage = typeof requestedOutputLanguage === 'string' && requestedOutputLanguage.trim()
        ? requestedOutputLanguage.trim()
        : getOutputLanguageName(language);

    // 方法 1: 使用 OpenAI SDK (推薦)
    if (process.env.OPENAI_API_KEY) {
        const OpenAI = require('openai');
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
        
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: `你是一位專業且溫暖的盧恩符石占卜師。你的解讀應該充滿智慧、洞察力，並給予鼓勵和指引。請只使用 ${outputLanguage} 回答，不要混用其他語言。`
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.8,
            max_tokens: 800,
            top_p: 1,
            frequency_penalty: 0.3,
            presence_penalty: 0.3
        });
        
        return completion.choices[0].message.content;
    }
    
    // 方法 2: 使用其他 AI 服務（例如 Claude）
    // const Anthropic = require('@anthropic-ai/sdk');
    // const anthropic = new Anthropic({
    //     apiKey: process.env.ANTHROPIC_API_KEY,
    // });
    // 
    // const message = await anthropic.messages.create({
    //     model: 'claude-3-5-sonnet-20241022',
    //     max_tokens: 800,
    //     messages: [{ role: 'user', content: prompt }]
    // });
    // 
    // return message.content[0].text;
    
    // 備用方案：返回模擬數據
    return generateMockInterpretation(outputLanguage);
}

function getOutputLanguageName(language) {
    const value = String(language || '').toLowerCase();
    if (value === 'ja' || value === 'jp' || value.startsWith('ja-') || value.startsWith('jp-')) return 'Japanese (日本語)';
    if (value === 'en' || value.startsWith('en-')) return 'English';
    return 'Traditional Chinese (繁體中文)';
}

/**
 * 生成模擬解讀（當沒有 API 密鑰時的備用方案）
 */
function generateMockInterpretation(outputLanguage) {
    if (outputLanguage === 'Japanese (日本語)') {
        return `
            <h4>🔮 総合的な指針</h4>
            <p>これはAIリーディングのサンプルです。本物のAIリーディングを利用するには、.env ファイルに OPENAI_API_KEY を設定してください。</p>
            <h4>💡 アドバイスと行動</h4>
            <p>現在はサンプル表示です。ルーンの基本的な意味もあわせてご覧ください。</p>
        `;
    }
    if (outputLanguage === 'English') {
        return `
            <h4>🔮 Overall Guidance</h4>
            <p>This is a sample AI reading. Add OPENAI_API_KEY to your .env file to enable live AI readings.</p>
            <h4>💡 Advice & Action</h4>
            <p>This is sample content. Please also review the rune meanings above.</p>
        `;
    }
    return `
        <h4>🔮 整體解讀</h4>
        <p>這是一個模擬的 AI 解讀。要獲得真實的 AI 解讀，請在 .env 檔案中設定你的 OPENAI_API_KEY。</p>
        <h4>💡 建議與行動</h4>
        <p>當前使用的是備用解讀系統。符石已經為你提供了基本的指引，請參考上方符石的含義。</p>
        <p>要啟用真實的 AI 解讀，請按照 README.md 中的說明配置 API 密鑰。</p>
    `;
}

// 健康檢查端點
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        hasApiKey: !!process.env.OPENAI_API_KEY
    });
});

// 啟動伺服器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 盧恩符石占卜 API 伺服器運行於 http://localhost:${PORT}`);
    console.log(`✅ CORS 允許來源: ${process.env.FRONTEND_URL || 'http://localhost:8000'}`);
    console.log(`${process.env.OPENAI_API_KEY ? '✅' : '❌'} OpenAI API 密鑰已${process.env.OPENAI_API_KEY ? '' : '未'}配置`);
});

module.exports = app;
