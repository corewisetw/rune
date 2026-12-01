/**
 * perf-visual-verify.mjs
 * 視覺確認效能修復後 UI 外觀正常
 * 跑法：node pool-run.mjs tests/perf-visual-verify.mjs
 */
async (page) => {
  var PORT = 'http://localhost:8000';
  var SHOT = 'D:/HAN/web/rune-divination/tests/perf-visual-shots/';

  var cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  // sessionStorage 有 rune_last_result 時 app 會直接顯示結果頁，需每次 goto 前先清
  async function gotoHome(w, h) {
    await page.setViewportSize({ width: w || 1280, height: h || 800 });
    // 先 goto，然後清 sessionStorage，再 reload 確保 app 從首頁開始
    await page.goto(PORT + '/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(function() { sessionStorage.clear(); });
    await page.goto(PORT + '/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1800);
  }

  // ── 1. Desktop 首頁
  await gotoHome(1280, 800);
  await page.screenshot({ path: SHOT + '01-desktop-home.png' });
  await page.hover('#startBtn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + '02-desktop-startbtn-hover.png' });

  // ── 2. Desktop 洗牌 → 結果頁
  await gotoHome(1280, 800);
  await page.click('#startBtn');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOT + '03-desktop-shuffling.png' });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: SHOT + '04-desktop-result.png' });
  var rc = page.locator('#selectedRunes .rune-card-slot').first();
  if (await rc.count() > 0) {
    await rc.hover();
    await page.waitForTimeout(400);
    await page.screenshot({ path: SHOT + '05-desktop-result-card-hover.png' });
  }

  // ── 3. 圖鑑 modal
  await gotoHome(1280, 800);
  await page.click('#navIntroBtn');
  await page.waitForTimeout(800);
  await page.screenshot({ path: SHOT + '06-desktop-library-modal.png' });
  var fi = page.locator('.rune-library__item').first();
  if (await fi.count() > 0) {
    await fi.hover();
    await page.waitForTimeout(300);
    await page.screenshot({ path: SHOT + '07-desktop-rune-hover.png' });
  }

  // ── 4. Mobile 首頁 + 洗牌
  await gotoHome(390, 844);
  await page.screenshot({ path: SHOT + '08-mobile-home.png' });
  await page.click('#startBtn');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOT + '09-mobile-shuffling.png' });
  await page.waitForTimeout(5500);
  await page.screenshot({ path: SHOT + '10-mobile-result.png' });

  return {
    pass: true,
    shots: 10,
    dir: SHOT,
    verdict: '視覺截圖完成，請查看 tests/perf-visual-shots/'
  }
}
