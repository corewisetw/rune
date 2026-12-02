// 確認 browser lazy-loader 載入守門，AI 連續兩次違規後必定回到本機演算法文案。
async (page) => {
  const PORT = 'http://localhost:8019';
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(PORT + '/', { waitUntil: 'domcontentloaded' });

  const result = await page.evaluate(async () => {
    await app._ensureAIServices();
    let calls = 0;
    let retryPromptSent = false;
    window.fetch = async (_url, options) => {
      calls += 1;
      const body = JSON.parse(options.body);
      if (calls === 2) retryPromptSent = body.draft.includes('本次輸出未通過機械檢查');
      return {
        ok: true,
        json: async () => ({ success: true, interpretation: '我們從客觀結構中看見答案。' }),
      };
    };

    const interpreter = new AIInterpreter('https://mock-api.invalid');
    interpreter._buildMathDraft = () => 'test math draft';
    const session = {
      selectedRunes: [
        { chineseName: '財富', keywords: ['財富', '成功'] },
        { chineseName: '冰雹', keywords: ['破壞', '改變'] },
        { chineseName: '戰神', keywords: ['勇氣', '力量'] },
        { chineseName: '樺樹', keywords: ['成長', '新生'] },
      ],
    };
    const html = await interpreter.getMathInterpretation(session);
    const text = html.replace(/<[^>]+>/g, '');
    return {
      calls,
      retryPromptSent,
      paragraphCount: (html.match(/<p>/g) || []).length,
      hasFallbackKeywords: ['財富', '破壞', '勇氣', '成長'].every(term => text.includes(term)),
      leakedSystemWord: text.includes('客觀結構') || text.includes('我們'),
    };
  });

  return {
    ...result,
    pass: result.calls === 2 && result.retryPromptSent && result.paragraphCount === 3
      && result.hasFallbackKeywords && !result.leakedSystemWord,
  };
}
