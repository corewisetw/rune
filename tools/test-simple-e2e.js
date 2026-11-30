const { chromium } = require('playwright');

(async () => {
  console.log('🧪 簡化版 E2E 測試（無痕模式）\n');
  
  // 使用無痕模式
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--incognito']
  });
  
  const context = await browser.newContext();
  const page = await context.newPage({ viewport: { width: 1920, height: 1080 } });
  
  const errors = [];
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error('❌ 錯誤:', error.message);
  });
  
  page.on('console', msg => {
    if (msg.type() === 'log' && msg.text().includes('✅')) {
      console.log('📋', msg.text());
    }
  });
  
  try {
    console.log('1️⃣  載入首頁...');
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    console.log('   ✅ 首頁載入完成\n');
    
    // 檢查全域變數
    console.log('2️⃣  檢查全域變數...');
    const check1 = await page.evaluate(() => {
      return {
        DIVINATION_TYPES: typeof window.DIVINATION_TYPES,
        hasFourRunes: window.DIVINATION_TYPES && window.DIVINATION_TYPES['four-runes'] !== undefined,
        RuneApp: typeof window.RuneApp,
        ShuffleAnimation: typeof window.ShuffleAnimation
      };
    });
    
    console.log(`   DIVINATION_TYPES: ${check1.DIVINATION_TYPES}`);
    console.log(`   four-runes 配置: ${check1.hasFourRunes ? '✅ 存在' : '❌ 缺失'}`);
    console.log(`   RuneApp: ${check1.RuneApp}`);
    console.log(`   ShuffleAnimation: ${check1.ShuffleAnimation}\n`);
    
    // 點擊開始占卜
    console.log('3️⃣  點擊「開始占卜」按鈕...');
    await page.click('#startBtn');
    await page.waitForTimeout(500);
    console.log('   ✅ 已點擊\n');
    
    // 檢查洗牌動畫
    console.log('4️⃣  檢查洗牌動畫...');
    const hasAnim = await page.$('.shuffle-animation');
    console.log(`   洗牌動畫: ${hasAnim ? '✅ 顯示' : '❌ 未顯示'}\n`);
    
    if (hasAnim) {
      const cards = await page.$$('.shuffle-card');
      console.log(`   卡片數量: ${cards.length} 張\n`);
    }
    
    // 等待 3.5 秒
    console.log('5️⃣  等待洗牌完成（3.5秒）...');
    await page.waitForTimeout(3500);
    console.log('   ✅ 完成\n');
    
    // 檢查結果
    console.log('6️⃣  檢查結果頁面...');
    const result = await page.evaluate(() => {
      const resultPage = document.getElementById('resultPage');
      const visible = resultPage && resultPage.style.display !== 'none';
      
      const session = window.RuneApp?.currentSession;
      const runeCards = document.querySelectorAll('.result-rune');
      
      return {
        visible,
        sessionExists: !!session,
        sessionType: session?.type,
        runesInSession: session?.selectedRunes?.length || 0,
        runesInDOM: runeCards.length,
        positions: Array.from(runeCards).map(card => 
          card.querySelector('.result-rune__position')?.textContent
        )
      };
    });
    
    console.log(`   結果頁面可見: ${result.visible ? '✅' : '❌'}`);
    console.log(`   Session 存在: ${result.sessionExists ? '✅' : '❌'}`);
    console.log(`   Session 類型: ${result.sessionType}`);
    console.log(`   Session 中符石數: ${result.runesInSession}`);
    console.log(`   DOM 中卡片數: ${result.runesInDOM}`);
    
    if (result.positions.length > 0) {
      console.log(`   卡片位置:`);
      result.positions.forEach((pos, i) => {
        console.log(`     ${i+1}. ${pos}`);
      });
    }
    
    // 截圖
    await page.screenshot({ path: 'screenshots/manual-e2e-result.png', fullPage: true });
    console.log('\n📸 截圖已保存: screenshots/manual-e2e-result.png');
    
    // 總結
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 測試總結');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log(`JavaScript 錯誤: ${errors.length} 個`);
    if (errors.length > 0) {
      console.log('錯誤列表:');
      errors.forEach(err => console.log(`  ❌ ${err}`));
    }
    
    const success = 
      errors.length === 0 &&
      check1.hasFourRunes &&
      result.visible &&
      result.sessionExists &&
      result.sessionType === 'four-runes' &&
      result.runesInSession === 4 &&
      result.runesInDOM === 4;
    
    console.log(`\n${success ? '✅' : '❌'} ${success ? '所有測試通過！' : '部分測試失敗'}`);
    
    if (!success) {
      console.log('\n失敗原因:');
      if (errors.length > 0) console.log('  - 有 JavaScript 錯誤');
      if (!check1.hasFourRunes) console.log('  - four-runes 配置缺失');
      if (!result.visible) console.log('  - 結果頁面未顯示');
      if (!result.sessionExists) console.log('  - Session 未創建');
      if (result.sessionType !== 'four-runes') console.log('  - Session 類型錯誤');
      if (result.runesInSession !== 4) console.log('  - Session 中符石數不是 4');
      if (result.runesInDOM !== 4) console.log('  - DOM 中卡片數不是 4');
    }
    
    console.log('\n⏸️  瀏覽器將保持開啟 60 秒...');
    await page.waitForTimeout(60000);
    
  } catch (error) {
    console.error('\n❌ 測試失敗:', error.message);
  } finally {
    await browser.close();
  }
})();
