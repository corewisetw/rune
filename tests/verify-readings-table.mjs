async (page) => {
  const PORT = 'http://localhost:8000';
  const SHOT = 'D:/HAN/web/rune-divination/tests/shots/';

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  // 1. 確認 rune-readings.json 可以正常載入
  const jsonRes = await page.goto(PORT + '/rune-readings.json');
  const ok1 = jsonRes.status() === 200;

  const json = await page.evaluate(() =>
    fetch('/rune-readings.json').then(r => r.json()).catch(() => null)
  );

  const ok2 = !!(json && Object.keys(json).length === 25);
  const ok3 = !!(json && json.fehu && json.fehu.upright && json.fehu.upright.guidance && json.fehu.upright.guidance.length > 10);
  const ok4 = !!(json && json.gebo && !json.gebo.reversed);
  const ok5 = !!(json && json.fehu && json.fehu.reversed && json.fehu.reversed.past && json.fehu.reversed.past.length > 10);

  // 2. 跑目前的四石陣自動抽牌流程，確認查表解讀出現
  await page.goto(PORT + '/');
  await page.evaluate(() => {
    localStorage.removeItem('rune_quota');
    sessionStorage.removeItem('rune_last_result');
  });
  await page.waitForSelector('#startBtn', { timeout: 5000 });
  const noReverseOrientation = await page.evaluate(() => {
    return RUNES_DATA.filter(r => r.reversible === false).every(data => {
      const card = new RuneCard(data);
      return !card.setOrientation(true).isReversed && !card.randomizeOrientation().isReversed;
    });
  });
  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(4000);

  const diagnostics = await page.evaluate(() => {
    const selectors = ['#interpretationContent', '.interpretation__content', '.interpretation-content', '.result-interpretation', '#interpretationText', '.reading-text'];
    let text = '';
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.innerText && el.innerText.length > 10) { text = el.innerText; break; }
    }
    const interpreter = window.RuneApp?.interpreter;
    return {
      text,
      cacheLoaded: !!interpreter?._readingsCache,
      selected: window.RuneApp?.currentSession?.selectedRunes?.map(r => ({ name: r.name, reversed: r.isReversed, position: r.position })),
      status: window.RuneApp?.currentSession?.status,
      error: text.includes('額度已用完')
    };
  });
  const interpretationText = diagnostics.text;

  const ok6 = interpretationText.length > 20;
  const ok7 = !interpretationText.includes('undefined') && !interpretationText.includes('null');

  await page.screenshot({ path: SHOT + 'readings-table-result.png', fullPage: false });

  return {
    'rune-readings.json 狀態200': ok1,
    '25顆符文全部存在': ok2,
    'fehu upright guidance有文字': ok3,
    'gebo無逆位key': ok4,
    'fehu reversed past有文字': ok5,
    '10顆無逆位符石不會被設成逆位': noReverseOrientation,
    '占卜結果有解讀文字': ok6,
    '解讀不含undefined': ok7,
    pass: ok1 && ok2 && ok3 && ok4 && ok5 && noReverseOrientation && ok6 && ok7,
    interpretationPreview: interpretationText.slice(0, 120),
    diagnostics
  }
}
