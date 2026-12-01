// 確認本機 root base 能載入 Web App Manifest 與其圖示，不再請求 /rune/site.webmanifest。
// 跑法：node pool-run.mjs tests/verify-manifest-fetch.mjs
async (page) => {
  const PORT = 'http://localhost:8013';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  const result = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    const manifestUrl = link.href;
    const response = await fetch(manifestUrl, { cache: 'no-store' });
    const manifest = await response.json();
    const icons = await Promise.all(manifest.icons.map(async icon => {
      const url = new URL(icon.src, manifestUrl).href;
      const iconResponse = await fetch(url, { cache: 'no-store' });
      return { url, status: iconResponse.status };
    }));
    return {
      manifestUrl,
      manifestStatus: response.status,
      startUrl: manifest.start_url,
      scope: manifest.scope,
      icons
    };
  });

  const results = [
    {
      test: '本機 manifest 使用 root 下的相對 URL 並回應 200',
      pass: result.manifestUrl === PORT + '/site.webmanifest' && result.manifestStatus === 200,
      detail: JSON.stringify({ url: result.manifestUrl, status: result.manifestStatus })
    },
    {
      test: 'Manifest 圖示皆可正常載入',
      pass: result.icons.length > 0 && result.icons.every(icon => icon.status === 200),
      detail: JSON.stringify(result.icons)
    },
    {
      test: '啟動路徑與 scope 使用相對位置',
      pass: result.startUrl === './' && result.scope === './',
      detail: JSON.stringify({ startUrl: result.startUrl, scope: result.scope })
    }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
