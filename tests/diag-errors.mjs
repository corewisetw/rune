async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  const consoleLogs = [];
  page.on('pageerror', e => errors.push({ msg: e.message, stack: e.stack?.split('\n').slice(0,3).join(' | ') }));
  page.on('console', m => { if (m.type() === 'error') consoleLogs.push(m.text()); });

  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // 試點開始按鈕，看會不會有更多錯誤
  await page.click('#startBtn').catch(() => {});
  await page.waitForTimeout(2000);

  // 試點圖鑑按鈕，看是否能開 modal
  const introResult = await page.evaluate(() => {
    const btn = document.getElementById('navIntroBtn');
    if (!btn) return { found: false };
    btn.click();
    const modal = document.getElementById('runeLibraryModal');
    return {
      found: true,
      modalDisplay: modal ? getComputedStyle(modal).display : 'no modal',
      modalClasses: modal ? modal.className : '',
    };
  });

  // 歷史 modal 的實際 ID
  const historyResult = await page.evaluate(() => {
    const btn = document.getElementById('navHistoryBtn');
    if (!btn) return { found: false };
    btn.click();
    // 找所有 modal
    const modals = Array.from(document.querySelectorAll('.modal, [class*="modal"], [id*="modal" i]'))
      .map(m => ({
        id: m.id,
        className: m.className.slice(0, 60),
        display: getComputedStyle(m).display,
      }));
    return { modals };
  });

  return {
    jsErrors: errors,
    consoleErrors: consoleLogs,
    introModal: introResult,
    historyModals: historyResult,
  };
}
