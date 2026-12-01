# AI 整合指南 🤖

本指南將幫助你將真實的 AI API 整合到盧恩符石占卜網站中。

## 📋 目錄

1. [為什麼需要後端？](#為什麼需要後端)
2. [快速開始](#快速開始)
3. [使用 OpenAI](#使用-openai)
4. [使用 Claude](#使用-claude)
5. [使用本地 AI](#使用本地-ai)
6. [前端整合](#前端整合)
7. [部署](#部署)

## 為什麼需要後端？

⚠️ **安全性問題**：直接在前端調用 AI API 會暴露你的 API 密鑰，可能導致：
- API 密鑰被盜用
- 產生意外的 API 費用
- 帳戶被濫用

✅ **解決方案**：建立後端 API 代理服務器，安全地處理 AI 請求。

## 快速開始

### 1. 設置後端服務器

```bash
# 1. 複製範例服務器文件
cp examples/server.example.js server.js

# 2. 安裝依賴
npm install express cors dotenv openai

# 3. 創建環境變數文件
cp .env.example .env

# 4. 編輯 .env 文件，添加你的 API 密鑰
# OPENAI_API_KEY=sk-your-api-key-here
```

### 2. 啟動服務器

```bash
node server.js
```

服務器將在 `http://localhost:3000` 運行。

### 3. 修改前端配置

在 `js/services/AIInterpreter.js` 中，找到 `getAIInterpretation` 方法並替換為：

```javascript
async getAIInterpretation() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const contentDiv = document.getElementById('interpretationContent');
    
    loadingIndicator.classList.remove('hidden');
    contentDiv.innerHTML = '';
    
    try {
        const prompt = this.buildInterpretationPrompt();
        
        // 調用後端 API
        const response = await fetch('http://localhost:3000/api/interpret', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prompt })
        });
        
        if (!response.ok) {
            throw new Error('API 請求失敗');
        }
        
        const data = await response.json();
        
        if (data.success) {
            await this.typeWriter(contentDiv, data.interpretation);
            this.saveDivinationToCache(data.interpretation);
        } else {
            throw new Error(data.error || '解讀失敗');
        }
        
    } catch (error) {
        console.error('AI 解讀失敗:', error);
        // 使用備用解讀
        await this.simulateAIResponse(this.buildInterpretationPrompt());
    } finally {
        loadingIndicator.classList.add('hidden');
    }
}
```

## 使用 OpenAI

### 獲取 API 密鑰

1. 訪問 [OpenAI Platform](https://platform.openai.com/)
2. 註冊/登入帳戶
3. 前往 API Keys 頁面
4. 創建新的 API 密鑰
5. 複製密鑰並保存到 `.env` 文件

### 配置

在 `.env` 文件中：

```env
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
PORT=3000
FRONTEND_URL=http://localhost:8000
```

### 可用模型

- `gpt-4-turbo-preview` - 最新 GPT-4（推薦）
- `gpt-4` - GPT-4 標準版
- `gpt-3.5-turbo` - 更快、更便宜的選項

### 費用估算

- GPT-4 Turbo: ~$0.01 per 1K tokens (輸入) / $0.03 per 1K tokens (輸出)
- GPT-3.5 Turbo: ~$0.0005 per 1K tokens (輸入) / $0.0015 per 1K tokens (輸出)

平均每次占卜約消耗 500-1000 tokens，費用約 $0.01-0.03。

## 使用 Claude

### 安裝 Anthropic SDK

```bash
npm install @anthropic-ai/sdk
```

### 修改 server.js

```javascript
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

async function callClaude(prompt) {
    const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 800,
        messages: [{
            role: 'user',
            content: prompt
        }],
        system: '你是一位專業且溫暖的盧恩符石占卜師。'
    });
    
    return message.content[0].text;
}
```

### 配置

在 `.env` 文件中：

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx
```

## 使用本地 AI

### 使用 Ollama

1. **安裝 Ollama**
   - 訪問 [ollama.ai](https://ollama.ai)
   - 下載並安裝

2. **下載模型**
   ```bash
   ollama pull llama2
   # 或其他模型如 mistral, codellama 等
   ```

3. **啟動 Ollama 服務**
   ```bash
   ollama serve
   ```

4. **修改 server.js**

```javascript
async function callOllama(prompt) {
    const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'llama2',
            prompt: `你是一位專業的盧恩符石占卜師。\n\n${prompt}`,
            stream: false
        })
    });
    
    const data = await response.json();
    return data.response;
}
```

### 優點
- ✅ 完全免費
- ✅ 數據隱私（本地運行）
- ✅ 無需網絡連接
- ✅ 無使用限制

### 缺點
- ❌ 需要較高的硬體配置
- ❌ 回應可能較慢
- ❌ 質量可能不如商業 API

## 前端整合

### 完整的前端修改

在 `js/app-main.js` 中配置 API URL：

```javascript
class RuneDivinationApp {
    constructor() {
        // API 配置
        this.API_URL = 'http://localhost:3000'; // 開發環境
        // this.API_URL = 'https://your-api.com'; // 生產環境
        
        // ... 其他代碼
    }
    
    async getAIInterpretation() {
        const loadingIndicator = document.getElementById('loadingIndicator');
        const contentDiv = document.getElementById('interpretationContent');
        
        loadingIndicator.classList.remove('hidden');
        contentDiv.innerHTML = '';
        
        try {
            const prompt = this.buildInterpretationPrompt();
            
            const response = await fetch(`${this.API_URL}/api/interpret`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt }),
                timeout: 30000 // 30秒超時
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                await this.typeWriter(contentDiv, data.interpretation);
                this.saveDivinationToCache(data.interpretation);
            } else {
                throw new Error(data.error || '解讀失敗');
            }
            
        } catch (error) {
            console.error('AI 解讀失敗:', error);
            
            // 顯示錯誤提示
            contentDiv.innerHTML = `
                <div class="error-message">
                    <p>⚠️ AI 解讀暫時無法使用</p>
                    <p>請參考上方符石的基本含義，或稍後再試。</p>
                </div>
            `;
            
            // 備用：使用本地解讀
            setTimeout(() => {
                this.simulateAIResponse(this.buildInterpretationPrompt());
            }, 2000);
        } finally {
            loadingIndicator.classList.add('hidden');
        }
    }
}
```

## 部署

### 部署後端到 Vercel

1. **安裝 Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **創建 `vercel.json`**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ],
     "env": {
       "OPENAI_API_KEY": "@openai-api-key"
     }
   }
   ```

3. **設置環境變數**
   ```bash
   vercel secrets add openai-api-key "your-actual-key"
   ```

4. **部署**
   ```bash
   vercel --prod
   ```

### 部署到 Railway

1. 訪問 [Railway.app](https://railway.app)
2. 連接 GitHub 倉庫
3. 添加環境變數：
   - `OPENAI_API_KEY`
   - `PORT=3000`
4. 自動部署！

### 部署到 Heroku

```bash
# 1. 創建 Heroku 應用
heroku create your-rune-api

# 2. 設置環境變數
heroku config:set OPENAI_API_KEY=your-key

# 3. 部署
git push heroku main
```

### 更新前端 API URL

部署後，更新 `js/app-main.js` 中的 `apiUrl`：

```javascript
this.API_URL = 'https://your-api.vercel.app';
// 或
this.API_URL = 'https://your-app.railway.app';
```

## 測試

### 測試後端 API

```bash
# 健康檢查
curl http://localhost:3000/health

# 測試解讀
curl -X POST http://localhost:3000/api/interpret \
  -H "Content-Type: application/json" \
  -d '{"prompt":"請為我解讀盧恩符石"}'
```

### 瀏覽器測試

在瀏覽器控制台中：

```javascript
// 測試 API 連接
fetch('http://localhost:3000/health')
  .then(r => r.json())
  .then(d => console.log(d));

// 測試解讀功能
fetch('http://localhost:3000/api/interpret', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: '測試提示詞'
  })
})
.then(r => r.json())
.then(d => console.log(d));
```

## 常見問題

### Q: API 請求失敗怎麼辦？

檢查：
1. 後端服務器是否運行
2. CORS 設置是否正確
3. API 密鑰是否有效
4. 網絡連接是否正常

### Q: 如何限制 API 使用量？

在 `server.js` 中添加速率限制：

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分鐘
    max: 100 // 限制100次請求
});

app.use('/api/', limiter);
```

### Q: 如何節省 API 費用？

1. 使用更便宜的模型（GPT-3.5）
2. 減少 `max_tokens` 設置
3. 添加結果快取
4. 實施速率限制
5. 考慮使用本地 AI

## 進階功能

### 添加結果快取（減少 API 調用）

```javascript
const cache = new Map();

app.post('/api/interpret', async (req, res) => {
    const { prompt } = req.body;
    
    // 生成快取鍵
    const cacheKey = hashPrompt(prompt);
    
    // 檢查快取
    if (cache.has(cacheKey)) {
        return res.json({
            success: true,
            interpretation: cache.get(cacheKey),
            cached: true
        });
    }
    
    // 調用 AI
    const interpretation = await callOpenAI(prompt);
    
    // 保存到快取
    cache.set(cacheKey, interpretation);
    
    res.json({
        success: true,
        interpretation: interpretation,
        cached: false
    });
});
```

## 總結

選擇適合你的方案：

| 方案 | 優點 | 缺點 | 建議使用場景 |
|------|------|------|--------------|
| OpenAI | 質量高、穩定 | 需付費 | 商業項目 |
| Claude | 質量高、上下文長 | 需付費 | 高質量要求 |
| 本地 AI | 免費、隱私 | 需要硬體 | 個人項目、學習 |
| 備用解讀 | 完全免費 | 質量一般 | 測試、演示 |

需要幫助？查看 [README.md](README.md) 或提出 Issue！
