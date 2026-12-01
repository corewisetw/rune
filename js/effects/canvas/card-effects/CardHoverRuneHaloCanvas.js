/**
 * CardHoverRuneHaloCanvas — Hover 卡片特效：古盧恩符文微光環繞（已修正捲軸座標與 DPR 對齊）
 */
class CardHoverRuneHaloCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9990);
    this.ctx = this.canvas.getContext('2d');
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.speedScale = options.speedScale ?? 1.0;
    this.speedScale = options.speedScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.enabled = options.enabled ?? true;
    this.runeChars = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛞᛟ';
    this.activeEl = null;
    this.angle = 0;
    this.fade = 0;
    this.rafId = null;
    this.viewW = 0; this.viewH = 0;
    this._onResize = () => this.resize();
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
  }

  setConfig(opts = {}) {
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.inset !== undefined) this.inset = opts.inset;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) { this.fade = 0; this.ctx.clearRect(0, 0, this.viewW, this.viewH); }
  }

  attach(selector = '.rune-card') {
    this.detach();
    this._boundEnter = (e) => {
      const el = e.target.closest(selector);
      if (el) { this.activeEl = el; this.resize(); if (this.enabled && !this.rafId) this._loop(); }
    };
    this._boundLeave = (e) => {
      const el = e.target.closest(selector);
      if (el && el === this.activeEl) this.activeEl = null;
    };
    document.addEventListener('pointerover', this._boundEnter);
    document.addEventListener('pointerout', this._boundLeave);
  }

  detach() {
    if (this._boundEnter) document.removeEventListener('pointerover', this._boundEnter);
    if (this._boundLeave) document.removeEventListener('pointerout', this._boundLeave);
    this.activeEl = null;
  }

  _loop() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    if (this.enabled && this.activeEl) {
      this.fade = Math.min(1, this.fade + 0.06);
      const cRect = this.canvas.getBoundingClientRect();
      const r = this.activeEl.getBoundingClientRect();
      this._lastRect = { left: r.left - cRect.left, top: r.top - cRect.top, width: r.width, height: r.height };
    } else {
      this.fade = Math.max(0, this.fade - 0.05);
    }

    if (this.fade > 0 && this._lastRect) {
      const rect = this._lastRect;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = rect.width * 0.56;
      const ry = rect.height * 0.54;
      this.angle += 0.008 * this.speedScale;

      ctx.save();
      ctx.globalAlpha = this.fade * 0.85 * this.opacity;
      ctx.font = `${Math.round(15 * this.sizeScale)}px serif`;
      ctx.fillStyle = '#f8d775';
      ctx.shadowBlur = 12; ctx.shadowColor = '#d4af37';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      const count = 8;
      for (let i = 0; i < count; i++) {
        const a = this.angle + (Math.PI * 2 * i) / count;
        ctx.fillText(this.runeChars[(i * 3) % this.runeChars.length], cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
      }
      ctx.restore();
    }

    if ((this.enabled && this.activeEl) || this.fade > 0) this.rafId = requestAnimationFrame(() => this._loop());
    else { this.rafId = null; ctx.clearRect(0, 0, this.viewW, this.viewH); }
  }
}

window.CardHoverRuneHaloCanvas = CardHoverRuneHaloCanvas;
