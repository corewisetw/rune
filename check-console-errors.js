const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  
  // 收集控制台訊息
  const logs = [];
  page.on('console', msg => {
    logs.push({ type: msg.type(), text: msg.text() });
    console.log(`[${msg.type()}]`, msg.text());
  });
  
  // 收集錯誤
  const errors = [];
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error('❌ Page Error:', error.message);
  });
  
  try {
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n📊 控制台訊息統計:');
    console.log('  總計:', logs.length);
    console.log('  錯誤:', logs.filter(l => l.type === 'error').length);
    console.log('  警告:', logs.filter(l => l.type === 'warning').length);
    
    // 檢查全域變數
    const globals = await page.evaluate(() => {
      return {
        RuneApp: typeof window.RuneApp !== 'undefined',
        effectsManager: typeof window.effectsManager !== 'undefined',
        particleSystem: typeof window.particleSystem !== 'undefined',
        ParticleSystem: typeof window.ParticleSystem !== 'undefined',
        EffectsManager: typeof window.EffectsManager !== 'undefined',
        RUNES_DATA: typeof window.RUNES_DATA !== 'undefined'
      };
    });
    
    console.log('\n🌐 全域變數:', globals);
    
    // 檢查 DOM 元素
    const elements = await page.evaluate(() => {
      return {
        startBtn: !!document.getElementById('startBtn'),
        typeModal: !!document.getElementById('typeModal'),
        questionModal: !!document.getElementById('questionModal'),
        modals: document.querySelectorAll('.modal').length,
        buttons: document.querySelectorAll('button').length
      };
    });
    
    console.log('\n🎯 DOM 元素:', elements);
    
    // 測試點擊事件
    console.log('\n🖱️ 測試點擊開始按鈕...');
    const startBtn = await page.$('#startBtn');
    if (startBtn) {
      await startBtn.click();
      await page.waitForTimeout(1000);
      
      const modalVisible = await page.evaluate(() => {
        const modal = document.getElementById('typeModal');
        return modal && (modal.classList.contains('active') || modal.style.display !== 'none');
      });
      
      console.log('  模態框是否顯示:', modalVisible);
      
      await page.screenshot({ path: 'screenshots/debug-modal-state.png' });
      console.log('  截圖: screenshots/debug-modal-state.png');
    }
    
    console.log('\n⏸️  瀏覽器將保持開啟 60 秒...');
    await page.waitForTimeout(60000);
    
  } catch (error) {
    console.error('❌ 錯誤:', error);
  } finally {
    await browser.close();
  }
})();
