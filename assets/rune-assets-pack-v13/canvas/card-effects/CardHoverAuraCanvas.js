/**
 * CardHoverAuraCanvas — Hover 卡片特效：零偏移精準貼齊卡片圓角 border 的金色流光繞邊＋微光星塵
 * 修正：採用 canvas.getBoundingClientRect() + devicePixelRatio，完全消除捲軸寬度造成的位置偏移。
 * 支援：sizeScale（粗細）、opacity（濃淡）、speedScale（速度）、inset（邊距微調 px）、enabled（開關）
 *
 * [perf] 優化項目：
 *   - getBoundingClientRect 從「每幀呼叫 2 次」改為「mouseenter 時快取，scroll/resize 才更新」
 *   - resize 加 150ms debounce
 */
class CardHoverAuraCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9990);
    this.ctx = this.canvas.getContext('2d');
    this.color = options.color || '#ffd700';
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.speedScale = options.speedScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.enabled = options.enabled ?? true;
    this.activeEl = null;
    this.progress = 0;
    this.particles = [];
    this.rafId = null;
    this.viewW = 0;
    this.viewH = 0;
    // [perf] 快取 rect，避免每幀 getBoundingClientRect
    this._cachedCanvasRect = null;
    this._cachedElRect = null;
    // [perf] resize debounce
    this._resizeTimer = null;
    this._onResize = () => {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => {
        this.resize();
        this._invalidateCache();
      }, 150);
    };
    this._onScroll = () => this._invalidateCache();
    // [fix] scroll listener 移到 attach()，不在 constructor 全局加載
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  _createOverlay(zIndex) {
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;top:0;left:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;`;
    document.body.appendChild(c);
    return c;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.viewW = rect.width || document.documentElement.clientWidth;
    this.viewH = rect.height || document.documentElement.clientHeight;
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._cachedCanvasRect = null; // [perf] resize 後使快取失效
  }

  // [perf] 使元素 rect 快取失效（scroll/resize 後呼叫）
  _invalidateCache() {
    this._cachedCanvasRect = null;
    this._cachedElRect = null;
  }

  setConfig(opts = {}) {
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.inset !== undefined) this.inset = opts.inset;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.particles = [];
      this.ctx.clearRect(0, 0, this.viewW, this.viewH);
    } else if (this.activeEl && !this.rafId) {
      this._loop();
    }
  }

  attach(selector = '.rune-card') {
    this.detach();
    this._boundEnter = (e) => {
      const el = e.target.closest(selector);
      if (el) {
        this.activeEl = el;
        // [perf] mouseenter 時就快取 rect，不在每幀 _loop 裡讀
        this._cachedCanvasRect = this.canvas.getBoundingClientRect();
        this._cachedElRect = el.getBoundingClientRect();
        if (this.enabled && !this.rafId) this._loop();
      }
    };
    this._boundLeave = (e) => {
      const el = e.target.closest(selector);
      if (el && el === this.activeEl) {
        this.activeEl = null;
        this._cachedElRect = null;
      }
    };
    document.addEventListener('pointerover', this._boundEnter);
    document.addEventListener('pointerout', this._boundLeave);
    // [fix] scroll listener 在 attach 時才加，跟生命週期對齊
    window.addEventListener('scroll', this._onScroll, { passive: true });
  }

  detach() {
    if (this._boundEnter) document.removeEventListener('pointerover', this._boundEnter);
    if (this._boundLeave) document.removeEventListener('pointerout', this._boundLeave);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('scroll', this._onScroll); // [fix] attach 加的，跟著移除
    clearTimeout(this._resizeTimer);
    this.activeEl = null;
    this._cachedCanvasRect = null;
    this._cachedElRect = null;
  }

  _getBorderRadius(el, w, h) {
    const raw = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 12;
    return Math.max(0, Math.min(raw - this.inset * 0.5, w / 2, h / 2));
  }

  _strokeRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.stroke();
  }

  _pointOnRoundedRect(x, y, w, h, r, t) {
    const straightX = Math.max(0, w - 2 * r);
    const straightY = Math.max(0, h - 2 * r);
    const arcLen = 0.5 * Math.PI * r;
    const perim = 2 * straightX + 2 * straightY + 4 * arcLen;
    let d = (((t % 1) + 1) % 1) * perim;

    if (d < straightX) return { x: x + r + d, y };
    d -= straightX;
    if (d < arcLen) {
      const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightY) return { x: x + w, y: y + r + d };
    d -= straightY;
    if (d < arcLen) {
      const a = (d / arcLen) * (Math.PI / 2);
      return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightX) return { x: x + w - r - d, y: y + h };
    d -= straightX;
    if (d < arcLen) {
      const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightY) return { x, y: y + h - r - d };
    d -= straightY;
    const a = Math.PI + (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
    return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
  }

  _loop() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    if (this.enabled && this.activeEl) {
      // [perf] 使用快取的 rect，不再每幀呼叫 getBoundingClientRect
      const canvasRect = this._cachedCanvasRect || (this._cachedCanvasRect = this.canvas.getBoundingClientRect());
      const rect = this._cachedElRect || (this._cachedElRect = this.activeEl.getBoundingClientRect());
      const x = rect.left - canvasRect.left + this.inset;
      const y = rect.top - canvasRect.top + this.inset;
      const w = Math.max(4, rect.width - this.inset * 2);
      const h = Math.max(4, rect.height - this.inset * 2);
      const r = this._getBorderRadius(this.activeEl, w, h);

      this.progress = (this.progress + 0.0042 * this.speedScale) % 1;

      ctx.save();
      ctx.strokeStyle = `rgba(255, 215, 100, ${0.42 * this.opacity})`;
      ctx.lineWidth = 1.8 * this.sizeScale;
      ctx.shadowBlur = 14 * this.sizeScale;
      ctx.shadowColor = `rgba(212, 175, 55, ${0.8 * this.opacity})`;
      this._strokeRoundedRect(ctx, x, y, w, h, r);
      ctx.restore();

      [0, 0.5].forEach(offset => {
        const tailSteps = 26;
        for (let i = 0; i < tailSteps; i++) {
          const p = this._pointOnRoundedRect(x, y, w, h, r, this.progress + offset - i * 0.0038);
          const alpha = (1 - i / tailSteps) * 0.9 * this.opacity;
          const dotR = ((1 - i / tailSteps) * 2.8 + 0.5) * this.sizeScale;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#fff5cc';
          ctx.shadowBlur = 10 * this.sizeScale;
          ctx.shadowColor = this.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      if (Math.random() < 0.4) {
        const edgePt = this._pointOnRoundedRect(x, y, w, h, r, Math.random());
        this.particles.push({
          x: edgePt.x + (Math.random() - 0.5) * 4,
          y: edgePt.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.3 - Math.random() * 0.55,
          r: (0.9 + Math.random() * 1.6) * this.sizeScale,
          alpha: 0.9
        });
      }
    }

    this.particles = this.particles.filter(p => {
      p.x += p.vx; p.y += p.vy; p.alpha -= 0.015;
      if (p.alpha <= 0) return false;
      ctx.save();
      ctx.globalAlpha = p.alpha * this.opacity;
      ctx.fillStyle = '#ffe58f';
      ctx.shadowBlur = 8; ctx.shadowColor = '#ffd700';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });

    if ((this.enabled && this.activeEl) || this.particles.length > 0) {
      this.rafId = requestAnimationFrame(() => this._loop());
    } else {
      this.rafId = null;
      ctx.clearRect(0, 0, this.viewW, this.viewH);
    }
  }
}

window.CardHoverAuraCanvas = CardHoverAuraCanvas;
