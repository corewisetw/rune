const { chromium } = require('playwright');

(async () => {
  console.log('🔍 檢查當前網站 UI/UX...\n');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  
  try {
    // 開啟首頁
    console.log('📱 開啟首頁...');
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    // 截圖首頁
    await page.screenshot({ path: 'screenshots/inspect-01-homepage.png', fullPage: true });
    console.log('✅ 首頁截圖: screenshots/inspect-01-homepage.png');
    
    // 檢查星空背景是否生效
    const bgStyle = await page.evaluate(() => {
      return window.getComputedStyle(document.body).background;
    });
    console.log('\n🌌 背景樣式:', bgStyle.substring(0, 100) + '...');
    
    // 檢查特效系統
    const effectsLoaded = await page.evaluate(() => {
      return {
        effectsManager: typeof window.effectsManager !== 'undefined',
        particleSystem: typeof window.particleSystem !== 'undefined',
        hasStars: document.querySelectorAll('.twinkle-star').length
      };
    });
    console.log('\n✨ 特效系統:', effectsLoaded);
    
    // 測試點擊開始按鈕
    console.log('\n🖱️ 點擊「開始占卜」按鈕...');
    await page.click('#startBtn');
    await page.waitForTimeout(1000);
    
    // 截圖模態框
    await page.screenshot({ path: 'screenshots/inspect-02-type-modal.png', fullPage: true });
    console.log('✅ 類型選擇截圖: screenshots/inspect-02-type-modal.png');
    
    // 選擇三石陣
    console.log('\n🎴 選擇「三石陣占卜」...');
    await page.click('[data-type="three"]');
    await page.waitForTimeout(1000);
    
    // 截圖問題輸入
    await page.screenshot({ path: 'screenshots/inspect-03-question-modal.png', fullPage: true });
    console.log('✅ 問題輸入截圖: screenshots/inspect-03-question-modal.png');
    
    // 檢查分類標籤
    console.log('\n🏷️ 點擊分類標籤「事業」...');
    await page.click('[data-category="career"]');
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: 'screenshots/inspect-04-category-active.png', fullPage: true });
    console.log('✅ 分類選擇截圖: screenshots/inspect-04-category-active.png');
    
    // 輸入問題
    console.log('\n✍️ 輸入測試問題...');
    await page.fill('#questionInput', '我的事業發展如何？');
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: 'screenshots/inspect-05-question-filled.png', fullPage: true });
    console.log('✅ 問題填寫截圖: screenshots/inspect-05-question-filled.png');
    
    // 點擊提交
    console.log('\n🚀 提交問題...');
    await page.click('#submitQuestion');
    await page.waitForTimeout(2000);
    
    // 截圖抽卡頁面
    await page.screenshot({ path: 'screenshots/inspect-06-draw-page.png', fullPage: true });
    console.log('✅ 抽卡頁面截圖: screenshots/inspect-06-draw-page.png');
    
    // 檢查按鈕文字
    const buttons = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.btn, button')).map(btn => ({
        text: btn.textContent?.trim().substring(0, 50),
        visible: btn.offsetParent !== null,
        classes: Array.from(btn.classList)
      })).filter(b => b.visible);
    });
    console.log('\n🔘 可見按鈕:', buttons.slice(0, 5));
    
    // 檢查卡片
    const cards = await page.evaluate(() => {
      return {
        total: document.querySelectorAll('.rune-card, .card').length,
        visible: Array.from(document.querySelectorAll('.rune-card, .card'))
          .filter(c => c.offsetParent !== null).length
      };
    });
    console.log('\n🎴 卡片數量:', cards);
    
    // 移動設備測試
    console.log('\n📱 測試移動設備視圖...');
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X
    await page.waitForTimeout(1000);
    
    await page.screenshot({ path: 'screenshots/inspect-07-mobile-homepage.png', fullPage: true });
    console.log('✅ 移動版首頁: screenshots/inspect-07-mobile-homepage.png');
    
    // 重新開啟首頁
    await page.goto('http://localhost:8888', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    await page.screenshot({ path: 'screenshots/inspect-08-mobile-fresh.png', fullPage: true });
    console.log('✅ 移動版重新載入: screenshots/inspect-08-mobile-fresh.png');
    
    console.log('\n✅ 檢查完成！瀏覽器將保持開啟 60 秒...');
    await page.waitForTimeout(60000);
    
  } catch (error) {
    console.error('❌ 錯誤:', error.message);
  } finally {
    await browser.close();
  }
})();
