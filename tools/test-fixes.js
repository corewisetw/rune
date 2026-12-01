const { chromium } = require('playwright');

(async () => {
  console.log('🧪 測試修復...\n');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  
  // 收集錯誤
  const errors = [];
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error('❌', error.message);
  });
  
  page.on('console', msg => {
    if (msg.type() === 'log') {
      console.log('📋', msg.text());
    }
  });
  
  try {
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 修復驗證');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // 1. 檢查全域變數
    const globals = await page.evaluate(() => {
      return {
        RuneApp: typeof window.RuneApp !== 'undefined',
        effectsManager: typeof window.effectsManager !== 'undefined',
        particleSystem: typeof window.particleSystem !== 'undefined',
        CacheService: typeof window.CacheService !== 'undefined',
        RUNES_DATA: typeof window.RUNES_DATA !== 'undefined'
      };
    });
    
    console.log('1️⃣ 全域變數檢查:');
    Object.entries(globals).forEach(([key, value]) => {
      console.log(`   ${value ? '✅' : '❌'} ${key}`);
    });
    
    // 2. 檢查閃爍星星
    const stars = await page.evaluate(() => {
      return document.querySelectorAll('.twinkle-star').length;
    });
    
    console.log(`\n2️⃣ 閃爍星星: ${stars >= 15 ? '✅' : '❌'} ${stars} 個（預期 15 個）`);
    
    // 3. 檢查粒子系統
    const particleTest = await page.evaluate(() => {
      if (window.particleSystem) {
        return {
          exists: true,
          type: typeof window.particleSystem.explode
        };
      }
      return { exists: false };
    });
    
    console.log(`\n3️⃣ 粒子系統: ${particleTest.exists ? '✅' : '❌'} ${particleTest.exists ? 'explode 方法可用' : '未初始化'}`);
    
    // 4. 測試點擊效果
    console.log('\n4️⃣ 測試點擊效果...');
    await page.click('#startBtn');
    await page.waitForTimeout(1000);
    
    const modalVisible = await page.evaluate(() => {
      const modal = document.getElementById('typeModal');
      return modal && modal.classList.contains('active');
    });
    
    console.log(`   ${modalVisible ? '✅' : '❌'} 模態框彈出`);
    
    // 5. 檢查快取功能
    const cacheTest = await page.evaluate(() => {
      if (window.RuneApp && window.RuneApp.cache) {
        const stats = window.RuneApp.cache.getStats();
        return {
          works: true,
          stats
        };
      }
      return { works: false };
    });
    
    console.log(`\n5️⃣ 快取服務: ${cacheTest.works ? '✅' : '❌'}`);
    if (cacheTest.works) {
      console.log(`   - 記錄數: ${cacheTest.stats.total}`);
      console.log(`   - 最大容量: ${cacheTest.stats.maxSize}`);
    }
    
    // 總結
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 測試總結');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const allPassed = 
      globals.RuneApp &&
      globals.particleSystem &&
      globals.CacheService &&
      stars >= 15 &&
      particleTest.exists &&
      modalVisible &&
      cacheTest.works &&
      errors.length === 0;
    
    if (allPassed) {
      console.log('✅ 所有測試通過！');
      console.log('\n🎉 修復成功！網站已恢復正常運作！');
    } else {
      console.log('⚠️  部分測試未通過');
      if (errors.length > 0) {
        console.log('\n錯誤訊息:');
        errors.forEach(err => console.log(`  ❌ ${err}`));
      }
    }
    
    // 截圖
    await page.screenshot({ path: 'screenshots/test-fixes-result.png', fullPage: true });
    console.log('\n📸 截圖: screenshots/test-fixes-result.png');
    
    console.log('\n⏸️  瀏覽器將保持開啟 60 秒...');
    await page.waitForTimeout(60000);
    
  } catch (error) {
    console.error('❌ 測試失敗:', error.message);
  } finally {
    await browser.close();
  }
})();
