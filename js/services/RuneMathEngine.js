/**
 * RuneMathEngine — 四石陣數學通譯引擎（瀏覽器版，v2）
 * 移植自 rune-math-toolkit/rune-math-engine.js
 *
 * 依賴：window.RUNES_DATA（由 runes-data.js 注入）
 * 輸出：buildMathDraft(spread, id?) → 結構化草稿字串
 *   spread 格式：{ overall: {id, orientation}, past: {...}, present: {...}, future: {...} }
 *   id: 1~25（同 RUNES_DATA）；orientation: 'upright' | 'reversed'
 *
 * 使用方式：
 *   const draft = RuneMathEngine.buildMathDraft(spread);
 *   // draft = 結構化草稿，可直接顯示或送交 AI 潤飾
 */
// rune-math-engine.js (v2)
// 四石陣客觀數學通譯引擎（完整校正版 + 6 盞燈文采通識公式）
// 輸出結構化通譯草稿，供小型 AI（如 Ollama / Gemini Flash-Lite）即時潤飾成 350~480 字散文。

// RUNES_DATA 由 index.html 的 runes-data.js 注入 window.RUNES_DATA

/**
 * 25 顆符石多維度向量表
 * - e: 元素（火、冰、風、土、水）
 * - domain: 作用層面（現實物質、外在環境、內在心境）
 * - aett: 艾特分組（1: 物質基礎 / 2: 考驗轉化 / 3: 人際精神 / 0: 空白奇點）
 * - upState / revState: 中性動能狀態（避免主觀好壞扁平化）
 * - upVal / revVal: 動能展開度（+2 高度展開 / +1 穩定推進 / 0 中性 / -1 內斂受限 / -2 劇烈衝擊或收縮）
 */
