async (page) => {
  const SHOT = 'D:/HAN/web/rune-divination/screenshots/';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await page.goto('http://localhost:8000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  await page.click('#startBtn');
  await page.waitForSelector('#resultPage:not(.page--hidden)', { timeout: 15000 });
  await page.waitForTimeout(1500);

  await page.screenshot({ path: SHOT + 'modal-00-result.png' });

  // 點第一張符石 canvas（.result-rune-card__canvas）
  await page.locator('#selectedRunes .result-rune-card__canvas').first().click();
  await page.waitForTimeout(700);

  await page.screenshot({ path: SHOT + 'modal-01-first.png' });

  // 點第二張（逆位效果可能不同）
  await page.locator('#runeMeaningNext').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: SHOT + 'modal-02-second.png' });

  // 讀 modal 實際 CSS
  const info = await page.evaluate(() => {
    const modal = document.getElementById('runeMeaningModal');
    const body  = document.getElementById('runeMeaningBody');
    const pos   = body?.querySelector('.rune-meaning__pos');
    const orient = body?.querySelector('.rune-meaning__orient');
    const tags  = Array.from(body?.querySelectorAll('.rune-meaning__tag') || []);

    const cs = el => el ? { ...getComputedStyle(el) } : null;
    return {
      modalHeight:  modal?.getBoundingClientRect().height,
      bodyScrollH:  body?.scrollHeight,
      bodyClientH:  body?.clientHeight,
      posStyle: pos ? {
        text: pos.textContent.trim(),
        bg: getComputedStyle(pos).backgroundColor,
        borderRadius: getComputedStyle(pos).borderRadius,
        padding: getComputedStyle(pos).padding,
        fontSize: getComputedStyle(pos).fontSize,
      } : null,
      orientStyle: orient ? {
        text: orient.textContent.trim(),
        bg: getComputedStyle(orient).backgroundColor,
        color: getComputedStyle(orient).color,
        className: orient.className,
      } : null,
      tagCount: tags.length,
      tagStyle: tags[0] ? {
        bg: getComputedStyle(tags[0]).backgroundColor,
        border: getComputedStyle(tags[0]).border,
        borderRadius: getComputedStyle(tags[0]).borderRadius,
        padding: getComputedStyle(tags[0]).padding,
      } : null,
    };
  });

  return info;
}
