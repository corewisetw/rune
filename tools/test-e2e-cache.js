const { chromium } = require('playwright');

(async () => {
  console.log('🧪 E2E + Cache 完整測試\n');
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage({ viewport: { width: 1920, height: 1080 } });
  
  const errors = [];
  const warnings = [];
  
  // 收集錯誤
  page.on('pageerror', error => {
    errors.push(error.message);
    console.error('❌ Page Error:', error.message);
  });
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
    if (msg.type() === 'warning') {
      warnings.push(msg.text());
    }
  });
  
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 測試項目');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // 測試 1: 載入首頁
    console.log('1️⃣ 測試：載入首頁');
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    const homepage = await page.$('#homepage');
    console.log(`   ${homepage ? '✅' : '❌'} 首頁載入成功`);
    
    // 測試 2: 檢查全域變數
    console.log('\n2️⃣ 測試：全域變數初始化');
    const globals = await page.evaluate(() => {
      return {
        RuneApp: typeof window.RuneApp !== 'undefined',
        effectsManager: typeof window.effectsManager !== 'undefined',
        particleSystem: typeof window.particleSystem !== 'undefined',
        ShuffleAnimation: typeof window.ShuffleAnimation !== 'undefined',
        CacheService: typeof window.CacheService !== 'undefined',
        RUNES_DATA: typeof window.RUNES_DATA !== 'undefined' && window.RUNES_DATA.length
      };
    });
    
    Object.entries(globals).forEach(([key, value]) => {
      console.log(`   ${value ? '✅' : '❌'} ${key}: ${value}`);
    });
    
    // 測試 3: Cache 初始化
    console.log('\n3️⃣ 測試：Cache 服務初始化');
    const cacheInit = await page.evaluate(() => {
      if (window.RuneApp && window.RuneApp.cache) {
        const stats = window.RuneApp.cache.getStats();
        return {
          exists: true,
          stats: stats
        };
      }
      return { exists: false };
    });
    
    console.log(`   ${cacheInit.exists ? '✅' : '❌'} Cache 服務存在`);
    if (cacheInit.exists) {
      console.log(`   ✅ 當前記錄數: ${cacheInit.stats.total}`);
      console.log(`   ✅ 最大容量: ${cacheInit.stats.maxSize}`);
      console.log(`   ✅ 過期天數: ${cacheInit.stats.expiryDays}`);
    }
    
    // 測試 4: 點擊開始占卜
    console.log('\n4️⃣ 測試：點擊開始占卜按鈕');
    const startBtn = await page.$('#startBtn');
    console.log(`   ${startBtn ? '✅' : '❌'} 找到開始按鈕`);
    
    if (startBtn) {
      await startBtn.click();
      console.log('   ✅ 已點擊按鈕');
      await page.waitForTimeout(500);
      
      // 檢查洗牌動畫
      const shuffleAnim = await page.$('.shuffle-animation');
      console.log(`   ${shuffleAnim ? '✅' : '❌'} 洗牌動畫出現`);
      
      if (shuffleAnim) {
        const animTitle = await page.$eval('.shuffle-animation__title', el => el.textContent);
        console.log(`   ✅ 動畫標題: "${animTitle}"`);
        
        const cardCount = await page.$$eval('.shuffle-card', cards => cards.length);
        console.log(`   ${cardCount === 25 ? '✅' : '❌'} 卡片數量: ${cardCount} (預期 25)`);
      }
    }
    
    // 測試 5: 等待洗牌完成
    console.log('\n5️⃣ 測試：等待洗牌動畫完成 (3秒)');
    await page.waitForTimeout(3500);
    
    const shuffleAnimGone = await page.$('.shuffle-animation');
    console.log(`   ${!shuffleAnimGone ? '✅' : '❌'} 洗牌動畫已消失`);
    
    // 測試 6: 檢查結果頁面
    console.log('\n6️⃣ 測試：結果頁面顯示');
    const resultPage = await page.$('#resultPage');
    const resultPageVisible = await page.evaluate(() => {
      const page = document.getElementById('resultPage');
      return page && page.style.display !== 'none';
    });
    
    console.log(`   ${resultPage ? '✅' : '❌'} 結果頁面存在`);
    console.log(`   ${resultPageVisible ? '✅' : '❌'} 結果頁面可見`);
    
    // 測試 7: 檢查 4 張卡片
    console.log('\n7️⃣ 測試：4 張卡片顯示');
    const cards = await page.evaluate(() => {
      const runeCards = document.querySelectorAll('.result-rune');
      return Array.from(runeCards).map(card => {
        const position = card.querySelector('.result-rune__position')?.textContent;
        const name = card.querySelector('.result-rune-card__name')?.textContent;
        const hasSymbol = !!card.querySelector('.result-rune-card__symbol');
        return { position, name, hasSymbol };
      });
    });
    
    console.log(`   ${cards.length === 4 ? '✅' : '❌'} 卡片數量: ${cards.length} (預期 4)`);
    
    if (cards.length === 4) {
      const expectedPositions = ['總體建議', '過去影響', '當下狀況', '未來趨勢'];
      cards.forEach((card, i) => {
        const positionMatch = expectedPositions.includes(card.position);
        console.log(`   ${positionMatch && card.hasSymbol ? '✅' : '❌'} 卡片 ${i+1}: ${card.position} - ${card.name}`);
      });
    }
    
    // 測試 8: 檢查佈局
    console.log('\n8️⃣ 測試：4 張卡片佈局');
    const layout = await page.evaluate(() => {
      const container = document.querySelector('.selected-runes');
      const hasFourSpread = container?.classList.contains('selected-runes--four-spread');
      const displayType = container ? window.getComputedStyle(container).display : null;
      
      return {
        hasFourSpread,
        displayType
      };
    });
    
    console.log(`   ${layout.hasFourSpread ? '✅' : '❌'} 使用 4 張卡片佈局類別`);
    console.log(`   ${layout.displayType === 'grid' ? '✅' : '❌'} 使用 CSS Grid: ${layout.displayType}`);
    
    // 測試 9: 檢查 Session
    console.log('\n9️⃣ 測試：DivinationSession');
    const session = await page.evaluate(() => {
      if (!window.RuneApp || !window.RuneApp.currentSession) {
        return { exists: false };
      }
      
      const s = window.RuneApp.currentSession;
      return {
        exists: true,
        type: s.type,
        runesCount: s.selectedRunes.length,
        runes: s.selectedRunes.map(r => ({
          name: r.name,
          position: r.position,
          isReversed: r.isReversed
        }))
      };
    });
    
    console.log(`   ${session.exists ? '✅' : '❌'} Session 存在`);
    if (session.exists) {
      console.log(`   ${session.type === 'four-runes' ? '✅' : '❌'} Session 類型: ${session.type}`);
      console.log(`   ${session.runesCount === 4 ? '✅' : '❌'} 符石數量: ${session.runesCount}`);
    }
    
    // 測試 10: Cache 保存功能
    console.log('\n🔟 測試：Cache 保存功能');
    const cacheSaved = await page.evaluate(() => {
      if (!window.RuneApp || !window.RuneApp.currentSession || !window.RuneApp.cache) {
        return { success: false, error: 'RuneApp 或 cache 不存在' };
      }
      
      try {
        const beforeCount = window.RuneApp.cache.getStats().total;
        
        // 嘗試保存當前 session
        const success = window.RuneApp.cache.save({
          type: window.RuneApp.currentSession.type,
          question: '測試問題',
          category: 'test',
          selectedRunes: window.RuneApp.currentSession.selectedRunes.map(r => r.toJSON()),
          interpretation: '測試解讀'
        });
        
        const afterCount = window.RuneApp.cache.getStats().total;
        
        return {
          success: success,
          beforeCount,
          afterCount,
          increased: afterCount > beforeCount
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    console.log(`   ${cacheSaved.success ? '✅' : '❌'} Cache.save() 執行成功`);
    if (cacheSaved.success) {
      console.log(`   ${cacheSaved.increased ? '✅' : '❌'} 記錄數增加: ${cacheSaved.beforeCount} → ${cacheSaved.afterCount}`);
    } else if (cacheSaved.error) {
      console.log(`   ❌ 錯誤: ${cacheSaved.error}`);
    }
    
    // 測試 11: Cache 讀取功能
    console.log('\n1️⃣1️⃣ 測試：Cache 讀取功能');
    const cacheLoad = await page.evaluate(() => {
      if (!window.RuneApp || !window.RuneApp.cache) {
        return { success: false };
      }
      
      const records = window.RuneApp.cache.load();
      return {
        success: true,
        count: records.length,
        hasData: records.length > 0,
        firstRecord: records.length > 0 ? {
          hasId: !!records[0].id,
          hasTimestamp: !!records[0].timestamp,
          hasRunes: Array.isArray(records[0].runes)
        } : null
      };
    });
    
    console.log(`   ${cacheLoad.success ? '✅' : '❌'} Cache.load() 執行成功`);
    if (cacheLoad.success && cacheLoad.hasData) {
      console.log(`   ✅ 讀取到 ${cacheLoad.count} 筆記錄`);
      console.log(`   ${cacheLoad.firstRecord.hasId ? '✅' : '❌'} 記錄有 ID`);
      console.log(`   ${cacheLoad.firstRecord.hasTimestamp ? '✅' : '❌'} 記錄有 timestamp`);
      console.log(`   ${cacheLoad.firstRecord.hasRunes ? '✅' : '❌'} 記錄有 runes 陣列`);
    }
    
    // 測試 12: LocalStorage 持久化
    console.log('\n1️⃣2️⃣ 測試：LocalStorage 持久化');
    const lsCheck = await page.evaluate(() => {
      const key = 'rune_divination_cache';
      const data = localStorage.getItem(key);
      
      if (!data) {
        return { exists: false };
      }
      
      try {
        const parsed = JSON.parse(data);
        return {
          exists: true,
          isArray: Array.isArray(parsed),
          count: Array.isArray(parsed) ? parsed.length : 0,
          size: new Blob([data]).size
        };
      } catch (error) {
        return { exists: true, parseError: error.message };
      }
    });
    
    console.log(`   ${lsCheck.exists ? '✅' : '❌'} LocalStorage 有數據`);
    if (lsCheck.exists && !lsCheck.parseError) {
      console.log(`   ${lsCheck.isArray ? '✅' : '❌'} 數據是陣列`);
      console.log(`   ✅ 數據大小: ${lsCheck.size} bytes`);
      console.log(`   ✅ 記錄數量: ${lsCheck.count}`);
    }
    
    // 測試 13: 重新整理後 Cache 保留
    console.log('\n1️⃣3️⃣ 測試：重新整理後 Cache 保留');
    const beforeReload = await page.evaluate(() => {
      return window.RuneApp?.cache.getStats().total || 0;
    });
    
    console.log(`   ✅ 重新整理前記錄數: ${beforeReload}`);
    
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    const afterReload = await page.evaluate(() => {
      return window.RuneApp?.cache.getStats().total || 0;
    });
    
    console.log(`   ✅ 重新整理後記錄數: ${afterReload}`);
    console.log(`   ${beforeReload === afterReload ? '✅' : '❌'} Cache 數據保留`);
    
    // 測試 14: 截圖
    console.log('\n1️⃣4️⃣ 測試：截圖');
    await page.screenshot({ path: 'screenshots/e2e-result.png', fullPage: true });
    console.log('   ✅ 截圖已保存: screenshots/e2e-result.png');
    
    // 總結
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 測試總結');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log(`錯誤數量: ${errors.length}`);
    console.log(`警告數量: ${warnings.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ 錯誤列表:');
      errors.forEach(err => console.log(`  - ${err}`));
    }
    
    if (warnings.length > 0) {
      console.log('\n⚠️  警告列表:');
      warnings.forEach(warn => console.log(`  - ${warn}`));
    }
    
    const allPassed = 
      errors.length === 0 &&
      globals.RuneApp &&
      globals.ShuffleAnimation &&
      globals.CacheService &&
      cacheInit.exists &&
      resultPageVisible &&
      cards.length === 4 &&
      layout.hasFourSpread &&
      session.exists &&
      session.type === 'four-runes' &&
      cacheSaved.success &&
      cacheLoad.success &&
      lsCheck.exists &&
      beforeReload === afterReload;
    
    if (allPassed) {
      console.log('\n✅ 所有測試通過！');
      console.log('\n🎉 E2E 測試成功！Cache 功能正常！');
    } else {
      console.log('\n⚠️  部分測試未通過，請檢查上述結果');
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
