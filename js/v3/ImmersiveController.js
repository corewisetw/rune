/**
 * ImmersiveController — v3 沉浸式流程狀態機（完整版）
 *
 * 改動：
 *   1. IDLE 標題「請靜心沉思」(大) + 框內「開始占卜」
 *   2. video-mode 標題懸浮在影片上（框消）
 *   3. 石頭槽位可點擊移除（重選）
 *   4. 拾取的石頭 = 實際 rune（image 對應 rune ID）
 *   5. 整體（系統）從未選過的石頭中隨機取
 *   6. 拾取時顯示小金色光環，不觸發全局特效
 *   7. 結果頁十字佈局：整體上，過去左，現在中，未來右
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

    // 追蹤用戶選的 rune ID（3個）、方向及系統選的
    this._selectedRuneIds     = [null, null, null];
    this._selectedRuneOrients = [null, null, null]; // true=正位, false=逆位
    this._systemRuneId        = null;

    this.$idle.classList.add('v3-stage--active');
    // 呼吸框（div）click + 鍵盤支援
    this.$startBtn.addEventListener('click', () => this._onStart());
    this.$startBtn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._onStart(); }
    });
    // 問題輸入框 Enter
    this.$qInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this._onStart(); }
    });
  }

  attachApp(app) {
    this._app = app;
    document.getElementById('newDivinationBtn')
      ?.addEventListener('click', e => {
        e.stopImmediatePropagation();
        this.reset();
      }, { capture: true });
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
     新轉場：黑幕→框消/「開始占卜」消→影片→
             「請靜心沉思」標題淡入→影片結束→2s→石頭
     ══════════════════════════════════════ */
  async _onStart() {
    if (this.state !== 'IDLE') return;
    if (!this._app) return;

    this.state = 'STARTING';
    this.$startBtn.style.pointerEvents = 'none'; // div 沒有 disabled，用 pointer-events 防重入
    this._pendingQuestion = this.$qInput?.value.trim() || '';

    // ── 1. 黑幕淡入
    await this._fadeIn(400);

    // ── 2. 呼吸框淡出（必須在黑幕期間完成）
    const $breathing = this.$idle.querySelector('.v3-breathing');
    if ($breathing) $breathing.classList.add('v3-breathing--gone');

    // ── 3. IDLE 背景透明，影片就位
    this.$idle.classList.add('v3-idle--video-mode');
    this.$vidW.classList.add('v3-video--on');
    await this._fadeOut(500);

    this.state = 'VIDEO_A';

    // ── 4. 播影片（有聲音）
    const $vt = document.getElementById('v3-video-text');
    try { await this.$vidW.play(); } catch (e) {
      console.warn('[v3] 影片播放失敗，直接進入石頭階段', e);
      this._startStonePhase();
      return;
    }

    // 「請靜心沉思」淡入（1.5s）
    if ($vt) {
      $vt.style.transition = 'opacity 1.5s ease, color 1.5s ease';
      $vt.classList.add('v3-video-text--on');
    }
    // 5秒後文字淡出
    clearTimeout(this._videoTextTimer);
    this._videoTextTimer = setTimeout(() => {
      const $vt3 = document.getElementById('v3-video-text');
      if ($vt3) $vt3.classList.remove('v3-video-text--on');
    }, 5000);

    // ── 5. 影片結束 → 冥想背景浮現 → 2s後石頭登場
    this.$vidW.addEventListener('ended', () => {
      this.$bgMed.classList.add('v3-bg-med--on');

      setTimeout(() => {
        this.$idle.querySelector('.v3-breathing')
          ?.classList.add('v3-breathing--fade');
        // 「請靜心沉思」同步淡出
        const $vt2 = document.getElementById('v3-video-text');
        if ($vt2) $vt2.classList.remove('v3-video-text--on');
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

    // 重置選取狀態
    this._selectedRuneIds    = [null, null, null];
    this._selectedRuneOrients = [null, null, null]; // true=正位, false=逆位
    this._systemRuneId        = null;

    // 石頭 stage 淡入（同時開始物理）
    this.$idle.classList.remove('v3-stage--active'); // 隙藏 IDLE（包含 v3-video-text）
    this.$stones.classList.add('v3-stage--active');

    this._starFx = new StarfieldCanvas(this.$starCvs);
    this._starFx.start();

    this._stoneFx = new FallingStoneCanvas({
      canvas: this.$stoneCvs,
      onSelect: (idx, imgSrc, pickX, pickY, isUpright) =>
        this._onStoneSelected(idx, imgSrc, pickX, pickY, isUpright),
    });
    this._stoneFx.start();

    // 綁定槽位點擊移除
    for (let i = 0; i < 3; i++) {
      const slot = this.$picked.querySelector(`[data-slot="${i}"]`);
      if (slot) {
        slot.addEventListener('click', () => {
          if (slot.classList.contains('v3-picked__item--filled')) {
            this._removeStone(i, slot);
          }
        });
      }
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

    // 填充槽位圖片（正逆位功能）
    const item = this.$picked.querySelector(`[data-slot="${targetSlot}"]`);
    if (item) {
      const img = item.querySelector('.v3-picked__img');
      if (img && imgSrc) {
        img.src = imgSrc;
        // 逆位則加旋轉 class
        img.classList.toggle('v3-img--reversed', !isUpright);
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
      setTimeout(() => this._revealSystemStone(), 500);
    }
  }

  /* ── 移除槽位石頭（重選） ── */
  _removeStone(slotIdx, item) {
    // 1. 設定視覺重置前先取得原始 imgSrc
    const img = item.querySelector('.v3-picked__img');
    const oldSrc = img?.src || '';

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
        if (img) img.src = rndImg.src;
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
    const LABELS = ['過去', '現在', '未來', '整體'];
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
          <span class="v3-spread__orient">${reversed ? '逆位' : '正位'}</span>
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
    this._selectedRuneIds     = [null, null, null];
    this._selectedRuneOrients  = [null, null, null];
    this._systemRuneId         = null;

    // 恢復呼吸框
    this.$idle.querySelector('.v3-breathing')?.classList.remove('v3-breathing--gone');

    // 完整重置影片狀態：load() 確保第二次 play() 能正常啟動
    try {
      this.$vidW.pause();
      this.$vidW.currentTime = 0;
      this.$vidW.load(); // 重置媒體狀態機，避免二次 play() 失敗
    } catch (_) {}
    this.$vidW.classList.remove('v3-video--on');
    clearTimeout(this._videoTextTimer);  // 清掉舊的文字 timer

    this.$stones.classList.remove('v3-stage--active');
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

    if (this.$qInput) this.$qInput.value = '';
    this._pendingQuestion = '';
    const $vtR = document.getElementById('v3-video-text');
    if ($vtR) { $vtR.classList.remove('v3-video-text--on'); $vtR.style.transition = ''; }

    // shell 立即顯示（不走 0.9s fade transition，避免使用者在半透明狀態下操作）
    this.$shell.style.transition = 'none';
    this.$shell.style.opacity    = '1';
    this.$shell.style.display    = '';
    this.$shell.style.pointerEvents = '';
    // 下一幀後恢復 CSS transition，讓下一次 _goToResult() 的淡出動畫正常
    requestAnimationFrame(() => { this.$shell.style.transition = ''; });

    // 清除 v3-result-ready（第二次占卜結果頁卡片進場動畫再觸發）
    document.getElementById('resultPage')?.classList.remove('v3-result-ready');

    // 恢復 IDLE 狀態
    this.$idle.classList.remove('v3-idle--video-mode');
    this.$idle.querySelector('.v3-breathing')?.classList.remove('v3-breathing--fade');
    this.$startBtn.style.pointerEvents = '';
    this.$idle.classList.add('v3-stage--active');

    if (this._app) {
      this._app._isShuffling           = false;
      this._app._isInterpreting        = false;
      this._app._aiInterpretationRunId += 1;         // 讓舊 AI 任務失效
      this._app._aiInterpretationAbortController?.abort();
      this._app._aiInterpretationAbortController = null;
      this._app.ui?.showPage('homepage');
    }

    console.log('[v3] 重設回 IDLE');
  }

  destroy() {
    this._stoneFx?.destroy();
    this._starFx?.destroy();
  }
}
