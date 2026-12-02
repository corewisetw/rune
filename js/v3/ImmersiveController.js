/**
 * ImmersiveController — v3 沉浸式流程狀態機
 *
 * 流程：
 *   IDLE → 黑幕淡入/框消/文字消 → 影片播（文字淡入懸浮）→ 影片結束
 *       → 2s 後石頭從天落 → 用戶選3+系統選1 → 淡出 → 結果頁（石頭圖案）
 */
class ImmersiveController {
  constructor() {
    this.$shell    = document.getElementById('v3-shell');
    this.$idle     = document.getElementById('v3-idle');
    this.$stones   = document.getElementById('v3-stones');
    this.$vidW     = document.getElementById('v3-vid-water');
    this.$fade     = document.getElementById('v3-fade');
    this.$bgMed    = document.getElementById('v3-bg-med');
    this.$starCvs  = document.getElementById('v3-star-cvs');
    this.$stoneCvs = document.getElementById('v3-stone-cvs');
    this.$hint     = document.getElementById('v3-hint');
    this.$counter  = document.getElementById('v3-counter');
    this.$count    = document.getElementById('v3-count');
    this.$picked   = document.getElementById('v3-picked');
    this.$startBtn = document.getElementById('v3-start-btn');
    this.$qInput   = document.getElementById('v3-question-input');

    this.state    = 'IDLE';
    this._app     = null;
    this._stoneFx = null;
    this._starFx  = null;
    this._pendingQuestion = '';
    this._v3Labels = ['過去', '現在', '未來', '整體'];

    this.$idle.classList.add('v3-stage--active');
    this.$startBtn.addEventListener('click', () => this._onStart());
    this.$qInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this._onStart(); }
    });
  }

  attachApp(app) {
    this._app = app;
    // 再次占卜 → 重回 IDLE
    document.getElementById('newDivinationBtn')
      ?.addEventListener('click', e => {
        e.stopImmediatePropagation();
        this.reset();
      }, { capture: true });
  }

  /* ── Fade helpers ── */
  _fade(toOpacity, ms) {
    return new Promise(resolve => {
      this.$fade.style.transition = `opacity ${ms}ms linear`;
      this.$fade.classList.toggle('v3-fade--on', toOpacity >= 1);
      setTimeout(resolve, ms + 15);
    });
  }
  _fadeIn(ms = 150)  { return this._fade(1, ms); }
  _fadeOut(ms = 300) { return this._fade(0, ms); }

  /* ══════════════════════════════════════
     Step 1：點擊「開始占卜」
     新轉場：黑幕→框消/文字消→影片→文字淡入→影片結束→2s→石頭
     ══════════════════════════════════════ */
  async _onStart() {
    if (this.state !== 'IDLE') return;
    if (!this._app) return;

    this.state = 'STARTING';
    this.$startBtn.disabled = true;
    this._pendingQuestion = this.$qInput?.value.trim() || '';

    // 1. 黑幕淡入（500ms）
    await this._fadeIn(500);

    // 2. IDLE 切 video-mode：框框消失、actions 消失
    this.$idle.classList.add('v3-idle--video-mode');

    // 3. 文字設透明，準備在影片上淡入
    const breathText = this.$idle.querySelector('.v3-breathing__text');
    if (breathText) {
      breathText.style.transition = 'none';
      breathText.style.opacity = '0';
    }

    // 4. 影片就位
    this.$vidW.classList.add('v3-video--on');

    // 5. 淡回黑幕（影片可見，呼吸框消失，文字尚不可見）
    await this._fadeOut(500);

    this.state = 'VIDEO_A';

    // 6. 播影片
    try { await this.$vidW.play(); } catch (e) {
      console.warn('[v3] 影片播放失敗，直接進入石頭階段', e);
      if (breathText) { breathText.style.transition = ''; breathText.style.opacity = ''; }
      this._startStonePhase();
      return;
    }

    // 7. 文字在影片上方淡入（1.5s）
    if (breathText) {
      breathText.style.transition = 'opacity 1.5s ease';
      breathText.style.opacity = '1';
    }

    // 8. 影片結束：冥想背景浮現 → 1s 後文字淡出 → 2s 後石頭登場
    this.$vidW.addEventListener('ended', () => {
      this.$bgMed.classList.add('v3-bg-med--on');

      setTimeout(() => {
        this.$idle.querySelector('.v3-breathing')
          ?.classList.add('v3-breathing--fade');
      }, 1000);

      setTimeout(() => {
        if (this.state === 'VIDEO_A') {
          this.state = 'STONES_ENTER';
          this._startStonePhase();
        }
      }, 2000);

    }, { once: true });
  }

  /* ══════════════════════════════════════
     Step 2：石頭選取
     ══════════════════════════════════════ */
  _startStonePhase() {
    if (!['VIDEO_A', 'STONES_ENTER', 'STARTING'].includes(this.state)) return;
    this.state = 'STONES';

    // 石頭 stage 淡入（石頭同時開始從頂部落）
    this.$stones.classList.add('v3-stage--active');

    // 啟動特效
    this._starFx = new StarfieldCanvas(this.$starCvs);
    this._starFx.start();

    this._stoneFx = new FallingStoneCanvas({
      canvas: this.$stoneCvs,
      onSelect: (idx, imgSrc) => this._onStoneSelected(idx, imgSrc),
    });
    this._stoneFx.start();

    // UI 文字延遲出現（配合 stage 淡入）
    setTimeout(() => {
      this.$hint.classList.add('v3-hint--on');
      this.$counter.classList.add('v3-counter--on');
      this.$picked.classList.add('v3-picked--on');
    }, 800);
  }

  /* 石頭被點選（index 0,1,2） */
  _onStoneSelected(idx, imgSrc) {
    this.$count.textContent = idx + 1;

    const item = this.$picked.querySelector(`[data-slot="${idx}"]`);
    if (item) {
      const img = item.querySelector('.v3-picked__img');
      if (img && imgSrc) img.src = imgSrc;
      requestAnimationFrame(() => item.classList.add('v3-picked__item--filled'));
    }

    if (idx + 1 >= 3) {
      // 選完 3 顆 → 500ms 後顯示整體石頭感應
      setTimeout(() => this._revealSystemStone(), 500);
    }
  }

  /* 整體（系統隨機）石頭登場 */
  _revealSystemStone() {
    if (this.state !== 'STONES') return;

    const slot3 = this.$picked.querySelector('[data-slot="3"]');
    if (!slot3) {
      // 無第 4 槽就直接開始揭曉
      setTimeout(() => this._startReveal(), 800);
      return;
    }

    // 感應動畫
    slot3.classList.add('v3-picked__item--sensing');

    setTimeout(() => {
      // 從石頭圖片池隨機挑一張
      const pool = this._stoneFx?._imgPool || [];
      const rndImg = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;

      if (rndImg) {
        const img = slot3.querySelector('.v3-picked__img');
        if (img) img.src = rndImg.src;
      }
      slot3.classList.remove('v3-picked__item--sensing');
      requestAnimationFrame(() => slot3.classList.add('v3-picked__item--filled'));

      // 1.2s 後開始轉場
      setTimeout(() => this._startReveal(), 1200);
    }, 1200); // 感應 1.2s
  }

  /* ══════════════════════════════════════
     Step 3：簡單淡出轉場（選完石頭後）
     ══════════════════════════════════════ */
  async _startReveal() {
    if (this.state !== 'STONES') return;
    this.state = 'REVEAL';

    this._stoneFx?.stop();
    this._starFx?.stop();

    // 建立 session（趁黑幕前）
    this._setupSession();

    // 淡出（500ms）
    await this._fadeIn(500);

    // 收起石頭舞台
    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    try { this.$vidW.pause(); } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    // 進結果頁
    await this._goToResult();
  }

  /* ══════════════════════════════════════
     建立 four-runes Session（3 user + 1 system）
     ══════════════════════════════════════ */
  _setupSession() {
    const app = this._app;
    if (!app?.runesLibrary) return;

    app._isShuffling    = false;
    app._isInterpreting = false;
    app._preloadedRuneFronts?.clear();

    // 使用 four-runes（positions 已在 runes-data.js 改為 過去/現在/未來/整體）
    app.currentSession = new DivinationSession('four-runes', 'general');
    if (this._pendingQuestion) app.currentSession.setQuestion(this._pendingQuestion);

    // 隨機抽 4 顆
    const runes = secureShuffle(app.runesLibrary).slice(0, 4).map(rd => {
      const r = rd.clone();
      r.randomizeOrientation();
      app._preloadRuneFront?.(r).catch(() => {});
      return r;
    });

    // addRune 會依 session.positions 分配：過去/現在/未來/整體
    runes.forEach(r => app.currentSession.addRune(r));

    // 覆蓋 CSS layout positions（供 renderSelectedRunes 的 class 名）
    ['top', 'left', 'center', 'right'].forEach((pos, i) => {
      if (app.currentSession.selectedRunes[i]) {
        app.currentSession.selectedRunes[i]._v3Position =
          app.currentSession.selectedRunes[i].position;  // 儲存中文位置
        app.currentSession.selectedRunes[i].position = pos; // CSS 用
      }
    });

    console.log('[v3] session 建立：',
      runes.map((r, i) => `${this._v3Labels[i]}=${r.name}`).join(' / '));
  }

  /* ══════════════════════════════════════
     Step 4：進入結果頁
     ══════════════════════════════════════ */
  async _goToResult() {
    this.state = 'RESULT';

    // 設 stagger class
    document.getElementById('resultPage')?.classList.add('v3-result-ready');

    // showResult（非同步，含 AI）
    if (this._app) await this._app.showResult();

    // 以 v3 石頭圖案取代卡片
    this._renderResultStones();

    // 淡出黑幕 + shell
    await this._fadeOut(800);

    this.$shell.style.transition = 'opacity 0.9s ease';
    this.$shell.style.opacity    = '0';
    this.$shell.style.pointerEvents = 'none';

    setTimeout(() => { this.$shell.style.display = 'none'; }, 1100);
  }

  /* ══════════════════════════════════════
     結果頁：渲染石頭圖案（替換卡片 canvas）
     ══════════════════════════════════════ */
  _renderResultStones() {
    const session = this._app?.currentSession;
    if (!session?.selectedRunes?.length) return;

    const container = document.getElementById('selectedRunes');
    if (!container) return;

    // 覆寫 selectedRunes div 為 v3-spread 佈局
    container.innerHTML = '';
    container.className = 'v3-spread';

    session.selectedRunes.forEach((rune, i) => {
      const label    = this._v3Labels[i] || rune._v3Position || rune.position;
      const imgUrl   = window.runeStoneAssets?.getFrontUrl(rune) || '';
      const reversed = rune.isUpright === false;

      const item = document.createElement('div');
      item.className = 'v3-spread__item';
      item.innerHTML = `
        <div class="v3-spread__stone-wrap">
          <img class="v3-spread__stone-img${reversed ? ' v3-spread__stone-img--reversed' : ''}"
               src="${imgUrl}" alt="${rune.name}" loading="eager">
        </div>
        <div class="v3-spread__info">
          <span class="v3-spread__position">${label}</span>
          <span class="v3-spread__name">${rune.name}</span>
          <span class="v3-spread__orient">${reversed ? '逆位' : '正位'}</span>
        </div>`;

      // 點擊顯示符石含義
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

    // 影片
    try { this.$vidW.pause(); this.$vidW.currentTime = 0; } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    // 石頭 stage
    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    this.$hint.classList.remove('v3-hint--on');
    this.$counter.classList.remove('v3-counter--on');
    this.$picked.classList.remove('v3-picked--on');

    // 計數 & 圖片槽
    if (this.$count) this.$count.textContent = '0';
    this.$picked.querySelectorAll('.v3-picked__item').forEach(el => {
      el.classList.remove('v3-picked__item--filled', 'v3-picked__item--sensing');
      const img = el.querySelector('.v3-picked__img');
      if (img) img.src = '';
    });

    // 問題
    if (this.$qInput) this.$qInput.value = '';
    this._pendingQuestion = '';

    // Shell
    this.$shell.style.display      = '';
    this.$shell.style.transition   = '';
    this.$shell.style.opacity      = '';
    this.$shell.style.pointerEvents = '';

    // IDLE 復原
    this.$idle.classList.remove('v3-idle--video-mode');
    const breathText = this.$idle.querySelector('.v3-breathing__text');
    if (breathText) { breathText.style.transition = ''; breathText.style.opacity = ''; }
    this.$idle.querySelector('.v3-breathing')?.classList.remove('v3-breathing--fade');
    this.$startBtn.disabled = false;
    this.$idle.classList.add('v3-stage--active');

    // App
    if (this._app) {
      this._app._isShuffling    = false;
      this._app._isInterpreting = false;
      this._app.ui?.showPage('homepage');
    }

    console.log('[v3] 重設回 IDLE');
  }

  destroy() {
    this._stoneFx?.destroy();
    this._starFx?.destroy();
  }
}
