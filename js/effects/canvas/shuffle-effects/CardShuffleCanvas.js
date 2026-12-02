/**
 * CardShuffleCanvas — 5 款精修北歐神秘風格 Canvas 洗牌動畫素材
 * 支援模式：
 *   1. 'orbit'          — 星辰圓陣慢轉洗牌（舒緩不頭暈：7 張牌直立微傾，緩慢半圈環繞後收攏）
 *   2. 'riffle'         — 塔羅雙疊交錯切牌（左右分疊弧線交錯洗牌＋微光火花）
 *   3. 'fan-spread'     — 扇形優雅展開洗牌（純粹平滑扇形展開、停留微光、優雅收牌，無波浪）
 *   4. 'scatter-gather' — 星塵散開重組洗牌（輕柔散開懸浮後磁吸聚攏）
 *   5. 'overhand-cut'   — 真實多段分疊切牌（分成 4 疊依序左右切牌並改變疊層順序）
 */
class CardShuffleCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    if (!this.canvas) throw new Error('CardShuffleCanvas 需要傳入 canvas 元素');
    this.ctx = this.canvas.getContext('2d');
    this._visualScale = this.canvas._visualScale ?? 1;

    // ── HiDPI 支援 ────────────────────────────────────────────────────
    // 呼叫端應在 canvas 上設 _logicalW/H（CSS viewport 尺寸）
    // 若未設，退回 clientWidth 或 canvas.width（DPR=1 舊行為）
    this._lw = this.canvas._logicalW ?? this.canvas.clientWidth ?? this.canvas.width;
    this._lh = this.canvas._logicalH ?? this.canvas.clientHeight ?? this.canvas.height;
    // 物理 canvas 已由呼叫端設為 CSS × cssScale × DPR，推算總倍率
    const _totalScale = this.canvas.width / this._lw;
    if (_totalScale > 1) this.ctx.setTransform(_totalScale, 0, 0, _totalScale, 0, 0);
    // ──────────────────────────────────────────────────────────────────

    this.cardCount = options.cardCount ?? 12;
    this.cardW = options.cardW ?? 96;
    this.cardH = options.cardH ?? 144;
    this.radius = options.radius ?? 9;
    this.speedScale = options.speedScale ?? 1.0;
    this.opacity = options.opacity ?? 0.95;
    this.isPlaying = false;
    this.rafId = null;
    this.sparks = [];
    this.backImg = new Image();
    this.backLoaded = false;

    this.backImg.onload = () => {
      this.backLoaded = true;
      if (!this.isPlaying) this.drawIdleDeck();
    };
    if (options.backSrc) this.backImg.src = options.backSrc;
  }

  setConfig(opts = {}) {
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.backSrc) {
      this.backLoaded = false;
      this.backImg.src = opts.backSrc;
    }
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  _drawCard(x, y, rot = 0, scale = 1, glow = 0.25) {
    const { ctx, cardW, cardH, radius } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.shadowColor = `rgba(212, 175, 55, ${glow * this.opacity})`;
    ctx.shadowBlur = 12 + glow * 14;
    ctx.shadowOffsetY = 4;

    this._roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
    ctx.fillStyle = '#0e1726';
    ctx.fill();

    ctx.save();
    this._roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
    ctx.clip();
    if (this.backLoaded) ctx.drawImage(this.backImg, -cardW / 2, -cardH / 2, cardW, cardH);
    ctx.restore();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 224, 128, ${0.52 * this.opacity})`;
    ctx.lineWidth = 1.2;
    this._roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, radius);
    ctx.stroke();
    ctx.restore();
  }

  _spawnSpark(x, y) {
    this.sparks.push({
      x, y,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2 - 0.25,
      r: 1.1 + Math.random() * 2.0,
      alpha: 0.85
    });
  }

  _renderSparks() {
    const { ctx } = this;
    this.sparks = this.sparks.filter(s => {
      s.x += s.vx; s.y += s.vy; s.alpha -= 0.02;
      if (s.alpha <= 0) return false;
      ctx.save();
      ctx.globalAlpha = s.alpha * this.opacity;
      ctx.fillStyle = '#ffe58f';
      ctx.shadowBlur = 8; ctx.shadowColor = '#ffd700';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });
  }

  drawIdleDeck() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, this._lw, this._lh);
    const cx = this._lw / 2;
    const cy = this._lh / 2;
    const stackN = Math.min(6, this.cardCount);
    for (let i = 0; i < stackN; i++) {
      this._drawCard(cx - i * 1.4, cy - i * 1.4, (i - stackN / 2) * 0.008, 1, 0.22);
    }
  }

  _easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  _easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  play(mode = 'orbit', onComplete) {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.isPlaying = true;
    this.sparks = [];

    const baseDuration = mode === 'orbit' ? 2600
      : mode === 'riffle' ? 2500
      : mode === 'fan-spread' ? 2400
      : mode === 'scatter-gather' ? 2500
      : 2800;
    const duration = baseDuration / Math.max(0.3, this.speedScale);
    const startTime = performance.now();

    const seeds = Array.from({ length: this.cardCount }, (_, i) => ({
      angle: (Math.PI * 2 * i) / this.cardCount + (Math.random() - 0.5) * 0.3,
      dist: 88 + Math.random() * 72,
      spin: (Math.random() - 0.5) * 0.5
    }));

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const { ctx, canvas } = this;
      const cx = this._lw / 2;
      const cy = this._lh / 2;
      ctx.clearRect(0, 0, this._lw, this._lh);

      if (mode === 'orbit') {
        this._frameOrbit(t, cx, cy);
      } else if (mode === 'riffle') {
        this._frameRiffle(t, cx, cy);
      } else if (mode === 'fan-spread' || mode === 'fan-wave') {
        this._frameFanSpread(t, cx, cy);
      } else if (mode === 'scatter-gather') {
        this._frameScatterGather(t, cx, cy, seeds);
      } else {
        this._frameOverhandCut(t, cx, cy);
      }

      this._renderSparks();

      if (t < 1 || this.sparks.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.isPlaying = false;
        this.drawIdleDeck();
        if (typeof onComplete === 'function') onComplete();
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  // 模式 1：星辰圓陣慢轉（減量至 7 張牌、保持直立微傾、慢轉約 150°，舒緩不頭暈）
  _frameOrbit(t, cx, cy) {
    const { ctx } = this;
    const n = Math.min(7, this.cardCount);
    const spread = Math.sin(t * Math.PI);
    const visibleHalfWidth = this._lw / (2 * this._visualScale);
    const cardHalfWidth = this.cardW * 0.5 + this.cardH * 0.1;
    const maxOrbitR = Math.max(0, (visibleHalfWidth - cardHalfWidth - 10) / 1.15);
    const orbitR = Math.min(128, maxOrbitR) * this._easeOut(spread);

    // 已移除圓形輔助線，保留純粹牌組慢轉軌跡

    const items = [];
    for (let i = 0; i < n; i++) {
      const baseAngle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const spin = this._easeInOut(t) * Math.PI * 0.85; // 舒緩半圈多一點，完全不頭暈
      const a = baseAngle + spin;
      const x = cx + Math.cos(a) * orbitR * 1.15;
      const y = cy + Math.sin(a) * orbitR * 0.42;
      const depth = (Math.sin(a) + 1) / 2; // 0(後) ~ 1(前)
      const scale = 0.84 + depth * 0.18;
      const rot = Math.cos(a) * 0.08 * spread; // 維持直立微傾
      items.push({ x, y, rot, scale, depth });
    }
    // 依景深排序繪製
    items.sort((a, b) => a.depth - b.depth);
    items.forEach(it => {
      this._drawCard(it.x, it.y, it.rot, it.scale, 0.2 + spread * 0.35);
      if (spread > 0.35 && Math.random() < 0.04) this._spawnSpark(it.x, it.y);
    });
  }

  // 模式 2：塔羅雙疊交錯切牌
  _frameRiffle(t, cx, cy) {
    const half = Math.floor(this.cardCount / 2);
    for (let i = 0; i < this.cardCount; i++) {
      const isLeft = i < half;
      const idxInHalf = isLeft ? i : i - half;
      let x = cx, y = cy, rot = 0;

      if (t < 0.30) {
        const p = this._easeInOut(t / 0.30);
        x = cx + (isLeft ? -1 : 1) * 115 * p;
        y = cy - idxInHalf * 2;
        rot = (isLeft ? -0.1 : 0.1) * p;
      } else if (t < 0.78) {
        const p = (t - 0.30) / 0.48;
        const delay = (idxInHalf / half) * 0.48;
        const local = Math.max(0, Math.min(1, (p - delay) / 0.52));
        const e = this._easeInOut(local);
        x = cx + (isLeft ? -1 : 1) * 115 * (1 - e);
        y = cy - Math.sin(e * Math.PI) * 44 - idxInHalf * 1.5;
        rot = (isLeft ? -0.12 : 0.12) * (1 - e);
        if (local > 0.45 && local < 0.55 && Math.random() < 0.2) this._spawnSpark(cx, cy);
      } else {
        const p = this._easeOut((t - 0.78) / 0.22);
        x = cx - idxInHalf * 0.8 * (1 - p);
        y = cy - idxInHalf * 1.2;
        rot = 0;
      }
      this._drawCard(x, y, rot, 1, 0.32);
    }
  }

  // 模式 3：扇形優雅展開（純粹展開、停頓微光、收合，無波浪）
  _frameFanSpread(t, cx, cy) {
    const fanOpen = t < 0.32 ? this._easeOut(t / 0.32)
      : t < 0.68 ? 1
      : 1 - this._easeInOut((t - 0.68) / 0.32);

    const n = Math.min(9, this.cardCount);
    for (let i = 0; i < n; i++) {
      const norm = (i / (n - 1)) - 0.5;
      const angle = norm * 1.25 * fanOpen;
      const arcR = 175;
      const x = cx + Math.sin(angle) * arcR;
      const y = cy + (1 - Math.cos(angle)) * arcR * 0.62 - 14 * fanOpen;
      this._drawCard(x, y, angle * 0.82, 0.96, 0.22 + fanOpen * 0.25);
    }
  }

  // 模式 4：星塵散開重組洗牌
  _frameScatterGather(t, cx, cy, seeds) {
    const env = Math.sin(t * Math.PI);
    const spread = this._easeOut(env);
    const n = Math.min(9, this.cardCount);
    for (let i = 0; i < n; i++) {
      const s = seeds[i];
      const a = s.angle + t * 0.65;
      const x = cx + Math.cos(a) * s.dist * spread;
      const y = cy + Math.sin(a) * s.dist * 0.58 * spread;
      const rot = s.spin * spread;
      const scale = 0.88 + 0.12 * (1 - spread);
      this._drawCard(x, y, rot, scale, 0.22 + spread * 0.42);
      if (spread > 0.4 && Math.random() < 0.05) this._spawnSpark(x, y);
    }
  }

  // 模式 5：真實多段分疊切牌（4 段切牌，每疊 3 張明顯可見整疊滑出、換層、疊回）
  _frameOverhandCut(t, cx, cy) {
    const packetCount = 4;
    const perPacket = 3;
    const total = packetCount * perPacket;
    const step = Math.min(packetCount - 1, Math.floor(t * packetCount));
    const localT = (t * packetCount) - step;

    // 計算每個 packet 在目前階段的堆疊順序與位置
    const drawList = [];
    for (let p = 0; p < packetCount; p++) {
      // 已經切過的疊移到底部，正在切的疊在空中滑出並換層
      let baseOrder = (p - step + packetCount) % packetCount;
      let ox = 0, oy = 0, rot = 0, zBoost = 0, glow = 0.25;

      if (p === step) {
        const dir = step % 2 === 0 ? 1 : -1;
        // 0..0.45 往側邊抽出一疊，0.45..0.55 換層，0.55..1.0 疊回牌組
        const slide = Math.sin(localT * Math.PI);
        const eased = this._easeInOut(slide);
        ox = dir * 135 * eased;
        oy = -16 * eased;
        rot = dir * 0.1 * eased;
        zBoost = localT < 0.5 ? 10 : -10; // 前半在最上方抽出，後半收到最底部
        glow = 0.25 + 0.4 * eased;
        if (slide > 0.7 && Math.random() < 0.12) this._spawnSpark(cx + ox, cy + oy);
      }

      for (let c = 0; c < perPacket; c++) {
        const stackIdx = baseOrder * perPacket + c;
        drawList.push({
          z: zBoost * 100 + stackIdx,
          x: cx + ox - stackIdx * 1.1 + c * 2.2,
          y: cy + oy - stackIdx * 1.8 - c * 1.2,
          rot,
          glow
        });
      }
    }

    drawList.sort((a, b) => a.z - b.z);
    drawList.forEach(item => this._drawCard(item.x, item.y, item.rot, 1, item.glow));
  }

  // 模式 6：洗牌後排出 4 張牌陣（[上] + [左][中][右]）
  playAndSpread4(shuffleMode = 'scatter-gather', onComplete) {
    this.play(shuffleMode, () => {
      this.playSpread4(onComplete);
    });
  }

  playSpread4(onComplete) {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.isPlaying = true;
    this.sparks = [];
    const duration = 1450 / Math.max(0.3, this.speedScale);
    const startTime = performance.now();

    const visibleHalfWidth = this._lw / (2 * this._visualScale);
    const cardHalfWidth = this.cardW * 0.5 + this.cardH * 0.1;
    const sideOffset = Math.max(0, Math.min(150, visibleHalfWidth - cardHalfWidth - 10));
    const targets = (cx, cy) => [
      { label: '上', x: cx,                y: cy - 82 },
      { label: '左', x: cx - sideOffset,   y: cy + 78 },
      { label: '中', x: cx,                y: cy + 78 },
      { label: '右', x: cx + sideOffset,   y: cy + 78 }
    ];

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const { ctx, canvas } = this;
      const cx = this._lw / 2;
      const cy = this._lh / 2;
      ctx.clearRect(0, 0, this._lw, this._lh);

      const slots = targets(cx, cy);
      // 剩餘淡出的牌疊底影
      if (t < 0.7) {
        ctx.save();
        ctx.globalAlpha = (1 - t / 0.7) * 0.5;
        this._drawCard(cx, cy, 0, 0.92, 0.2);
        ctx.restore();
      }

      slots.forEach((slot, idx) => {
        const delay = idx * 0.14;
        const local = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
        const eased = this._easeOut(local);
        const x = cx + (slot.x - cx) * eased;
        const y = cy + (slot.y - cy) * eased;
        const rot = (1 - eased) * (idx % 2 === 0 ? -0.18 : 0.18);
        const scale = 0.88 + 0.08 * eased;
        this._drawCard(x, y, rot, scale, 0.25 + (1 - eased) * 0.35);

        if (local > 0.1 && local < 0.85 && Math.random() < 0.18) this._spawnSpark(x, y);

        // 不顯示位置文字，保持純粹牌面呈現
      });

      this._renderSparks();

      if (t < 1 || this.sparks.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.isPlaying = false;
        if (typeof onComplete === 'function') onComplete(slots);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

}

window.CardShuffleCanvas = CardShuffleCanvas;
