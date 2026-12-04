/**
 * ImmersiveController — v3 沉浸式流程狀態機（完整版）
 *
 * 流程：
 *   IDLE → click → 150ms 黑幕 → 播 video-a（one-shot，播完才轉場）
 *     └─ video.ended → 心已如止水（先）→ 抬頭便是整片星空（延遲）→ 石頭落下
 *   選滿 3 顆 → 800ms → 整體石頭 → reveal → 結果頁 stagger
 */
const V3_LANGUAGE_COPY = {
  'zh-TW': {
    selectorLabel: '選擇語言', start: '開始占卜', calm: '心已如止水', stars: '抬頭便是整片星空',
    hint: '伸手，抓住屬於你的石頭', past: '過去', present: '現在', future: '未來', overall: '整體',
    upright: '正位', reversed: '逆位',
  },
  en: {
    selectorLabel: 'Select language', start: 'Begin Divination', calm: 'Find stillness within',
    stars: 'Look up to a sky of stars', hint: 'Reach out and choose your stones', past: 'Past',
    present: 'Present', future: 'Future', overall: 'Overall', upright: 'Upright', reversed: 'Reversed',
  },
  ja: {
    selectorLabel: '言語を選択', start: '占いを始める', calm: '心を静めて',
    stars: '見上げれば、満天の星空', hint: '手を伸ばし、石を選んでください', past: '過去',
    present: '現在', future: '未来', overall: '総合', upright: '正位置', reversed: '逆位置',
  },
};

