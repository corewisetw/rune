// verify-reversed-flip.mjs — 驗證逆位翻牌：canvas 建立時就旋轉（無閃變）
// 跑法：node pool-run.mjs tests/verify-reversed-flip.mjs
async (page) => {
  const PORT = 'http://localhost:8011';
  const SHOT = 'D:/HAN/web/rune-divination/.wt/fix-reversed-flip-instant/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const results = [];
  const ok = (name, v, d='') => { results.push({ name, pass: !!v, d }); return !!v; };

  const forceReversed = (pat) => page.evaluate((p) => {
    let i=0;
    window._orig = window._orig || window.secureRandomBool;
    window.secureRandomBool = () => p[i++] ?? window._orig();
  }, pat);
  const restoreRandom = () => page.evaluate(() => {
    if(window._orig){ window.secureRandomBool = window._orig; delete window._orig; }
  });

  const getStates = () => page.evaluate(() =>
    Array.from(document.querySelectorAll('#selectedRunes .result-rune-card__canvas')).map(c => ({
      reversed: c.dataset.reversed === '1',
      runeId: c.dataset.runeId,
      is180: c.style.transform === 'rotate(180deg)' ||
             window.getComputedStyle(c).transform.includes('matrix(-1'),
      transform: c.style.transform,
    }))
  );

  // ══════════════════════════════════════
  // 1. 首頁
  // ══════════════════════════════════════
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => !!window.RuneApp, { timeout: 8000 });

  // ══════════════════════════════════════
  // 2. 第一次占卜：驗「canvas 建立後馬上就旋轉」
  // ══════════════════════════════════════
  await forceReversed([false, true, false, true]); // 1、3 號逆位
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage', { state: 'visible', timeout: 12000 });

  // ★ 關鍵：結果頁剛出現，翻牌動畫還沒開始（< 400ms）
  //         此時逆位 canvas 就應該已經是 rotate(180deg)
  await page.waitForTimeout(200);

  const earlyStates = await getStates();
  await restoreRandom();

  // 在翻牌開始前，逆位卡就已旋轉
  const earlyReversedOk  = earlyStates.filter(c => c.reversed).every(c => c.is180);
  const earlyUprightOk   = earlyStates.filter(c => !c.reversed).every(c => !c.is180);
  ok('翻牌開始前 逆位canvas已旋轉', earlyReversedOk, JSON.stringify(earlyStates));
  ok('翻牌開始前 正位canvas未旋轉', earlyUprightOk);

  await page.screenshot({ path: SHOT + '01-before-flip-starts.png' }); // 此時應看到倒置卡背

  // 等翻牌完成
  await page.waitForTimeout(4000);
  const doneStates = await getStates();
  ok('翻牌完成後 逆位card仍旋轉', doneStates.filter(c=>c.reversed).every(c=>c.is180));
  ok('翻牌完成後 正位card未旋轉', doneStates.filter(c=>!c.reversed).every(c=>!c.is180));

  await page.screenshot({ path: SHOT + '02-after-flip.png' });

  // 等 AI
  try {
    await page.waitForFunction(
      () => { const c=document.getElementById('interpretationContent'); return c&&c.textContent.trim().length>20; },
      { timeout: 15000 }
    );
  } catch(e){}
  await page.screenshot({ path: SHOT + '03-result-full.png' });

  // ══════════════════════════════════════
  // 3. 再次占卜：驗 reset 後二次占卜逆位正確
  // ══════════════════════════════════════
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.click('#newDivinationBtn');
  await page.waitForTimeout(500);

  const afterReset = await page.evaluate(() => ({
    timers: window.RuneApp?._flipTimerIds?.length,
    isInterp: window.RuneApp?._isInterpreting,
  }));
  ok('reset後_flipTimerIds清空', afterReset.timers === 0);
  ok('reset後_isInterpreting=false', afterReset.isInterp === false);

  // 二次占卜
  await forceReversed([true, false, true, false]);
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage', { state: 'visible', timeout: 12000 });
  await page.waitForTimeout(200); // 翻牌開始前

  const earlyStates2 = await getStates();
  await restoreRandom();

  ok('二次占卜 翻牌前逆位canvas已旋轉', earlyStates2.filter(c=>c.reversed).every(c=>c.is180),
     JSON.stringify(earlyStates2));
  ok('二次占卜 翻牌前正位canvas未旋轉', earlyStates2.filter(c=>!c.reversed).every(c=>!c.is180));

  await page.screenshot({ path: SHOT + '04-second-before-flip.png' });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: SHOT + '05-second-after-flip.png' });

  try {
    await page.waitForFunction(
      () => { const c=document.getElementById('interpretationContent'); return c&&c.textContent.trim().length>20; },
      { timeout: 15000 }
    );
  } catch(e){}
  await page.screenshot({ path: SHOT + '06-second-full.png' });

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + '07-mobile.png' });

  const failed = results.filter(r=>!r.pass);
  return { pass: failed.length===0 && errors.length===0, total: results.length,
           failed: failed.map(r=>r.name), jsErrors: errors }
}