const RUNE_VECTORS = {
  1:  { e: '土', domain: '現實物質', aett: 1, upState: '資源擴張與流動',     revState: '資源收縮與重新盤點', upVal:  2, revVal: -2 }, // Fehu 財富
  2:  { e: '火', domain: '現實物質', aett: 1, upState: '原始動能爆發',       revState: '能量耗損需休養',     upVal:  2, revVal: -2 }, // Uruz 野牛
  3:  { e: '火', domain: '外在環境', aett: 1, upState: '主動防禦與破局',     revState: '外在阻礙需暫緩',     upVal:  1, revVal: -2 }, // Thurisaz 巨人
  4:  { e: '風', domain: '內在心境', aett: 1, upState: '清晰溝通與啟發',     revState: '訊息失焦與誤解',     upVal:  2, revVal: -1 }, // Ansuz 神諭
  5:  { e: '風', domain: '外在環境', aett: 1, upState: '順勢推進與移動',     revState: '節奏受阻需改道',     upVal:  2, revVal: -1 }, // Raidho 旅程
  6:  { e: '火', domain: '內在心境', aett: 1, upState: '靈感點燃與看清',     revState: '創意枯竭與迷惘',     upVal:  2, revVal: -1 }, // Kenaz 火炬
  7:  { e: '風', domain: '外在環境', aett: 1, upState: '互惠平衡與連結',     revState: null,                 upVal:  2, revVal: null }, // Gebo 禮物
  8:  { e: '水', domain: '內在心境', aett: 1, upState: '和諧滿足與喜悅',     revState: '滿足感延遲需調整',   upVal:  2, revVal: -1 }, // Wunjo 喜悅
  9:  { e: '冰', domain: '外在環境', aett: 2, upState: '突發衝擊與強制清理', revState: null,                 upVal: -2, revVal: null }, // Hagalaz 冰雹
  10: { e: '冰', domain: '現實物質', aett: 2, upState: '現實限制與耐力考驗', revState: null,                 upVal: -1, revVal: null }, // Nauthiz 需求
  11: { e: '冰', domain: '內在心境', aett: 2, upState: '靜止封存與等待',     revState: null,                 upVal: -1, revVal: null }, // Isa 冰
  12: { e: '土', domain: '現實物質', aett: 2, upState: '順時收穫與因果循環', revState: null,                 upVal:  2, revVal: null }, // Jera 收穫
  13: { e: '土', domain: '內在心境', aett: 2, upState: '深層韌性與穿越考驗', revState: null,                 upVal:  1, revVal: null }, // Eihwaz 紫杉
  14: { e: '水', domain: '外在環境', aett: 2, upState: '未知契機浮現',       revState: '突發變數與秘密揭露', upVal:  1, revVal: -1 }, // Perthro 命運
  15: { e: '風', domain: '外在環境', aett: 2, upState: '直覺守護與避險',     revState: '防線減弱需警覺',     upVal:  2, revVal: -1 }, // Algiz 麋鹿
  16: { e: '火', domain: '內在心境', aett: 2, upState: '光明展現與目標達成', revState: null,                 upVal:  2, revVal: null }, // Sowilo 太陽
  17: { e: '火', domain: '外在環境', aett: 3, upState: '果斷行動與承擔',     revState: '決心動搖需重整原則', upVal:  2, revVal: -1 }, // Tiwaz 戰神
  18: { e: '土', domain: '現實物質', aett: 3, upState: '溫和滋養與新生',     revState: '成長停滯需自我照顧', upVal:  2, revVal: -1 }, // Berkano 樺樹
  19: { e: '風', domain: '外在環境', aett: 3, upState: '信任合作與加速',     revState: '步調不一需磨合',     upVal:  2, revVal: -1 }, // Ehwaz 馬
  20: { e: '風', domain: '內在心境', aett: 3, upState: '自我覺察與社群連結', revState: '內在疏離需重新定位', upVal:  1, revVal: -1 }, // Mannaz 人類
  21: { e: '水', domain: '內在心境', aett: 3, upState: '順應直覺與情感流動', revState: '情緒混亂需沉澱澄清', upVal:  1, revVal: -2 }, // Laguz 水
  22: { e: '土', domain: '現實物質', aett: 3, upState: '階段圓滿與潛能醞釀', revState: null,                 upVal:  2, revVal: null }, // Ingwaz 豐饒
  23: { e: '火', domain: '內在心境', aett: 3, upState: '意識覺醒與破曉轉化', revState: null,                 upVal:  2, revVal: null }, // Dagaz 黎明
  24: { e: '土', domain: '現實物質', aett: 3, upState: '穩固根基與傳承',     revState: '脫離舊框架另闢新路', upVal:  1, revVal: -1 }, // Othala 家園
  25: { e: '水', domain: '內在心境', aett: 0, upState: '全然未知與命運留白', revState: null,                 upVal:  0, revVal: null }, // Wyrd 空白
};

const ELEMENT_LINKS = {
  '冰->火': '冰遇火（破冰解凍、衝破停滯）',
  '火->冰': '火遇冰（強制降溫、動能受檢視）',
  '冰->冰': '雙冰疊加（從靜止升級為外力清理或深度考驗）',
  '火->火': '雙火疊加（動能加劇、快速推進或爆發）',
  '火->風': '火助風勢（行動帶動格局與溝通加速）',
  '風->火': '風助火勢（思維與外部訊息點燃行動力）',
  '水->土': '水潤大地（情感與直覺落地為實際成果）',
  '土->水': '土納水流（現實基礎開始牽動內在感受）',
  '土->火': '積累化火（過去累積的資源成為突破燃料）',
  '火->土': '熱情落地（衝勁轉化為務實盤點與建設）',
  '冰->土': '寒冬落土（經歷限制或劇變後，回歸現實資源整理）',
  '土->冰': '現實遇冷（原本穩固的基礎面臨暫停或考驗）',
  '冰->水': '融冰化水（僵局鬆動，轉為順應情緒與直覺）',
  '水->冰': '水結成冰（流動的情感或變數暫時凍結沉澱）',
  '風->土': '概念落地（想法與移動轉化為具體結果）',
  '土->風': '破土而出（從現有基礎出發，尋求新方向或合作）',
  '風->水': '風動水波（外部互動或想法激起內在情緒漣漪）',
  '水->風': '直覺化言（內在感受轉化為清晰的溝通與行動）',
  '風->冰': '疾風遇阻（推進節奏被迫放慢或停下反思）',
  '冰->風': '寒氣散去（停滯之後迎來新訊息與轉機）',
  '水->火': '水火激盪（感性直覺與強烈行動力產生張力）',
  '火->水': '熱度沉澱（強烈行動後轉向內在情緒消化）',
};