class ImmersiveController {
  constructor() {
    this.$shell       = document.getElementById('v3-shell');
    this.$idle        = document.getElementById('v3-idle');
    // v3-entry-overlay / v3-ripple-cvs 已在 index.html 移除（IDLE 改為純CSS浮框）
    this.$starfieldTxt= document.getElementById('v3-starfield-text');
    this.$stones      = document.getElementById('v3-stones');
    this.$vidW        = document.getElementById('v3-vid-water');
    this.$fade        = document.getElementById('v3-fade');
    this.$bgMed       = document.getElementById('v3-bg-med');
    this.$starCvs     = document.getElementById('v3-star-cvs');
    this.$stoneCvs    = document.getElementById('v3-stone-cvs');
    this.$hint        = document.getElementById('v3-hint');
    this.$counter     = document.getElementById('v3-counter');
    this.$count       = document.getElementById('v3-count');
    this.$picked      = document.getElementById('v3-picked');
    this.$startBtn    = document.getElementById('v3-start-btn');
    this.$languageSelect = document.getElementById('v3-language-select');
    // v3-question-input 已移除（問題輸入欄在新版 IDLE 不再顯示）

    this.state    = 'IDLE';
    this._app     = null;
    this._stoneFx = null;
    this._starFx  = null;

    // 追蹤用戶選的 rune ID（3個）、方向及系統選的
    this._selectedRuneIds     = [null, null, null];
    this._selectedRuneOrients = [null, null, null]; // true=正位, false=逆位
    this._systemRuneId        = null;

    // Shell 一開就顯示，IDLE stage 已在 HTML 設定 v3-stage--active（純CSS浮框）

    this._initLanguageSelector();

    // 綁定 IDLE 按鈕
    this.$startBtn.addEventListener('click', (e) => this._onStart(e));
    this.$startBtn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._onStart(e); }
    });
  }

  attachApp(app) {
    this._app = app;
    // 「再次占卜」 返回 IDLE
    document.getElementById('newDivinationBtn')
      ?.addEventListener('click', e => {
        e.stopImmediatePropagation();
        this.reset();
      }, { capture: true });
    // startBtn（首頁呼吸燈按鈕）：shell 永遠覆蓋 homepage，直接攔截讓 _onStart 處理
    // ※ v3 流程中 homepage 不再顯示，此綁定僅作保險攔截
    document.getElementById('startBtn')
      ?.addEventListener('click', e => e.stopImmediatePropagation(), { capture: true });
  }

  _initLanguageSelector() {
    if (!this.$languageSelect) return;
    const selected = typeof getSelectedLanguage === 'function' ? getSelectedLanguage() : 'zh-TW';
    this._applyLanguage(selected, false);
    this._onLanguageChange = () => this._applyLanguage(this.$languageSelect.value, true);
    this.$languageSelect.addEventListener('change', this._onLanguageChange);
  }

  _applyLanguage(language, persist = true) {
    const selected = V3_LANGUAGE_COPY[language] ? language : 'zh-TW';
    const copy = V3_LANGUAGE_COPY[selected];
    this.language = selected;
    if (persist && typeof setSelectedLanguage === 'function') setSelectedLanguage(selected);
    else if (typeof window !== 'undefined') window.runeLanguage = selected;

    document.documentElement.lang = selected === 'zh-TW' ? 'zh-Hant' : selected;
    if (this.$languageSelect) {
      this.$languageSelect.value = selected;
      this.$languageSelect.setAttribute('aria-label', copy.selectorLabel);
    }
    this.$startBtn?.setAttribute('aria-label', copy.start);
    document.querySelectorAll('[data-v3-text]').forEach(element => {
      const value = copy[element.dataset.v3Text];
      if (value) element.textContent = value;
    });
    document.querySelectorAll('[data-v3-alt]').forEach(element => {
      const value = copy[element.dataset.v3Alt];
      if (value) element.setAttribute('alt', value);
    });
  }

  /* ── Fade helpers ── */
  _fade(to, ms) {
    return new Promise(resolve => {
      this.$fade.style.transition = `opacity ${ms}ms linear`;
      this.$fade.classList.toggle('v3-fade--on', to >= 1);
      setTimeout(resolve, ms + 15);
    });
  }
  _fadeIn(ms = 150)  { return this._fade(1, ms); }
  _fadeOut(ms = 300) { return this._fade(0, ms); }

  /* ══════════════════════════════════════
     Step 1：點擊「開始占卜」
     150ms 黑幕 → 隱藏 IDLE → 播影片（one-shot）→ 星空轉場
     ══════════════════════════════════════ */
  async _onStart(evt) {
    if (this.state !== 'IDLE') return;
    if (!this._app) return;

    this.state = 'STARTING';
    if (this.$startBtn) this.$startBtn.disabled = true;

    // ── 同步段落內立即聲索 autoplay 權限（await 前必須先 play）
    this.$vidW.currentTime = 0;
    this.$vidW.play()
      .then(() => { this.$vidW.pause(); this.$vidW.currentTime = 0; })
      .catch(() => {});

    // ── 1. 黑幕淡入 150ms（瞬間切黑）
    await this._fadeIn(150);

    // ── 2. 隱藏 IDLE，影片就位
    this.$idle.classList.remove('v3-stage--active');
    this.$vidW.classList.add('v3-video--on');

    // ── 3. 黑幕淡出 300ms，露出影片
    await this._fadeOut(300);
    this.state = 'VIDEO_A';

    // ── 4. 播影片（one-shot，播完才轉場）
    try { await this.$vidW.play(); } catch (e) {
      console.warn('[v3] 影片播放失敗，跳入星空轉場', e);
      this._startStarfieldTransition();
      return;
    }

    // ── 5. 影片結束 → 星空轉場 → 石頭落下
    this.$vidW.addEventListener('ended', () => {
      if (this.state === 'VIDEO_A') this._startStarfieldTransition();
    }, { once: true });
  }

  /* ══════════════════════════════════════
     Step 1.5：星空轉場 — 心已如止水 → 抬頭便是整片星空
     移植自 code_artifact.html RIPPLE→STARRY 節奏
     ══════════════════════════════════════ */
  _startStarfieldTransition() {
    if (!['VIDEO_A', 'STARTING'].includes(this.state)) return;
    this.state = 'STARFIELD';

    // 隱藏影片
    try { this.$vidW.pause(); } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    // 清除石頭画布殊影（第二次占卜時舊內容可能殘留）
    if (this.$stoneCvs) {
      const ctx = this.$stoneCvs.getContext('2d');
      ctx?.clearRect(0, 0, this.$stoneCvs.width, this.$stoneCvs.height);
    }
    // stones stage 就位（但石頭尚未生成），IDLE 淡出
    this.$stones.classList.add('v3-stage--active');
    this.$idle.classList.remove('v3-stage--active');

    // StarfieldCanvas 以 opacity=0 啟動
    this._starFx?.destroy();
    this._starFx = new StarfieldCanvas(this.$starCvs);
    this._starFx.start(0);

    // 黑幕淡出，露出純黑星空背景（星星尚未亮）
    this._fadeOut(800).then(() => {

      const FADE_OUT = 'opacity 0.6s ease';
      const $main = this.$starfieldTxt?.querySelector('.v3-starfield-text__main');
      const $sub  = this.$starfieldTxt?.querySelector('.v3-starfield-text__sub');

      // 普通淡入
      const show = (el, cb) => {
        if (!el) return;
        el.style.transition = 'opacity 1.2s cubic-bezier(0.22,1,0.36,1)';
        el.style.opacity    = '1';
        if (cb) setTimeout(cb, 1200);
      };

      // 向上推移入场（對準「抬頭」的意涟）
      const showSlideUp = (el, cb) => {
        if (!el) return;
        // 先設定起始位置（停用 transition）
        el.style.transition = 'none';
        el.style.opacity    = '0';
        el.style.transform  = 'translateX(-50%) translateY(18px)'; // 輕微偏影
        // 下兩幀再啟動動畫，確保起始幀已 commit
        requestAnimationFrame(() => requestAnimationFrame(() => {
          el.style.transition = [
            'opacity 2.2s ease-out',               // 慕慣淡入
            'transform 2.5s cubic-bezier(0.16, 1, 0.3, 1)', // 緩慢滑入，無彈性
          ].join(', ');
          el.style.opacity   = '1';
          el.style.transform = 'translateX(-50%) translateY(0)';
          if (cb) setTimeout(cb, 2200); // 等 opacity 淡入完
        }));
      };

      const hide = (el, cb) => {
        if (!el) return;
        el.style.transition = FADE_OUT;
        el.style.opacity    = '0';
        if (cb) setTimeout(cb, 600);
      };

      // 「心已如止水」 淡入
      show($main);

      // 時序（相對此 .then 起點）
      //   t=0s    「心已如止水」 淡入 1.2s
      //   t=2.2s  「心已如止水」 淡出 0.6s
      //   t=2.8s  「抬頭」 緩慢推入 + 星空同步漸入 2s
      //   t=5.0s  「抬頭」 完全顯現，停留 1s
      //   t=6.0s  「抬頭」 淡出
      //   t=7.0s  石頭落下

      clearTimeout(this._starfieldTextTimer);
      this._starfieldTextTimer = setTimeout(() => {
        hide($main, () => {
          // 「抬頭」緩慢推入 「星空」同時漸入
          showSlideUp($sub);
          this._starFx?.fadeIn(2000);
        });
      }, 2200);

      // 「抬頭」停留 1s 後淡出（星空繼續在底層）
      //   2.2 + 0.6 + 2.2 + 1.0 = 6.0s
      setTimeout(() => hide($sub), 6000);

      // 石頭 7s 後落下
      setTimeout(() => {
        if (this.state === 'STARFIELD') {
          this.state = 'STONES_ENTER';
          this._startStonePhase();
        }
      }, 7000);
    });
  }

  /* Step 1.6 _startStonePhaseDuringVideo — @removed
   * 影片中途落石路徑已移除；現在永遠播完才轉場。
   * 保留空方法避免外部呼叫 (e.g. 測試) 噴錯。 */
  _startStonePhaseDuringVideo() {
    console.warn('[v3] _startStonePhaseDuringVideo 已廢棄，請用 _startStarfieldTransition()');  
  }

  /* ══════════════════════════════════════
     Step 2：石頭選取
     ══════════════════════════════════════ */
  _startStonePhase() {
    if (!['VIDEO_A', 'STONES_ENTER', 'STARTING', 'STARFIELD'].includes(this.state)) return;
    this.state = 'STONES';

    // 重置選取狀態
    this._selectedRuneIds    = [null, null, null];
    this._selectedRuneOrients = [null, null, null]; // true=正位, false=逆位
    this._systemRuneId        = null;

    // 石頭 stage 淡入（同時開始物理）
    // 若星空轉場已建立 starFx，沿用（已在 opacity 漸升中）；否則新建
    if (!this._starFx) {
      this._starFx = new StarfieldCanvas(this.$starCvs);
      this._starFx.start(1); // 直接 full opacity（fallback 路徑）
    }

    // 確保 stones stage 已在（星空轉場已 add，重複 add 無害）
    this.$idle.classList.remove('v3-stage--active');
    this.$stones.classList.add('v3-stage--active');

    this._stoneFx = new FallingStoneCanvas({
      canvas: this.$stoneCvs,
      backSrc: 'assets/images/rune-stones/front/rune-stone-back.webp', // 選石期全部顯示背面
      onSelect: (idx, imgSrc, pickX, pickY, isUpright) =>
        this._onStoneSelected(idx, imgSrc, pickX, pickY, isUpright),
    });
    this._stoneFx.start();

    // 綁定槽位點擊移除（clone 清舊 listener，避免第二次占卜累積）
    for (let i = 0; i < 3; i++) {
      const old = this.$picked.querySelector(`[data-slot="${i}"]`);
      if (!old) continue;
      const slot = old.cloneNode(true);
      old.replaceWith(slot);
      slot.addEventListener('click', () => {
        if (slot.classList.contains('v3-picked__item--filled')) {
          this._removeStone(i, slot);
        }
      });
    }

    // UI 文字延遲出現
    setTimeout(() => {
      this.$hint.classList.add('v3-hint--on');
      this.$counter.classList.add('v3-counter--on');
      this.$picked.classList.add('v3-picked--on');
    }, 800);
  }

  /* ── 石頭被點選（五個參數） ── */
  _onStoneSelected(idx, imgSrc, pickX, pickY, isUpright = true) {
    // 找第一個空槽（用 _selectedRuneIds 資料層，不依賴 DOM rAF 时残問題）
    let targetSlot = -1;
    for (let i = 0; i < 3; i++) {
      if (this._selectedRuneIds[i] === null || this._selectedRuneIds[i] === undefined) {
        targetSlot = i;
        break;
      }
    }
    if (targetSlot === -1) return;

    // 儲存 rune ID 和正逆位
    this._selectedRuneIds[targetSlot]     = this._extractRuneId(imgSrc) ?? (-(targetSlot + 1));
    this._selectedRuneOrients[targetSlot] = isUpright;

    // 同步更新 canvas 計數
    if (this._stoneFx && this._stoneFx._selected <= targetSlot) {
      this._stoneFx._selected = targetSlot + 1;
    }

    // 填充槽位：顯示背面石（卵牧期不暴露符石身份）
    const item = this.$picked.querySelector(`[data-slot="${targetSlot}"]`);
    if (item) {
      item.dataset.runeSrc = imgSrc; // 存真實符石路徑，供 _removeStone 解鎖用
      const img = item.querySelector('.v3-picked__img');
      if (img) {
        img.src = this._stoneFx?._backSrc || ImmersiveController.BACK_SRC;
        img.classList.remove('v3-img--reversed');
      }
      requestAnimationFrame(() => item.classList.add('v3-picked__item--filled'));
    }

    // 更新計數（用 _selectedRuneIds 算，不依賴 rAF 時點）
    const filled = this._selectedRuneIds.filter(v => v !== null).length;
    this.$count.textContent = filled;

    // 拾取特效（小金色光環）
    this._triggerPickEffect(pickX, pickY);

    // 3 顆都選完 → 500ms 後整體石頭感應
    if (filled >= 3) {
      this._stoneFx?._stopSpawn();
      setTimeout(() => this._revealSystemStone(), 800);  // 等待 800ms
    }
  }

  /* ── 移除槽位石頭（重選） ── */
  _removeStone(slotIdx, item) {
    // 1. 取真實符石路徑（img.src 是背面石 URL，不可用）
    const img = item.querySelector('.v3-picked__img');
    const oldSrc = item.dataset.runeSrc || '';
    delete item.dataset.runeSrc;

    // 2. 移除 filled 類別
    item.classList.remove('v3-picked__item--filled');

    // 3. 重置 ring 動畫（防止殘留動畫造成破圖）
    const ring = item.querySelector('.v3-picked__ring');
    if (ring) {
      ring.style.animation = 'none';
      void ring.offsetWidth; // force reflow
      ring.style.animation = '';
    }

    // 4. 清除圖片（removeAttribute 避免空字串進行網路請求造成破圖）
    if (img) {
      img.removeAttribute('src');
      img.classList.remove('v3-img--reversed'); // 清除逆位樣式
    }

    this._selectedRuneIds[slotIdx]    = null;
    if (this._selectedRuneOrients) this._selectedRuneOrients[slotIdx] = null;

    // 5. 解鎖此圖片，讓石頭可唘再出現
    if (this._stoneFx && oldSrc) {
      this._stoneFx._usedSrcs?.delete(oldSrc);
    }

    // 6. 恢復石頭 canvas 計數和生成
    if (this._stoneFx) {
      this._stoneFx._selected = Math.max(0, this._stoneFx._selected - 1);
      this._stoneFx.restartSpawn();
      this._stoneFx.canvas.style.cursor = 'default';
    }

    this.$count.textContent = this._stoneFx ? this._stoneFx._selected : 0;
  }

  /* ── 計算已填槽數 ── */
  _getFilledCount() {
    return [0,1,2].filter(i => {
      const el = this.$picked.querySelector(`[data-slot="${i}"]`);
      return el?.classList.contains('v3-picked__item--filled');
    }).length;
  }

  /* ── 從圖片路徑解析 rune ID ── */
  _extractRuneId(imgSrc) {
    if (!imgSrc) return null;
    const m = (imgSrc || '').match(/rune-(\d+)-/);
    return m ? parseInt(m[1], 10) : null;
  }

  /* ── 拾取特效：小金色光環（position:fixed） ── */
  _triggerPickEffect(canvasX, canvasY) {
    if (canvasX == null) return;
    const rect = this.$stoneCvs?.getBoundingClientRect();
    if (!rect) return;
    const ring = document.createElement('div');
    ring.className = 'v3-pick-ring';
    ring.style.left = `${rect.left + canvasX}px`;
    ring.style.top  = `${rect.top  + canvasY}px`;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 1300);
  }

  /* ══════════════════════════════════════
     整體（系統）石頭登場
     ══════════════════════════════════════ */
  _revealSystemStone() {
    if (this.state !== 'STONES') return;

    const slot3 = this.$picked.querySelector('[data-slot="3"]');
    if (!slot3) {
      setTimeout(() => this._startReveal(), 800);
      return;
    }

    slot3.classList.add('v3-picked__item--sensing');

    setTimeout(() => {
      // 從圖片池中排除已選的
      const pool = this._stoneFx?._imgPool || [];
      const usedIds = new Set(this._selectedRuneIds.filter(Boolean));
      const avail = pool.filter(img => {
        const id = this._extractRuneId(img.src);
        return id && !usedIds.has(id);
      });
      const pool2 = avail.length ? avail : pool;
      const rndImg = pool2[Math.floor(Math.random() * pool2.length)];

      if (rndImg) {
        this._systemRuneId = this._extractRuneId(rndImg.src);
        const img = slot3.querySelector('.v3-picked__img');
        // 整體槽位也顯示背面石
        if (img) img.src = this._stoneFx?._backSrc || ImmersiveController.BACK_SRC;
      }
      slot3.classList.remove('v3-picked__item--sensing');
      requestAnimationFrame(() => slot3.classList.add('v3-picked__item--filled'));

      setTimeout(() => this._startReveal(), 1200);
    }, 1200);
  }

  /* ══════════════════════════════════════
     Step 3：簡單淡出轉場
     ══════════════════════════════════════ */
  async _startReveal() {
    if (this.state !== 'STONES') return;
    this.state = 'REVEAL';

    this._stoneFx?.stop();
    this._starFx?.stop();
    this._setupSession();

    await this._fadeIn(500);

    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    try { this.$vidW.pause(); } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    await this._goToResult();
  }

  /* ══════════════════════════════════════
     建立 Session：用戶 3 顆 + 系統 1 顆
     ══════════════════════════════════════ */
  _setupSession() {
    const app = this._app;
    if (!app?.runesLibrary) return;

    app._isShuffling    = false;
    app._isInterpreting = false;
    app._preloadedRuneFronts?.clear();

    app.currentSession = new DivinationSession('four-runes', 'general');
    if (this._pendingQuestion) app.currentSession.setQuestion(this._pendingQuestion);

    // 用戶選的 3 顆（rune ID → RuneCard），保留選取時的正逆位
    const usedIds = new Set();
    const userRunes = this._selectedRuneIds.map((id, i) => {
      if (!id) return null;
      const rd = app.runesLibrary.find(r => r.id === id);
      if (!rd) return null;
      usedIds.add(id);
      const r = rd.clone();
      // 優先使用選石頭時記錄的方向；若沒有則隨機
      const isUpright = this._selectedRuneOrients?.[i];
      if (isUpright !== null && isUpright !== undefined) {
        r.setOrientation(!isUpright); // setOrientation(isReversed)
      } else {
        r.randomizeOrientation();
      }
      app._preloadRuneFront?.(r).catch(() => {});
      return r;
    });

    // 系統選的整體（排除用戶已選）
    if (this._systemRuneId) usedIds.add(this._systemRuneId);
    const remaining = secureShuffle(app.runesLibrary.filter(r => !usedIds.has(r.id)));
    const sysRd = this._systemRuneId
      ? app.runesLibrary.find(r => r.id === this._systemRuneId) ?? remaining[0]
      : remaining[0];
    const sysRune = sysRd?.clone();
    if (sysRune) {
      sysRune.randomizeOrientation();
      app._preloadRuneFront?.(sysRune).catch(() => {});
    }

    // 加入 session：過去、現在、未來、整體
    const allRunes = [...userRunes.slice(0, 3), sysRune].filter(Boolean);
    if (allRunes.length < 4) {
      // fallback：補充隨機石頭
      const extra = secureShuffle(remaining).slice(0, 4 - allRunes.length);
      extra.forEach(rd => {
        const r = rd.clone(); r.randomizeOrientation(); allRunes.push(r);
      });
    }
    allRunes.forEach(r => app.currentSession.addRune(r));

    // CSS 佈局 positions（十字用 top/left/center/right）
    // 整體(index 3) → top；過去(0) → left；現在(1) → center；未來(2) → right
    const CSS_POS = ['left', 'center', 'right', 'top'];
    CSS_POS.forEach((pos, i) => {
      if (app.currentSession.selectedRunes[i])
        app.currentSession.selectedRunes[i].position = pos;
    });

    console.log('[v3] session:', allRunes.map((r,i) =>
      `${['過去','現在','未來','整體'][i]}=${r.name}`).join(' / '));
  }

  /* ══════════════════════════════════════
     Step 4：進入結果頁
     ══════════════════════════════════════ */
  async _goToResult() {
    this.state = 'RESULT';

    document.getElementById('resultPage')?.classList.add('v3-result-ready');

    if (this._app) await this._app.showResult();

    this._renderResultStones();

    await this._fadeOut(800);

    this.$shell.style.transition    = 'opacity 0.9s ease';
    this.$shell.style.opacity       = '0';
    this.$shell.style.pointerEvents = 'none';

    setTimeout(() => { this.$shell.style.display = 'none'; }, 1100);
  }

  /* ══════════════════════════════════════
     結果頁：十字石頭圖案
     整體在上，過去左，現在中，未來右
     ══════════════════════════════════════ */
  _renderResultStones() {
    const session = this._app?.currentSession;
    if (!session?.selectedRunes?.length) return;

    const container = document.getElementById('selectedRunes');
    if (!container) return;

    container.innerHTML = '';
    container.className = 'v3-spread';

    // labels[i] 對應 session.selectedRunes[i]
    const copy = V3_LANGUAGE_COPY[this.language || 'zh-TW'];
    const LABELS = [copy.past, copy.present, copy.future, copy.overall];
    // grid-area 對應 CSS template
    const AREAS  = ['past', 'present', 'future', 'overall'];

    session.selectedRunes.forEach((rune, i) => {
      const label    = LABELS[i] || rune.position;
      const imgUrl   = window.runeStoneAssets?.getFrontUrl(rune) || '';
      const reversed = rune.isReversed === true;

      const item = document.createElement('div');
      item.className   = 'v3-spread__item';
      item.style.gridArea = AREAS[i] || '';
      item.innerHTML = `
        <div class="v3-spread__stone-wrap">
          <img class="v3-spread__stone-img${reversed ? ' v3-spread__stone-img--reversed' : ''}"
               src="${imgUrl}" alt="${rune.name}" loading="eager">
        </div>
        <div class="v3-spread__info">
          <span class="v3-spread__position">${label}</span>
          <span class="v3-spread__name">${rune.name}</span>
          <span class="v3-spread__orient">${reversed ? copy.reversed : copy.upright}</span>
        </div>`;

      item.addEventListener('click', () => {
        this._app?._showRuneMeaningFromResult?.(i);
      });

      container.appendChild(item);
    });
  }

  /* ══════════════════════════════════════
     再次占卜 → 重設回 IDLE
     ══════════════════════════════════════ */
  reset() {
    this.state = 'IDLE';

    this._stoneFx?.destroy();  this._stoneFx = null;
    this._starFx?.destroy();   this._starFx  = null;
    clearTimeout(this._starfieldTextTimer);
    this._selectedRuneIds     = [null, null, null];
    this._selectedRuneOrients  = [null, null, null];
    this._systemRuneId         = null;

    // IDLE 按鈕恢復可用

    // 完整重置影片狀態：load() 確保第二次 play() 能正常啟動
    try {
      this.$vidW.pause();
      this.$vidW.currentTime = 0;
      this.$vidW.load(); // 重置媒體狀態機，避免二次 play() 失敗
    } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    this.$stones.classList.remove('v3-stage--active');
    // 選滿三顆時 FallingStoneCanvas 會設 inline pointer-events:none；
    // reset 後重用同一個 canvas，必須清掉 inline 狀態，否則下一輪 CSS 無法恢復點擊。
    this.$stoneCvs.style.pointerEvents = '';
    this.$stoneCvs.style.cursor = '';
    this.$bgMed.classList.remove('v3-bg-med--on');
    this.$hint.classList.remove('v3-hint--on');
    this.$counter.classList.remove('v3-counter--on');
    this.$picked.classList.remove('v3-picked--on');

    if (this.$count) this.$count.textContent = '0';
    this.$picked.querySelectorAll('.v3-picked__item').forEach(el => {
      el.classList.remove('v3-picked__item--filled', 'v3-picked__item--sensing');
      const ring = el.querySelector('.v3-picked__ring');
      if (ring) { ring.style.animation = 'none'; void ring.offsetWidth; ring.style.animation = ''; }
      const img = el.querySelector('.v3-picked__img');
      if (img) img.removeAttribute('src');
    });

    // 星空文字重置（清除 JS 直接設定的 inline opacity）
    ['v3-starfield-text__main', 'v3-starfield-text__sub'].forEach(cls => {
      const el = this.$starfieldTxt?.querySelector('.' + cls);
      if (el) { el.style.transition = ''; el.style.opacity = ''; el.style.transform = ''; }
    });

    // 清除 v3-result-ready（第二次占卜結果頁卡片進場動畫再觸發）
    document.getElementById('resultPage')?.classList.remove('v3-result-ready');

    // ── Shell 留在原地，直接 fade 回 IDLE 第一幕
    // （shell 在 _goToResult 裡已淡出至 opacity:0 + display:none，這裡拉回來）
    this.$shell.style.display       = '';
    this.$shell.style.pointerEvents = '';
    this.$shell.style.transition    = 'none';
    this.$shell.style.opacity       = '0';    // 從透明開始
    void this.$shell.offsetWidth;             // force reflow，確保 transition:none 已生效

    // IDLE stage 就位（先讓內容 ready，再淡入）
    this.$idle.classList.add('v3-stage--active');
    if (this.$startBtn) this.$startBtn.disabled = false;

    // 下一幀：恢復 transition + 淡入 shell → 使用者看到 IDLE 第一幕
    requestAnimationFrame(() => {
      this.$shell.style.transition = 'opacity 0.6s ease';
      this.$shell.style.opacity    = '1';
    });

    if (this._app) {
      this._app._isShuffling           = false;
      this._app._isInterpreting        = false;
      this._app._aiInterpretationRunId += 1;
      this._app._aiInterpretationAbortController?.abort();
      this._app._aiInterpretationAbortController = null;
    }

    console.log('[v3] 重設回 IDLE');
  }

  destroy() {
    this.$languageSelect?.removeEventListener('change', this._onLanguageChange);
    this._stoneFx?.destroy();
    this._starFx?.destroy();
  }
}

// STONE_TRIGGER_T 已移除：影片統一播完後才觸發星空轉場
