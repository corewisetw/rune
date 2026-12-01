// 驗證逆位仍由下往上揭牌，且結果牌面在結果頁開啟前已載入。
// 跑法：node pool-run.mjs tests/verify-reversed-flip-preload.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  const errors = [];
  const finishedRuneRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfinished', request => {
    if (request.url().includes('/assets/stones/rune-')) {
      finishedRuneRequests.push({ url: request.url(), at: Date.now() });
    }
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  // 用紅色牌面與藍色牌背取樣，確認逆位參數不會把揭牌方向反轉。
  const revealDirection = await page.evaluate(async () => {
    const makeImage = async color => {
      const source = document.createElement('canvas');
      source.width = 100;
      source.height = 150;
      const sourceContext = source.getContext('2d');
      sourceContext.fillStyle = color;
      sourceContext.fillRect(0, 0, source.width, source.height);
      const image = new Image();
      image.src = source.toDataURL();
      await image.decode();
      return image;
    };

    const [backImage, frontImage] = await Promise.all([
      makeImage('#0000ff'),
      makeImage('#ff0000')
    ]);
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 150;
    const effect = new CardGoldenRiseCanvas({
      canvas,
      backImage,
      frontImage,
      isReversed: true,
      duration: 900
    });
    effect.flip();
    await new Promise(resolve => setTimeout(resolve, 220));

    const context = canvas.getContext('2d');
    const top = context.getImageData(50, 10, 1, 1).data;
    const bottom = context.getImageData(50, 148, 1, 1).data;
    cancelAnimationFrame(effect.rafId);
    return {
      topIsBack: top[2] > top[0],
      bottomIsFront: bottom[0] > bottom[2],
      top: Array.from(top),
      bottom: Array.from(bottom)
    };
  });

  // 固定抽到的符石全部為逆位，驗證實際結果卡也走逆位路徑。
  await page.evaluate(() => {
    RuneCard.prototype.randomizeOrientation = function () {
      this.isReversed = true;
      return this;
    };
  });

  await page.click('#startBtn');
  await page.waitForFunction(
    () => document.querySelector('#resultPage') &&
      getComputedStyle(document.querySelector('#resultPage')).display !== 'none',
    { timeout: 20000 }
  );
  const resultOpenedAt = Date.now();

  const frontUrls = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot'))
      .map(slot => window.runeStoneAssets.getFrontUrl(slot.dataset.runeId))
      .map(url => new URL(url, document.baseURI).href)
  );
  const allFrontAssetsLoadedBeforeOpen = frontUrls.length === 4 && frontUrls.every(url =>
    finishedRuneRequests.some(request => request.url === url && request.at <= resultOpenedAt)
  );
  await page.waitForFunction(
    () => document.querySelectorAll('#selectedRunes .rune-card-slot--flipped').length === 4,
    { timeout: 12000 }
  );
  const cardState = await page.evaluate(() => {
    const slots = Array.from(document.querySelectorAll('#selectedRunes .rune-card-slot'));
    const stones = slots.map(slot => slot.querySelector('.rune-card-stone'));
    return {
      slots: slots.length,
      canvases: document.querySelectorAll('#selectedRunes .rune-card-slot__canvas').length,
      allReversed: slots.every(slot => slot.dataset.reversed === '1'),
      reversedImagesMatch: slots.every((slot, index) =>
        stones[index] && stones[index].classList.contains('is-reversed') === (slot.dataset.reversed === '1')
      ),
      imagesLoaded: stones.every(image => image.complete && image.naturalWidth > 0)
    };
  });

  const results = [
    { test: '逆位翻牌仍從底部往上揭', pass: revealDirection.topIsBack && revealDirection.bottomIsFront, detail: JSON.stringify(revealDirection) },
    { test: '4 張牌面在結果頁開啟前已載入', pass: allFrontAssetsLoadedBeforeOpen, detail: JSON.stringify({ frontUrls, finishedRuneRequests }) },
    { test: '4 張逆位卡翻完且牌面圖片已解碼', pass: cardState.slots === 4 && cardState.canvases === 4 && cardState.allReversed && cardState.reversedImagesMatch && cardState.imagesLoaded, detail: JSON.stringify(cardState) },
    { test: '沒有 JavaScript 執行錯誤', pass: errors.length === 0, detail: errors.join('; ') }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
