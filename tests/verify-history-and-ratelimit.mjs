// tests/verify-history-and-ratelimit.mjs
// 偵測目標：完整占卜流程 → 解讀出現 → 存入紀錄 → 歷史顯示 → rate limit 路徑
// 涵蓋改動：fix(history) 存檔、feat(history) badge、feat 靜態解讀、fix(result) 佔位文字
// 跑法：node pool-run.mjs tests/verify-history-and-ratelimit.mjs

async (page) => {
  const PORT = 'http://localhost:8000';
  const results = [];

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  // ── 初始化：清除所有本機狀態 ──────────────────────────────────
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    localStorage.removeItem('rune_divination_cache');
    localStorage.removeItem('rune_quota');
    localStorage.setItem('rune_ai_interpretation_enabled', 'true');
    sessionStorage.removeItem('rune_last_result');
    window.RuneApp.aiInterpretationAvailable = true;
    window.RuneApp.aiInterpretationEnabled = true;
  });

  // ════════════════════════════════════════════════════════════
  // A. 完整占卜流程（第 1 次，quota=0）
  // ════════════════════════════════════════════════════════════
  await page.click('#startBtn');

  const shuffleOk = await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('canvas')).some(c => parseInt(c.style.zIndex) >= 9000),
    { timeout: 6000 }
  ).then(() => true).catch(() => false);
  results.push({ test: 'A1 洗牌 canvas 出現', pass: shuffleOk });

  // 等結果頁
  const resultOk = await page.waitForFunction(() =>
    window.RuneApp?.ui?.currentPage === 'resultPage',
    { timeout: 15000 }
  ).then(() => true).catch(() => false);
  results.push({ test: 'A2 結果頁出現', pass: resultOk });

  // 等解讀載入（placeholder 先出現再被取代）
  const interpAppeared = await page.waitForFunction(() => {
    const el = document.getElementById('interpretationContent');
    if (!el) return false;
    const txt = el.innerText || '';
    // 佔位文字也算，只要不是空的
    return txt.trim().length > 5;
  }, { timeout: 3000 }).then(() => true).catch(() => false);
  results.push({ test: 'A3 解讀區有內容（非空白）', pass: interpAppeared });

  // 等實際解讀（排除佔位文字）
  const interpLoaded = await page.waitForFunction(() => {
    const el = document.getElementById('interpretationContent');
    const txt = el?.innerText || '';
    return txt.length > 50 && !txt.includes('稍候片刻');
  }, { timeout: 15000 }).then(() => true).catch(() => false);
  results.push({ test: 'A4 實際解讀載入完成（>50 字）', pass: interpLoaded });

  // ── A5：quota 有被扣 ──
  const quotaAfter1 = await page.evaluate(() => {
    const raw = localStorage.getItem('rune_quota');
    return raw ? JSON.parse(raw).count : 0;
  });
  results.push({ test: 'A5 quota 消耗 1 次', pass: quotaAfter1 === 1, detail: `count=${quotaAfter1}` });

  // ── A6：歷史紀錄有存入（無 isStaticInterp）──
  const cacheAfter1 = await page.evaluate(() => {
    const raw = localStorage.getItem('rune_divination_cache');
    return raw ? JSON.parse(raw) : [];
  });
  results.push({ test: 'A6 歷史有存入（1 筆）', pass: cacheAfter1.length === 1, detail: `count=${cacheAfter1.length}` });
  results.push({ test: 'A7 AI 解讀紀錄 isStaticInterp=false', pass: !cacheAfter1[0]?.isStaticInterp });
  results.push({ test: 'A8 AI 解讀紀錄 interpretation 非空', pass: (cacheAfter1[0]?.interpretation?.length || 0) > 20 });

  // ════════════════════════════════════════════════════════════
  // B. 歷史 modal 顯示（有 AI 解讀的那筆，不應有 badge）
  // ════════════════════════════════════════════════════════════
  await page.click('#navHistoryBtn');
  await page.waitForTimeout(700);

  const histItem = await page.locator('#historyList .history__item').count();
  results.push({ test: 'B1 歷史列表有 1 筆', pass: histItem === 1, detail: `count=${histItem}` });

  const noAiBadge = await page.locator('#historyList .history__no-ai').count();
  results.push({ test: 'B2 AI 解讀紀錄無🔒 badge', pass: noAiBadge === 0, detail: `badgeCount=${noAiBadge}` });

  await page.click('#closeHistory').catch(() => page.keyboard.press('Escape'));
  await page.waitForTimeout(400);

  // ════════════════════════════════════════════════════════════
  // C. Rate limit 路徑（偽造 quota=3，觸發第 4 次）
  // ════════════════════════════════════════════════════════════
  await page.evaluate(() => {
    const today = new Date().toLocaleDateString('sv-SE');
    localStorage.setItem('rune_quota', JSON.stringify({ date: today, count: 3 }));
    localStorage.removeItem('rune_divination_cache');
    sessionStorage.removeItem('rune_last_result');
  });

  // 重回首頁
  await page.click('#backBtn').catch(() => page.evaluate(() => window.RuneApp?.reset()));
  await page.waitForFunction(() => window.RuneApp?.ui?.currentPage === 'homepage',
    { timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(500);

  // 再做一次占卜
  await page.click('#startBtn');
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('canvas')).some(c => parseInt(c.style.zIndex) >= 9000),
    { timeout: 6000 }
  ).catch(() => null);

  await page.waitForFunction(() =>
    window.RuneApp?.ui?.currentPage === 'resultPage',
    { timeout: 15000 }
  ).catch(() => null);
  await page.waitForTimeout(1500);

  // ── C1：解讀區有統一 interp-ai-gate（含總體建議+建議與行動標題 + 倒數） ──
  await page.waitForTimeout(500);
  const rateLimitShown = await page.evaluate(() => {
    const el = document.getElementById('interpretationContent');
    const gate = el?.querySelector('.interp-ai-gate');
    const header = gate?.querySelector('.interp-ai-gate__header')?.textContent || '';
    const hasGate      = !!gate;
    const hasOverall   = header.includes('總體建議');
    const hasAdvice    = header.includes('建議與行動');
    const hasCountdown = !!gate?.querySelector('[data-rate-limit-countdown]');
    return hasGate && hasOverall && hasAdvice && hasCountdown;
  });
  results.push({ test: 'C1 interp-ai-gate 顯示（含總體建議+建議與行動+倒數）', pass: rateLimitShown });

  // ── C2：quota 沒有再被消耗（仍是 3）──
  const quotaAtLimit = await page.evaluate(() => {
    const raw = localStorage.getItem('rune_quota');
    return raw ? JSON.parse(raw).count : -1;
  });
  results.push({ test: 'C2 quota 超限時不再消耗', pass: quotaAtLimit === 3, detail: `count=${quotaAtLimit}` });

  // ── C3：歷史有存入靜態解讀 ──
  await page.waitForTimeout(500); // 等 getStaticInterpretation 完成
  const cacheAfterLimit = await page.evaluate(() => {
    const raw = localStorage.getItem('rune_divination_cache');
    return raw ? JSON.parse(raw) : [];
  });
  results.push({ test: 'C3 超限時仍存入歷史', pass: cacheAfterLimit.length === 1, detail: `count=${cacheAfterLimit.length}` });
  results.push({ test: 'C4 超限紀錄 isStaticInterp=true', pass: cacheAfterLimit[0]?.isStaticInterp === true });
  results.push({ test: 'C5 超限紀錄有靜態解讀內容', pass: (cacheAfterLimit[0]?.interpretation?.length || 0) > 20 });

  // ── C6：歷史 modal 顯示 🔒 AI 未解讀 badge ──
  await page.click('#navHistoryBtn').catch(() => null);
  await page.waitForTimeout(700);

  const noAiBadgeCount = await page.locator('#historyList .history__no-ai').count();
  results.push({ test: 'C6 超限紀錄顯示🔒 AI 未解讀 badge', pass: noAiBadgeCount === 1, detail: `count=${noAiBadgeCount}` });

  // ── C7：點進詳情有靜態解讀 + notice ──
  await page.locator('#historyList .history__item').first().click();
  await page.waitForTimeout(500);
  const gateInDetail = await page.locator('#historyDetail .interp-ai-gate').count();
  const detailInterp = await page.evaluate(() => {
    const el = document.querySelector('#historyDetail .interpretation__content');
    return el?.innerText?.length || 0;
  });
  results.push({ test: 'C7 詳情有 interp-ai-gate 區塊', pass: gateInDetail >= 1, detail: `gateCount=${gateInDetail}` });
  results.push({ test: 'C8 詳情有靜態解讀文字', pass: detailInterp > 20, detail: `len=${detailInterp}` });

  await page.click('#closeHistory').catch(() => page.keyboard.press('Escape'));
  await page.waitForTimeout(400);

  // ╠══════════════════════════════════════════════════════════╣
  // D. 重整頁面後恢復（sessionStorage restore 路徑）
  // ╠══════════════════════════════════════════════════════════╣

  // 目前 sessionStorage 有 rate-limit 結果（超限的進行第四次）
  // 重整 → _restoreLastResult() 應顯示靜態解讀（而非 rate-limit UI）
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const d1Page = await page.evaluate(() => window.RuneApp?.ui?.currentPage);
  results.push({ test: 'D1 重整後自動恢復結果頁', pass: d1Page === 'resultPage', detail: d1Page });

  const d2Interp = await page.evaluate(() => {
    const el = document.getElementById('interpretationContent');
    const html = el?.innerHTML || '';
    return {
      len: el?.innerText?.length || 0,
      hasRateLimit: html.includes('rate-limit') || html.includes('額度'),
      hasStatic: !html.includes('稼候片刻') && (el?.innerText?.length || 0) > 30
    };
  });
  // D2：重整後應顯示統一 AI 閘隕區塊
  const hasAiGate = await page.evaluate(() => !!document.querySelector('.interp-ai-gate'));
  results.push({ test: 'D2 重整後 interp-ai-gate 區塊保留',
    pass: hasAiGate,
    detail: `len=${d2Interp.len} hasAiGate=${hasAiGate}` });
  results.push({ test: 'D3 重整後解讀內容 >30 字',
    pass: d2Interp.len > 30, detail: `len=${d2Interp.len}` });

  // 驗 AI 正常占卜重整
  await page.evaluate(() => {
    // 重設 sessionStorage 為正常 AI 解讀
    sessionStorage.setItem('rune_last_result', JSON.stringify({
      type: 'four-runes', question: '重整測試', category: 'general',
      selectedRunes: [
        { name:'Fehu',    symbol:'ᚠ', chineseName:'財富', isReversed:false, position:'top'    },
        { name:'Hagalaz', symbol:'ᚺ', chineseName:'冰雹', isReversed:true,  position:'left'   },
        { name:'Tiwaz',   symbol:'ᛏ', chineseName:'戰神', isReversed:false, position:'center' },
        { name:'Berkano', symbol:'ᛒ', chineseName:'樺樹', isReversed:false, position:'right'  }
      ],
      interpretation: '<p><strong>測試 AI 解讀</strong>：正常十五字以上的解讀內容。</p>',
      isStaticInterp: false
    }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);

  const d4Interp = await page.evaluate(() => {
    const el = document.getElementById('interpretationContent');
    return el?.innerText?.length || 0;
  });
  results.push({ test: 'D4 AI 解讀重整後正常顯示', pass: d4Interp > 10, detail: `len=${d4Interp}` });

  // ╠══════════════════════════════════════════════════════════╣
  // 彙總
  // ╠══════════════════════════════════════════════════════════╣
  const failed = results.filter(r => !r.pass);
  return {
    pass: failed.length === 0,
    summary: `${results.length - failed.length}/${results.length} passed`,
    failed: failed.map(r => `${r.test}${r.detail ? ' (' + r.detail + ')' : ''}`),
    jsErrors: errors.length,
    results
  };
}