const NARRATIVE_STRATEGIES = [
  '破題型：先直接點出總體建議的核心轉化主題，再回頭拆解過去、當下與未來如何交織。',
  '順敘型：依循「過去根源 → 當下演變 → 未來走向」說完完整故事，最後以總體建議統合收尾。',
  '當下切入型：先描繪當下最直接的處境與張力，往前追溯過去成因，再往後展開未來趨勢與總體建議。',
];

const TONE_FILTERS = [
  '語氣沉穩溫厚，善用自然界意象隱喻能量轉換。',
  '語氣清晰俐落、富有心理洞察力，直指內在心境與外在現實的對比。',
  '語氣像一位誠懇的老朋友娓娓道來，不說教、不浮誇，著重陪伴與務實提醒。',
];

// ===== 6 盞燈文采通識公式設定 =====

// 燈 1：主光色溫（主意象錨定）— 依主導元素鎖定單一自然意象系統，防止畫面割裂
const IMAGERY_ANCHORS = {
  '火': '光影與溫度系（破曉、餘燼、升溫、照亮）；全文統一使用此意象，不可中途切換成水流、海洋或建築比喻。',
  '冰': '冬藏與解凍系（霜雪、凝結、破冰、回暖）；全文統一使用此意象，不可中途切換成航海、火焰或道路比喻。',
  '水': '潮汐與水流系（河道、漣漪、沉澱、清澈）；全文統一使用此意象，不可中途切換成建築、火焰或森林比喻。',
  '土': '土壤與耕作系（紮根、修剪、蓄積、收成）；全文統一使用此意象，不可中途切換成海洋、飛行或氣象比喻。',
  '風': '風向與視野系（雲霧、氣流、換氣、開闊）；全文統一使用此意象，不可中途切換成海洋、泥土或火焰比喻。',
};

// 燈 2：明暗景深（段落節奏控制）
const RHYTHM_GUIDE = '分三段撰寫：第一段約 80 字（2～3 句短句定調核心氛圍）→ 第二段約 200～240 字（長短句交錯，交代過去到未來的因果與反差）→ 第三段約 80～120 字（務實生活視角提醒＋金句收束）。';

// 燈 4：輪廓光（人稱與視角聚焦）
const PERSPECTIVE_GUIDE = '全程統一使用溫和的第二人稱「你」直接對話，不可中途抽離成客觀旁白（禁用「這組牌顯示…」、「人們往往…」）。';

// 燈 5：結尾聚光燈（對比金句公式）
const CLOSING_FORMULAS = [
  '否定對比型：最後一句請套用「真正重要的不是［A］，而是［B］」的句型收束全文。',
  '取捨對比型：最後一句請套用「與其執著於［A］，不如把力氣留給［B］」的句型收束全文。',
  '時間張力型：最後一句請套用「此刻的［A］，正是為了讓未來的［B］有落腳的空間」的句型收束全文。',
];

