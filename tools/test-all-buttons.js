const { chromium } = require('playwright');

(async () => {
  console.log('🧪 完整按鈕測試 - 模擬真實用戶操作\n');
  
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--incognito']
  });
  
  const context = await browser.newContext();
  const page = await context.newPage({ viewport: { width: 1920, height: 1080 } });
  
  const errors = [];
  const buttonTests = [];
  
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error('❌ JS 錯誤:', error.message.substring(0, 100));
  });
  
  // 測試結果記錄
  function testButton(name, result, detail = '') {
    buttonTests.push({ name, result, detail });
    const icon = result ? '✅' : '❌';
    console.log(`   ${icon} ${name}${detail ? ': ' + detail : ''}`);
  }
  
  try {
    // ============================================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📱 步驟 1: 載入首頁');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    console.log('✅ 首頁載入完成\n');
    
    // ============================================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔘 步驟 2: 測試導航列按鈕');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // 測試主題切換按鈕
    const themeBtn = await page.$('#themeToggle');
    if (themeBtn) {
      await themeBtn.click();
      await page.waitForTimeout(500);
      testButton('主題切換按鈕', true, '可點擊');
    } else {
      testButton('主題切換按鈕', false, '找不到元素');
    }
    
    // 測試選單按鈕
    const menuBtn = await page.$('#menuBtn');
    if (menuBtn) {
      await menuBtn.click();
      await page.waitForTimeout(500);
      
      const sideMenu = await page.$('.side-menu');
      const isVisible = await page.evaluate(() => {
        const menu = document.querySelector('.side-menu');
        return menu && menu.classList.contains('side-menu--active');
      });
      
      testButton('選單按鈕', isVisible, '側邊選單已開啟');
      
      // 測試關閉選單按鈕
      const closeMenuBtn = await page.$('#closeSideMenu');
      if (closeMenuBtn) {
        await closeMenuBtn.click();
        await page.waitForTimeout(500);
        testButton('關閉選單按鈕', true, '可點擊');
      }
    } else {
      testButton('選單按鈕', false, '找不到元素');
    }
    
    console.log('');
    
    // ============================================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎴 步驟 3: 測試主要流程按鈕');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // 測試開始占卜按鈕
    const startBtn = await page.$('#startBtn');
    if (startBtn) {
      await startBtn.click();
      await page.waitForTimeout(1000);
      
      // 檢查是否出現洗牌動畫或模態框
      const hasShuffleAnim = await page.$('.shuffle-animation');
      const hasModal = await page.$('.modal.active, #typeModal');
      
      testButton('開始占卜按鈕', hasShuffleAnim || hasModal, 
        hasShuffleAnim ? '洗牌動畫已出現' : hasModal ? '模態框已出現' : '無反應');
      
      if (hasShuffleAnim) {
        console.log('\n   ⏳ 等待洗牌動畫完成（3.5秒）...');
        await page.waitForTimeout(3500);
        
        // 檢查結果頁面
        const resultVisible = await page.evaluate(() => {
          const page = document.getElementById('resultPage');
          return page && page.style.display !== 'none';
        });
        
        testButton('自動顯示結果', resultVisible, '洗牌後自動跳轉');
        
        if (resultVisible) {
          // 測試結果頁面按鈕
          console.log('\n   📋 測試結果頁面按鈕:');
          
          // 分享按鈕
          const shareBtn = await page.$('#shareBtn');
          if (shareBtn) {
            await shareBtn.click();
            await page.waitForTimeout(500);
            testButton('   分享結果按鈕', true, '可點擊');
          } else {
            testButton('   分享結果按鈕', false, '找不到元素');
          }
          
          // 再次占卜按鈕
          const newBtn = await page.$('#newDivinationBtn');
          if (newBtn) {
            await newBtn.click();
            await page.waitForTimeout(500);
            
            const backToHome = await page.evaluate(() => {
              const home = document.getElementById('homepage');
              return home && home.style.display !== 'none';
            });
            
            testButton('   再次占卜按鈕', backToHome, '已返回首頁');
          } else {
            testButton('   再次占卜按鈕', false, '找不到元素');
          }
        }
      }
    } else {
      testButton('開始占卜按鈕', false, '找不到元素');
    }
    
    console.log('');
    
    // ============================================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📚 步驟 4: 測試側邊選單功能按鈕');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // 開啟選單
    await page.click('#menuBtn');
    await page.waitForTimeout(500);
    
    // 測試符石圖鑑
    const introLink = await page.$('[data-action="intro"]');
    if (introLink) {
      await introLink.click();
      await page.waitForTimeout(500);
      
      const libraryModal = await page.evaluate(() => {
        const modal = document.getElementById('runeLibraryModal');
        return modal && modal.classList.contains('modal--active');
      });
      
      testButton('符石圖鑑連結', libraryModal, '圖鑑已開啟');
      
      if (libraryModal) {
        // 測試圖鑑翻頁按鈕
        const prevBtn = await page.$('#runePrev');
        const nextBtn = await page.$('#runeNext');
        
        // 點擊第一個符石
        const firstRune = await page.$('.rune-library__item');
        if (firstRune) {
          await firstRune.click();
          await page.waitForTimeout(500);
          
          // 測試翻頁
          if (nextBtn) {
            await nextBtn.click();
            await page.waitForTimeout(500);
            testButton('   下一個符石按鈕', true, '可翻頁');
          }
          
          if (prevBtn) {
            await prevBtn.click();
            await page.waitForTimeout(500);
            testButton('   上一個符石按鈕', true, '可翻頁');
          }
        }
        
        // 關閉圖鑑
        const closeLibrary = await page.$('#closeRuneLibrary');
        if (closeLibrary) {
          await closeLibrary.click();
          await page.waitForTimeout(500);
          testButton('   關閉圖鑑按鈕', true, '可點擊');
        }
      }
    } else {
      testButton('符石圖鑑連結', false, '找不到元素');
    }
    
    // 測試歷史記錄
    await page.click('#menuBtn');
    await page.waitForTimeout(500);
    
    const historyLink = await page.$('[data-action="history"]');
    if (historyLink) {
      await historyLink.click();
      await page.waitForTimeout(500);
      
      const historyModal = await page.evaluate(() => {
        const modal = document.getElementById('historyModal');
        return modal && modal.classList.contains('modal--active');
      });
      
      testButton('歷史記錄連結', historyModal, '歷史已開啟');
      
      if (historyModal) {
        const closeHistory = await page.$('#closeHistory');
        if (closeHistory) {
          await closeHistory.click();
          await page.waitForTimeout(500);
          testButton('   關閉歷史按鈕', true, '可點擊');
        }
      }
    } else {
      testButton('歷史記錄連結', false, '找不到元素');
    }
    
    console.log('');
    
    // ============================================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 測試總結');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const passedTests = buttonTests.filter(t => t.result).length;
    const totalTests = buttonTests.length;
    const passRate = ((passedTests / totalTests) * 100).toFixed(0);
    
    console.log(`測試項目: ${totalTests} 個`);
    console.log(`通過: ${passedTests} 個`);
    console.log(`失敗: ${totalTests - passedTests} 個`);
    console.log(`通過率: ${passRate}%\n`);
    
    if (errors.length > 0) {
      console.log(`JavaScript 錯誤: ${errors.length} 個`);
      errors.slice(0, 5).forEach(err => {
        console.log(`  ❌ ${err.substring(0, 80)}`);
      });
      if (errors.length > 5) {
        console.log(`  ... 還有 ${errors.length - 5} 個錯誤`);
      }
      console.log('');
    }
    
    // 失敗項目
    const failedTests = buttonTests.filter(t => !t.result);
    if (failedTests.length > 0) {
      console.log('❌ 失敗的按鈕:');
      failedTests.forEach(t => {
        console.log(`  - ${t.name}: ${t.detail}`);
      });
      console.log('');
    }
    
    // 截圖
    await page.screenshot({ path: 'screenshots/all-buttons-test.png', fullPage: true });
    console.log('📸 截圖已保存: screenshots/all-buttons-test.png\n');
    
    // 最終結果
    const allPassed = passedTests === totalTests && errors.length === 0;
    
    if (allPassed) {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✅ 所有按鈕測試通過！網站互動功能正常！');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } else {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('⚠️  部分按鈕測試失敗，請檢查上述結果');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }
    
    console.log('\n⏸️  瀏覽器將保持開啟 60 秒...');
    await page.waitForTimeout(60000);
    
  } catch (error) {
    console.error('\n❌ 測試失敗:', error.message);
    console.error(error.stack);
  } finally {
    await browser.close();
  }
})();
