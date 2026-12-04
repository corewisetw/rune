// Verify the deployed-style JSON management page, without sending any provider credentials.
// Run a local Worker with `npx wrangler dev --local --port 8790`, then:
// `node pool-run.mjs tests/cloudflare-llm-admin.mjs`
async (page) => {
  const WORKER_URL = 'http://127.0.0.1:8790';
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(`${WORKER_URL}/admin`, { waitUntil: 'domcontentloaded' });
  const responseHeaders = await response.headers();
  const securityHeaders = {
    contentSecurityPolicy: responseHeaders['content-security-policy'],
    frameOptions: responseHeaders['x-frame-options'],
    referrerPolicy: responseHeaders['referrer-policy'],
    cacheControl: responseHeaders['cache-control'],
  };

  const pageReady = await page.evaluate(() => ({
    title: document.title,
    heading: document.querySelector('h1')?.textContent.trim(),
    tokenType: document.querySelector('#token')?.type,
    configEditor: !!document.querySelector('#config'),
    loadButton: document.querySelector('#load')?.textContent.trim(),
    saveButton: document.querySelector('#save')?.textContent.trim(),
  }));

  await page.locator('#load').click();
  const blankTokenError = await page.locator('#status').textContent();
  await page.locator('#token').fill('test-token-without-worker-secret');
  await page.locator('#load').click();
  await page.waitForFunction(() => document.querySelector('#status')?.textContent.includes('管理驗證尚未設定'));
  const missingSecretError = await page.locator('#status').textContent();

  const pass = pageReady.heading === 'NVIDIA LLM Worker 管理設定'
    && pageReady.tokenType === 'password'
    && pageReady.configEditor
    && pageReady.loadButton === '讀取目前 JSON'
    && pageReady.saveButton === '驗證並儲存 JSON'
    && securityHeaders.contentSecurityPolicy.includes("default-src 'none'")
    && securityHeaders.contentSecurityPolicy.includes("connect-src 'self'")
    && securityHeaders.frameOptions === 'DENY'
    && securityHeaders.referrerPolicy === 'no-referrer'
    && securityHeaders.cacheControl === 'no-store'
    && blankTokenError.includes('請先輸入管理 Token')
    && missingSecretError.includes('管理驗證尚未設定')
    && errors.length === 0;

  return { pass, pageReady, securityHeaders, blankTokenError, missingSecretError, errors };
}