// 燈 6：遮光罩（去 AI 味負面詞彙黑名單）
const ANTI_AI_BLACKLIST = '嚴禁出現「總而言之、綜上所述、值得注意的是、這代表著、親愛的、這是一個…的時刻、加油、一切都會好起來、請記住」。';

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function resolveSlot(slot, positionLabel, positionKey) {
  // [guard] slot 必須是物件
  if (!slot || typeof slot !== 'object') {
    throw new Error(`${positionLabel} slot 無效（得到: ${JSON.stringify(slot)}）`);
  }
  const runeId = slot.id ?? slot.runeId;
  const data = RUNES_DATA.find(r => r.id === runeId);
  if (!data) throw new Error(`找不到符石 ID: ${runeId}`);
  const vec = RUNE_VECTORS[runeId];
  // [guard] vec 必須存在（RUNE_VECTORS 和 RUNES_DATA 应全對戇，但防御性保護）
  if (!vec) throw new Error(`RUNE_VECTORS 缺少 ID: ${runeId}`);
  const isReversible = data.reversible !== false;
  const isReversed = isReversible && slot.orientation === 'reversed';

  return {
    id: data.id,
    positionKey,
    positionLabel,
    name: `${data.chineseName}(${data.name})`,
    isReversible,
    isReversed,
    orientText: isReversed ? '逆位' : (isReversible ? '正位' : '無逆位'),
    // [guard] 無逆位符石的 reversed.short 可能無效，防御性回正位
    short: (isReversed && data.reversed?.short) ? data.reversed.short : data.upright.short,
    element: vec.e,
    domain: vec.domain,
    aett: vec.aett,
    // [guard] 無逆位符石的 revState/revVal 為 null，防御性回正位值
    state: (isReversed && vec.revState != null) ? vec.revState : vec.upState,
    val:   (isReversed && vec.revVal   != null) ? vec.revVal   : vec.upVal,
  };
}

/**
 * 支援兩種輸入格式：
 * 1) 物件格式：{ overall: {id, orientation}, past: {...}, present: {...}, future: {...} }
 * 2) 陣列格式（與 generate-gemini-batches.mjs 相容）：[{ position: 'overall', runeId: 1, orientation: 'upright' }, ...]
 */
function normalizeSpread(spread) {
  if (Array.isArray(spread)) {
    const byPos = {};
    for (const item of spread) {
      byPos[item.position] = { id: item.runeId ?? item.id, orientation: item.orientation };
    }
    return byPos;
  }
  return spread;
}

function getDominantElement(allSlots, overallSlot) {
  const counts = {};
  for (const s of allSlots) {
    counts[s.element] = (counts[s.element] || 0) + 1;
  }
  let bestEl = overallSlot.element;
  let bestCnt = counts[bestEl] || 0;
  for (const [el, cnt] of Object.entries(counts)) {
    if (cnt > bestCnt) {
      bestEl = el;
      bestCnt = cnt;
    }
  }
  return bestEl;
}

