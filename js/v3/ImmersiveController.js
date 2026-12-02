/**
 * ImmersiveController — v3 沉浸式流程狀態機
 *
 * 狀態序列：
 *   IDLE → VIDEO_A → STONES → VIDEO_B → RESULT
 *
 * 與 RuneDivinationApp 的整合點：
 *   - attachApp(app) 在 DOMContentLoaded 後、app 初始化完成後呼叫
 *   - _onStart() 自建 three-runes DivinationSession，繞過原本洗牌動畫
 *   - _goToResult() 呼叫 app.showResult() 再淡出 shell
 */
class ImmersiveController {
  constructor() {
    // DOM refs
    this.$shell    = document.getElementById('v3-shell');
    this.$idle     = document.getElementById('v3-idle');
    this.$stones   = document.getElementById('v3-stones');
    this.$vidW     = document.getElementById('v3-vid-water');
    this.$vidR     = document.getElementById('v3-vid-reveal');
    this.$fade     = document.getElementById('v3-fade');
    this.$bgMed    = document.getElementById('v3-bg-med');
    this.$starCvs  = document.getElementById('v3-star-cvs');
    this.$stoneCvs = document.getElementById('v3-stone-cvs');
    this.$hint     = document.getElementById('v3-hint');
    this.$counter  = document.getElementById('v3-counter');
    this.$count    = document.getElementById('v3-count');
    this.$slots    = document.getElementById('v3-slots');
    this.$startBtn = document.getElementById('v3-start-btn');
    this.$qInput   = document.getElementById('v3-question-input');

    this.state   = 'IDLE';
    this._app    = null;
    this._stoneFx = null;
    this._starFx  = null;
    this._pendingQuestion = '';

    // 初始：顯示 idle stage
    this.$idle.classList.add('v3-stage--active');

    this.$startBtn.addEventListener('click', () => this._onStart());

    // 鍵盤 Enter 也觸發
    this.$qInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this._onStart(); }
    });

    console.log('[v3] ImmersiveController 已初始化，等待 app 附加');
  }

  /** 由 app-main.js DOMContentLoaded 中呼叫 */
  attachApp(app) {
    this._app = app;
    console.log('[v3] app 已附加');
  }

  /* ══════════════════════════
     Fade helpers
     ══════════════════════════ */
  _fade(toOpacity, ms) {
    return new Promise(resolve => {
      this.$fade.style.transition = `opacity ${ms}ms linear`;
      if (toOpacity >= 1) {
        this.$fade.classList.add('v3-fade--on');
      } else {
        this.$fade.classList.remove('v3-fade--on');
      }
      setTimeout(resolve, ms + 15);
    });
  }
  _fadeIn(ms = 150)  { return this._fade(1, ms); }
  _fadeOut(ms = 300) { return this._fade(0, ms); }

  /* ══════════════════════════
     Step 1: 點擊「開始占卜」
     ══════════════════════════ */
  async _onStart() {
    if (this.state !== 'IDLE') return;
    if (!this._app) {
      console.warn('[v3] app 尚未附加，無法開始');
      return;
    }

    this.state = 'STARTING';
    this.$startBtn.disabled = true;
    this._pendingQuestion = this.$qInput?.value.trim() || '';

    // ── 1. 瞬間切黑（150ms）
    await this._fadeIn(150);

    // ── 2. 隱藏 idle，讓影片準備
    this.$idle.classList.remove('v3-stage--active');
    this.$vidW.classList.add('v3-video--on');

    // ── 3. 淡回（影片顯示）
    await this._fadeOut(350);

    this.state = 'VIDEO_A';

    // ── 4. 播放水滴影片
    try { await this.$vidW.play(); } catch (e) {
      console.warn('[v3] 影片播放失敗（autoplay 受限）', e);
      // fallback：直接跳到石頭選取
      this._startStonePhase();
      return;
    }

    // ── 5. t=2.5s 觸發石頭階段
    const STONE_CUE = 2.5;
    const onTimeUpdate = () => {
      if (this.$vidW.currentTime >= STONE_CUE && this.state === 'VIDEO_A') {
        this.$vidW.removeEventListener('timeupdate', onTimeUpdate);
        this.state = 'STONES_ENTER';
        this._startStonePhase();
      }
    };
    this.$vidW.addEventListener('timeupdate', onTimeUpdate);

    // ── 6. 影片播完 → 冥想背景浮現
    this.$vidW.addEventListener('ended', () => {
      this.$bgMed.classList.add('v3-bg-med--on');
      // 若石頭階段尚未啟動（影片極短），補觸發
      if (this.state === 'VIDEO_A' || this.state === 'STONES_ENTER') {
        this.$vidW.removeEventListener('timeupdate', onTimeUpdate);
        this._startStonePhase();
      }
    }, { once: true });
  }

  /* ══════════════════════════
     Step 2: 石頭選取階段
     ══════════════════════════ */
  _startStonePhase() {
    if (this.state !== 'VIDEO_A' &&
        this.state !== 'STONES_ENTER' &&
        this.state !== 'STARTING') return;

    this.state = 'STONES';

    // 顯示石頭 stage（半透明疊在影片上）
    this.$stones.classList.add('v3-stage--active');

    // 延遲浮現 UI 文字
    setTimeout(() => {
      this.$hint.classList.add('v3-hint--on');
      this.$counter.classList.add('v3-counter--on');
      this.$slots.classList.add('v3-slots--on');
    }, 700);

    // 星空特效
    this._starFx = new StarfieldCanvas(this.$starCvs);
    this._starFx.start();

    // 落石特效
    this._stoneFx = new FallingStoneCanvas({
      canvas: this.$stoneCvs,
      onSelect: (idx) => this._onStoneSelected(idx),
    });
    this._stoneFx.start();
  }

  /* ══════════════════════════
     石頭被選中
     ══════════════════════════ */
  _onStoneSelected(idx) {
    // 更新計數
    this.$count.textContent = idx + 1;

    // 標記槽位
    const slot = this.$slots.querySelector(`[data-slot="${idx}"]`);
    if (slot) slot.classList.add('v3-slot--filled');

    if (idx + 1 >= 3) {
      // 全部選完，800ms 後進入揭曉
      setTimeout(() => this._startReveal(), 800);
    }
  }

  /* ══════════════════════════
     Step 3: 揭曉影片（黑夜→白光）
     ══════════════════════════ */
  async _startReveal() {
    if (this.state !== 'STONES') return;
    this.state = 'VIDEO_B';

    // 停止特效
    this._stoneFx?.stop();
    this._starFx?.stop();

    // 趁黑幕前建立 session（使用者不會感知到）
    this._setupSession();

    // ── 切黑（400ms）
    await this._fadeIn(400);

    // ── 收起石頭/冥想舞台與水滴影片
    this.$stones.classList.remove('v3-stage--active');
    this.$bgMed.classList.remove('v3-bg-med--on');
    try { this.$vidW.pause(); } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');

    // ── 顯示白光揭曉影片
    this.$vidR.classList.add('v3-video--on');

    // ── 淡回（影片可見）
    await this._fadeOut(400);

    // ── 播放揭曉影片
    try { await this.$vidR.play(); } catch (e) {
      console.warn('[v3] 揭曉影片播放失敗', e);
      // fallback
      await this._goToResult();
      return;
    }

    // ── 影片結束 → 進結果頁
    this.$vidR.addEventListener('ended', async () => {
      await this._goToResult();
    }, { once: true });

    // 安全 fallback：影片超過 30 秒未 ended 就強制跳
    this._revealTimeout = setTimeout(async () => {
      if (this.state === 'VIDEO_B') await this._goToResult();
    }, 30000);
  }

  /* ══════════════════════════
     建立 DivinationSession（three-runes）
     ══════════════════════════ */
  _setupSession() {
    const app = this._app;
    if (!app || !app.runesLibrary) return;

    // 重置防重入旗標
    app._isShuffling   = false;
    app._isInterpreting = false;
    app._preloadedRuneFronts?.clear();

    // 建立三石陣 session
    app.currentSession = new DivinationSession('three-runes', 'general');
    if (this._pendingQuestion) {
      app.currentSession.setQuestion(this._pendingQuestion);
    }

    // 隨機抽 3 顆符石（全域 secureShuffle 由 app-main.js 定義）
    const shuffled = secureShuffle(app.runesLibrary);
    const runes = shuffled.slice(0, 3).map(runeData => {
      const r = runeData.clone();
      r.randomizeOrientation();
      app._preloadRuneFront?.(r).catch(() => {});
      return r;
    });
    runes.forEach(r => app.currentSession.addRune(r));

    console.log('[v3] session 已建立', app.currentSession.type,
      runes.map(r => r.name).join(', '));
  }

  /* ══════════════════════════
     Step 4: 進入結果頁
     ══════════════════════════ */
  async _goToResult() {
    if (this.state !== 'VIDEO_B') return;
    this.state = 'RESULT';
    clearTimeout(this._revealTimeout);

    // ── 切黑
    await this._fadeIn(400);

    // ── 收起揭曉影片
    try { this.$vidR.pause(); } catch (_) {}
    this.$vidR.classList.remove('v3-video--on');

    // ── 呼叫既有的 showResult（非同步：渲染牌面 + 啟動 AI 解讀）
    if (this._app) {
      // 加 stagger class（讓 CSS 動畫接手）
      const resultPage = document.getElementById('resultPage');
      if (resultPage) resultPage.classList.add('v3-result-ready');

      await this._app.showResult();
    }

    // ── 淡出 shell，結果頁從背後浮現
    this.$shell.style.transition = 'opacity 0.9s ease';
    this.$shell.style.opacity    = '0';
    this.$shell.style.pointerEvents = 'none';

    // 同步淡出 overlay（讓結果頁自然出現）
    await this._fadeOut(600);

    // 完全移除後讓 shell 不佔 z-index
    setTimeout(() => {
      this.$shell.style.display = 'none';
    }, 1000);

    console.log('[v3] 結果頁已顯示，shell 已退場');
  }

  /* ── Cleanup ── */
  destroy() {
    this._stoneFx?.destroy();
    this._starFx?.destroy();
    clearTimeout(this._revealTimeout);
  }
}
