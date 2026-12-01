// 確認本次占卜符石正/逆位標籤無邊框，且正位採指定藍紫底色。
// 跑法：node pool-run.mjs tests/verify-rune-meaning-orient-style.mjs
async (page) => {
  const PORT = 'http://localhost:8012';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'networkidle' });

  const styles = await page.evaluate(() => {
    const variants = [
      ['upright', 'rune-meaning__orient rune-meaning__orient--upright'],
      ['reversed', 'rune-meaning__orient rune-meaning__orient--reversed']
    ];
    return variants.map(([name, className]) => {
      const element = document.createElement('span');
      element.className = className;
      document.body.appendChild(element);
      const style = getComputedStyle(element);
      const result = {
        name,
        background: style.backgroundColor,
        color: style.color,
        borderTopStyle: style.borderTopStyle,
        borderTopWidth: style.borderTopWidth,
        borderRightStyle: style.borderRightStyle,
        borderRightWidth: style.borderRightWidth,
        borderBottomStyle: style.borderBottomStyle,
        borderBottomWidth: style.borderBottomWidth,
        borderLeftStyle: style.borderLeftStyle,
        borderLeftWidth: style.borderLeftWidth
      };
      element.remove();
      return result;
    });
  });

  const noBorder = style =>
    ['Top', 'Right', 'Bottom', 'Left'].every(side =>
      style[`border${side}Style`] === 'none' && style[`border${side}Width`] === '0px'
    );
  const results = [
    {
      test: '正位背景與文字顏色正確且無邊框',
      pass: styles[0].background === 'rgba(89, 99, 165, 0.27)' &&
        styles[0].color === 'rgb(171, 204, 243)' && noBorder(styles[0]),
      detail: JSON.stringify(styles[0])
    },
    {
      test: '逆位保留原底色且無邊框',
      pass: styles[1].background === 'rgba(255, 255, 255, 0.05)' && noBorder(styles[1]),
      detail: JSON.stringify(styles[1])
    }
  ];

  return {
    pass: results.every(result => result.pass),
    summary: `${results.filter(result => result.pass).length}/${results.length} passed`,
    results
  };
}