function buildMathDraft(rawSpread, spreadId = '') {
  // RUNES_DATA 透過全域 scope 取自 runes-data.js（讓 resolveSlot 的閉包正常讀取）
  if (!rawSpread || typeof rawSpread !== 'object') {
    throw new Error('buildMathDraft: rawSpread 必須為物件或陣列');
  }
  const spread = normalizeSpread(rawSpread);
  // [guard] 四個位置必須全有
  const REQUIRED = ['overall', 'past', 'present', 'future'];
  for (const key of REQUIRED) {
    if (!spread[key]) throw new Error(`buildMathDraft: 缺少 spread.${key}`);
  }
  const o = resolveSlot(spread.overall, '總體建議', 'overall');
  const p = resolveSlot(spread.past,    '過去影響', 'past');
  const c = resolveSlot(spread.present, '當下狀況', 'present');
  const f = resolveSlot(spread.future,  '未來趨勢', 'future');
  const all = [o, p, c, f];

  // 1. 命定指數（無逆位符石密度）
  const nonRevCount = all.filter(r => !r.isReversible).length;
  let destinyNote = '一般（個人選擇與外在環境影響各半）';
  if (nonRevCount >= 3) {
    destinyNote = `高（4 顆中有 ${nonRevCount} 顆無逆位符石，大環境與自然循環的推動力極強，宜順應與承接，切忌硬抗）`;
  } else if (nonRevCount === 0) {
    destinyNote = '低（全為可逆符石，局勢高度取決於個人的心態調整與主動選擇）';
  }

  // 2. 艾特（Aett）主題聚集
  const aettCounts = { 1: 0, 2: 0, 3: 0 };
  all.forEach(r => { if (r.aett > 0) aettCounts[r.aett] += 1; });
  let aettNote = '跨領域分布（同時涵蓋外在環境、現實資源與內在心境）';
  if (aettCounts[1] >= 3) aettNote = '高度聚焦「第一組（物質與基礎）」：核心課題圍繞現實資源、行動力與生活根基。';
  else if (aettCounts[2] >= 3) aettNote = '高度聚焦「第二組（考驗與轉化）」：核心課題不在外在得失，而在面對衝擊與內在重塑。';
  else if (aettCounts[3] >= 3) aettNote = '高度聚焦「第三組（人際與精神）」：核心課題圍繞自我覺察、關係合作與階段性昇華。';

  // 3. 極端分布與「唯一異類」焦點偵測
  const revRunes = all.filter(r => r.isReversed);
  const upRunes = all.filter(r => !r.isReversed);
  let focusNote = '正逆交錯，屬於多面向並進的複合局勢。';
  let outlier = null;

  if (revRunes.length === 0) {
    focusNote = '全數正向展開（無逆位），能量流動直接，需留意各符石本身的考驗性質（如冰、冰雹）。';
  } else if (revRunes.length === 4) {
    focusNote = '全數逆位，整體處於高度內化、全面停機檢修與重新校準的時期。';
  } else if (revRunes.length === 1) {
    outlier = revRunes[0];
    focusNote = `「唯一破口」落在【${outlier.positionLabel}：${outlier.name} 逆位】，是整組牌最需要留意的風險與調整重心。`;
  } else if (upRunes.length === 1) {
    outlier = upRunes[0];
    focusNote = `「唯一生機」落在【${outlier.positionLabel}：${outlier.name}】，是全盤受阻中的核心突破點與依靠。`;
  }

  // 4. 總體 vs. 核心張力點（經 194 萬筆全空間校正的 4 級張力分層）
  const timeline = [p, c, f];
  const targetForContrast = (outlier && outlier.positionKey !== 'overall')
    ? outlier
    : timeline.reduce((max, cur) => (Math.abs(o.val - cur.val) > Math.abs(o.val - max.val) ? cur : max), c);

  const tensionGap = Math.abs(o.val - targetForContrast.val);
  const domainContrast = o.domain !== targetForContrast.domain
    ? `（呈現「${o.domain}」與「${targetForContrast.domain}」的明顯分層）`
    : '';

  let tensionNote = `方向一致（總體建議與${targetForContrast.positionLabel}步調協調，順勢推進即可）。`;
  if (tensionGap >= 4) {
    tensionNote = `極高張力矛盾：總體建議是【${o.name}（${o.state}）】，但${targetForContrast.positionLabel}卻出現【${targetForContrast.name}（${targetForContrast.state}）】${domainContrast}。請務必剖析「即使方向轉好／受阻，不同層面並不會自動同步」的深層提醒。`;
  } else if (tensionGap === 3) {
    tensionNote = `明顯反差張力：總體建議指向【${o.name}（${o.state}）】，而${targetForContrast.positionLabel}呈現【${targetForContrast.name}（${targetForContrast.state}）】${domainContrast}，建議點出兩者如何互補與調整節奏。`;
  } else if (tensionGap === 2) {
    tensionNote = `中度張力：總體的「${o.domain}」與${targetForContrast.positionLabel}的「${targetForContrast.domain}」需要微調平衡。`;
  }

  // 5. 首尾呼應（Past ↔ Future）
  let echoNote = '';
  if (Math.sign(p.val) === Math.sign(f.val) && Math.sign(p.val) !== 0 && Math.sign(c.val) !== Math.sign(p.val)) {
    echoNote = '\n- 首尾呼應：過去與未來基調相近，當下的波動屬於「暫時性擾動或繞路」，最終仍會回歸主軸。';
  }

  // 6. 奇點符石（Wyrd 空白）覆寫
  const wyrdSlot = all.find(r => r.id === 25);
  let wyrdNote = '';
  if (wyrdSlot) {
    const wyrdMap = {
      overall: '總體出現「空白符石」，提醒放下過度控制與執念，允許生命留白。',
      past:    '過去出現「空白符石」，代表成因難以完全追溯或源自不可控的命運安排。',
      present: '當下出現「空白符石」，處於高度不確定的空白期，先靜觀其變而非急著下定論。',
      future:  '未來出現「空白符石」，結局尚未定型、充滿無限變數，切勿給出具體預測。',
    };
    wyrdNote = `\n- 奇點提醒：${wyrdMap[wyrdSlot.positionKey]}`;
  }

  // 7. 元素互動與動態風格
  const link1 = ELEMENT_LINKS[`${p.element}->${c.element}`] || `${p.element}轉${c.element}（自然延續）`;
  const link2 = ELEMENT_LINKS[`${c.element}->${f.element}`] || `${c.element}轉${f.element}（順勢演變）`;
  const seed = spreadId || `${o.id}-${p.id}-${c.id}-${f.id}-${o.orientText}-${p.orientText}-${c.orientText}-${f.orientText}`;
  const hash = simpleHash(seed);
  const strategy = NARRATIVE_STRATEGIES[hash % NARRATIVE_STRATEGIES.length];
  const tone = TONE_FILTERS[Math.floor(hash / 3) % TONE_FILTERS.length];

  // 8. 6 盞燈文采通識公式
  const dominantEl = getDominantElement(all, o);
  const imageryAnchor = IMAGERY_ANCHORS[dominantEl];
  const bufferGuide = (tensionGap >= 3 || revRunes.length >= 2)
    ? '在點出矛盾或阻力前，先給一句溫和的接納與緩衝（例如「這份卡關並不代表你做錯了什麼」），避免說教或下判決，把詮釋餘地留給對方。'
    : '保持開放與留白，用邀請覺察的溫和語氣（而非命令或鐵口直斷）呈現轉折，讓對方自然對號入座。';
  const closingFormula = CLOSING_FORMULAS[Math.floor(hash / 9) % CLOSING_FORMULAS.length];

  return `
【四石陣客觀結構分析】
- 命定指數：${destinyNote}
- 主題重心：${aettNote}
- 焦點偵測：${focusNote}
- 核心矛盾與分層：${tensionNote}${echoNote}${wyrdNote}
- 時間軸動能：${p.state}（過去） → ${c.state}（當下） → ${f.state}（未來）
- 元素流轉：過去→當下【${link1}】；當下→未來【${link2}】

【牌面素材】
- 過去影響：${p.name} [${p.orientText} / ${p.domain}] — ${p.short}
- 當下狀況：${c.name} [${c.orientText} / ${c.domain}] — ${c.short}
- 未來趨勢：${f.name} [${f.orientText} / ${f.domain}] — ${f.short}
- 總體建議：${o.name} [${o.orientText} / ${o.domain}] — ${o.short}

【敘事與文采公式（6 盞燈）】
- 敘事結構：${strategy}
- 語氣風格：${tone}
- 1. 主意象錨定（主光）：${imageryAnchor}
- 2. 段落節奏（景深）：${RHYTHM_GUIDE}
- 3. 情緒緩衝與留白（補光）：${bufferGuide}
- 4. 人稱與視角（輪廓光）：${PERSPECTIVE_GUIDE}
- 5. 結尾金句公式（聚光燈）：${closingFormula}
- 6. 去 AI 味黑名單（遮光罩）：${ANTI_AI_BLACKLIST}
`.trim();
}

window.RuneMathEngine = { buildMathDraft, RUNE_VECTORS };
