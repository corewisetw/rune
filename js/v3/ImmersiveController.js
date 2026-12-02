/**
 * ImmersiveController — v3 沉浸式流程狀態機
 *
 * 狀態序列：
 *   IDLE → VIDEO_A → STONES → BURST → RESULT
 *
 * 整合點：
 *   - 呼吸框懸浮在水滴影片上方，播完後淡出
 *   - 石頭使用真實 webp 圖片，選中後排入下方大圖槽
 *   - LightBurstCanvas 取代影片 B 做白光轉場（5秒）
 *   - 再次占卜 → reset() 重回 IDLE
 */
class ImmersiveController {
  constructor() {
    /* ── DOM refs ── */
    this.$shell    = document.getElementById('v3-shell');
    this.$idle     = document.getElementById('v3-idle');
    this.$stones   = document.getElementById('v3-stones');
    this.$vidW     = document.getElementById('v3-vid-water');
    this.$fade     = document.getElementById('v3-fade');
    this.$bgMed    = document.getElementById('v3-bg-med');
    this.$starCvs  = document.getElementById('v3-star-cvs');
    this.$stoneCvs = document.getElementById('v3-stone-cvs');
    this.$burstCvs = document.getElementById('v3-burst-cvs');
    this.$hint     = document.getElementById('v3-hint');
    this.$counter  = document.getElementById('v3-counter');
    this.$count    = document.getElementById('v3-count');
    this.$picked   = document.getElementById('v3-picked');
    this.$startBtn = document.getElementById('v3-start-btn');
    this.$qInput   = document.getElementById('v3-question-input');

    this.state   = 'IDLE';
    this._app    = null;
    this._stoneFx = null;
    this._starFx  = null;
    this._burstFx = null;
    this._pendingQuestion = '';

    // 顯示 IDLE
    this.$idle.classList.add('v3-stage--active');

    this.$startBtn.addEventListener('click', () => this._onStart());
    this.$qInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this._onStart(); }
    });

    console.log('[v3] ImmersiveController 已初始化');
  }

  attachApp(app) {
    this._app = app;

    /* 再次占卜 → 重回 IDLE（capture 截攔，不觸發 app 原本的 reset） */
    document.getElementById('newDivinationBtn')
      ?.addEventListener('click', e => {
        e.stopImmediatePropagation();
        this.reset();
      }, { capture: true });

    console.log('[v3] app 已附加');
  }

  /* ══ Fade helpers ══ */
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
     ══════════════════════════════════════ */
  async _onStart() {
    if (this.state !== 'IDLE') return;
    if (!this._app) { console.warn('[v3] app 未附加'); return; }

    this.state = 'STARTING';
    this.$startBtn.disabled = true;
    this._pendingQuestion = this.$qInput?.value.trim() || '';

    /* 1. 切黑（短暫，讓切換不突兀） */
    await this._fadeIn(150);

    /* 2. IDLE 背景→透明，影片就位 */
    this.$idle.classList.add('v3-idle--video-mode'); // actions 淡出，bg 透明
    this.$vidW.classList.add('v3-video--on');

    /* 3. 淡回（影片從 IDLE 透明背景下方透出，呼吸框懸浮其上） */
    await this._fadeOut(350);

    this.state = 'VIDEO_A';

    /* 4. 播水滴影片 */
    try { await this.$vidW.play(); } catch (e) {
      console.warn('[v3] 影片播放失敗（autoplay 受限），直接進入石頭階段', e);
      this._startStonePhase();
      return;
    }

    /* 5. 在指定時間點觸發石頭 & 淡出呼吸框 */
    const STONE_CUE   = 2.5;  // 秒：石頭開始落下
    const FRAME_FADE  = 2.0;  // 秒：呼吸框開始淡出

    const onTimeUpdate = () => {
      const ct = this.$vidW.currentTime;

      // 呼吸框開始淡出
      if (ct >= FRAME_FADE) {
        this.$idle.querySelector('.v3-breathing')?.classList.add('v3-breathing--fade');
      }

      // 石頭落下開始
      if (ct >= STONE_CUE && this.state === 'VIDEO_A') {
        this.$vidW.removeEventListener('timeupdate', onTimeUpdate);
        this.state = 'STONES_ENTER';
        this._startStonePhase();
      }
    };
    this.$vidW.addEventListener('timeupdate', onTimeUpdate);

    /* 6. 影片播完 → 冥想背景浮現 + fallback */
    this.$vidW.addEventListener('ended', () => {
      this.$bgMed.classList.add('v3-bg-med--on');
      this.$vidW.removeEventListener('timeupdate', onTimeUpdate);
      if (this.state === 'VIDEO_A' || this.state === 'STONES_ENTER') {
        this._startStonePhase();
      }
    }, { once: true });
  }

  /* ══════════════════════════════════════
     Step 2：石頭選取
     ══════════════════════════════════════ */
  _startStonePhase() {
    if (!['VIDEO_A','STONES_ENTER','STARTING'].includes(this.state)) return;
    this.state = 'STONES';

    /* 石頭 stage 淡入（疊在影片上層） */
    this.$stones.classList.add('v3-stage--active');

    /* 延遲顯示 UI 元素 */
    setTimeout(() => {
      this.$hint.classList.add('v3-hint--on');
      this.$counter.classList.add('v3-counter--on');
      this.$picked.classList.add('v3-picked--on');
    }, 700);

    /* 星空 */
    this._starFx = new StarfieldCanvas(this.$starCvs);
    this._starFx.start();

    /* 落石（真實圖片） */
    this._stoneFx = new FallingStoneCanvas({
      canvas: this.$stoneCvs,
      onSelect: (idx, imgSrc) => this._onStoneSelected(idx, imgSrc),
    });
    this._stoneFx.start();
  }

  /* 石頭被點選 */
  _onStoneSelected(idx, imgSrc) {
    this.$count.textContent = idx + 1;

    /* 更新圖片槽 */
    const item = this.$picked.querySelector(`[data-slot="${idx}"]`);
    if (item) {
      const img = item.querySelector('.v3-picked__img');
      if (img && imgSrc) img.src = imgSrc;
      // rAF 確保瀏覽器先 layout 再加 filled（觸發 transition）
      requestAnimationFrame(() => item.classList.add('v3-picked__item--filled'));
    }

    if (idx + 1 >= 3) {
      /* 3 顆都選完 → 800ms 後進入白光轉場 */
      setTimeout(() => this._startBurst(), 800);
    }
  }

  /* ══════════════════════════════════════
     Step 3：LightBurst 白光轉場（5 秒）
     ══════════════════════════════════════ */
  async _startBurst() {
    if (this.state !== 'STONES') return;
    this.state = 'BURST';

    /* 停止特效 */
    this._stoneFx?.stop();
    this._starFx?.stop();

    /* 趁切黑前建立 session */
    this._setupSession();

    /* 切黑 */
    await this._fadeIn(350);

    /* 收起石頭舞台 */
    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    try { this.$vidW.pause(); } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    /* 初始化 burst canvas */
    this._burstFx = new LightBurstCanvas(this.$burstCvs);

    /* 淡回（黑幕消失，burst canvas 開始繪製） */
    await this._fadeOut(200);

    /* ── 5 秒白光動畫 ── */
    await this._burstFx.play(5000);

    /* 全白：趁白幕建立結果頁 */
    await this._goToResult();
  }

  /* ══════════════════════════════════════
     建立 DivinationSession（three-runes）
     ══════════════════════════════════════ */
  _setupSession() {
    const app = this._app;
    if (!app?.runesLibrary) return;

    app._isShuffling    = false;
    app._isInterpreting = false;
    app._preloadedRuneFronts?.clear();

    app.currentSession = new DivinationSession('three-runes', 'general');
    if (this._pendingQuestion) app.currentSession.setQuestion(this._pendingQuestion);

    /* secureShuffle 是 app-main.js 中的全域函式 */
    const runes = secureShuffle(app.runesLibrary).slice(0, 3).map(rd => {
      const r = rd.clone();
      r.randomizeOrientation();
      app._preloadRuneFront?.(r).catch(() => {});
      return r;
    });
    runes.forEach(r => app.currentSession.addRune(r));

    console.log('[v3] session 建立完成：', runes.map(r => r.name).join(' / '));
  }

  /* ══════════════════════════════════════
     Step 4：進入結果頁（從全白淡出）
     ══════════════════════════════════════ */
  async _goToResult() {
    this.state = 'RESULT';

    /* 結果頁 DOM 建置（app.showResult 是 async，包含 AI 請求） */
    const resultPage = document.getElementById('resultPage');
    if (resultPage) resultPage.classList.add('v3-result-ready');

    if (this._app) await this._app.showResult();

    /* ── 白幕淡出 → 結果頁浮現 ── */
    /* Shell 從全白（burst canvas）慢慢透明，結果頁在後面出現 */
    this.$burstCvs.style.transition = 'opacity 1.4s ease';
    this.$burstCvs.style.opacity    = '0';

    this.$shell.style.transition    = 'opacity 1.4s ease';
    this.$shell.style.opacity       = '0';
    this.$shell.style.pointerEvents = 'none';

    setTimeout(() => {
      this.$shell.style.display = 'none';
      this._burstFx?.destroy();
    }, 1600);

    console.log('[v3] 結果頁已顯示，shell 退場');
  }

  /* ══════════════════════════════════════
     再次占卜 → 重設回 IDLE
     ══════════════════════════════════════ */
  reset() {
    this.state = 'IDLE';

    /* 停止所有特效 */
    this._stoneFx?.destroy();  this._stoneFx = null;
    this._starFx?.destroy();   this._starFx  = null;
    this._burstFx?.destroy();  this._burstFx = null;

    /* 影片歸零 */
    try { this.$vidW.pause(); this.$vidW.currentTime = 0; } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    /* 石頭 stage 收起 */
    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    this.$hint.classList.remove('v3-hint--on');
    this.$counter.classList.remove('v3-counter--on');
    this.$picked.classList.remove('v3-picked--on');

    /* 重設計數 & 圖片槽 */
    if (this.$count) this.$count.textContent = '0';
    this.$picked.querySelectorAll('.v3-picked__item').forEach(el => {
      el.classList.remove('v3-picked__item--filled');
      const img = el.querySelector('.v3-picked__img');
      if (img) img.src = '';
    });

    /* Burst canvas 歸零 */
    this.$burstCvs.style.transition = '';
    this.$burstCvs.style.opacity    = '';
    const bCtx = this.$burstCvs.getContext('2d');
    if (bCtx) bCtx.clearRect(0, 0, this.$burstCvs.width, this.$burstCvs.height);

    /* 重置問題輸入 */
    if (this.$qInput) this.$qInput.value = '';
    this._pendingQuestion = '';

    /* 還原 shell */
    this.$shell.style.display      = '';
    this.$shell.style.transition   = '';
    this.$shell.style.opacity      = '';
    this.$shell.style.pointerEvents = '';

    /* 重置呼吸框 & IDLE */
    this.$idle.classList.remove('v3-idle--video-mode');
    this.$idle.querySelector('.v3-breathing')?.classList.remove('v3-breathing--fade');
    this.$startBtn.disabled = false;
    this.$idle.classList.add('v3-stage--active');

    /* 重置 app 狀態 */
    if (this._app) {
      this._app._isShuffling    = false;
      this._app._isInterpreting = false;
      /* 結果頁回 homepage（讓 UIManager 內部狀態正確） */
      this._app.ui?.showPage('homepage');
    }

    console.log('[v3] 已重設回 IDLE');
  }

  destroy() {
    this._stoneFx?.destroy();
    this._starFx?.destroy();
    this._burstFx?.destroy();
  }
}
