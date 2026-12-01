/**
 * CardHoverShimmerCanvas — Hover 卡片特效：滑鼠追蹤星光反光（已修正捲軸座標與 DPR 對齊）
 */
class CardHoverShimmerCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9990);
    this.ctx = this.canvas.getContext('2d');
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.speedScale = options.speedScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.enabled = options.enabled ?? true;
    this.activeEl = null;
    this.mouse = { x: 0, y: 0 };
    this.glints = [];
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
    if (opts.inset !== undefined) this.inset = opts.inset;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) { this.glints = []; this.ctx.clearRect(0, 0, this.viewW, this.viewH); }
  }

  attach(selector = '.rune-card') {
    this.detach();
    this._onMove = (e) => {
      const cRect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - cRect.left;
      this.mouse.y = e.clientY - cRect.top;
      const el = e.target.closest(selector);
      if (el && el !== this.activeEl) this.resize();
      this.activeEl = el || null;
      if (this.enabled && this.activeEl && !this.rafId) this._loop();
    };
    this._onLeave = () => { this.activeEl = null; };
    document.addEventListener('pointermove', this._onMove);
    document.addEventListener('pointerleave', this._onLeave);
  }

  detach() {
    if (this._onMove) document.removeEventListener('pointermove', this._onMove);
    if (this._onLeave) document.removeEventListener('pointerleave', this._onLeave);
    this.activeEl = null;
  }

  _drawStar4(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
  }

  _loop() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    if (this.enabled && this.activeEl) {
      const cRect = this.canvas.getBoundingClientRect();
      const rect = this.activeEl.getBoundingClientRect();
      const x = rect.left - cRect.left + this.inset;
      const y = rect.top - cRect.top + this.inset;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, Math.max(4, rect.width - this.inset * 2), Math.max(4, rect.height - this.inset * 2)); ctx.clip();
      const r = Math.max(Math.max(4, rect.width - this.inset * 2), Math.max(4, rect.height - this.inset * 2)) * 0.65 * this.sizeScale;
      const g = ctx.createRadialGradient(this.mouse.x, this.mouse.y, 4, this.mouse.x, this.mouse.y, r);
      g.addColorStop(0, `rgba(255, 240, 190, ${0.26 * this.opacity})`);
      g.addColorStop(0.45, `rgba(212, 175, 55, ${0.09 * this.opacity})`);
      g.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, Math.max(4, rect.width - this.inset * 2), Math.max(4, rect.height - this.inset * 2));
      ctx.restore();

      if (Math.random() < 0.28) {
        this.glints.push({
          x: this.mouse.x + (Math.random() - 0.5) * 65,
          y: this.mouse.y + (Math.random() - 0.5) * 65,
          size: (3 + Math.random() * 5) * this.sizeScale,
          progress: 0
        });
      }
    }

    this.glints = this.glints.filter(gl => {
      gl.progress += 0.02 * (this.speedScale || 1);
      if (gl.progress >= 1) return false;
      const a = Math.sin(gl.progress * Math.PI) * this.opacity;
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#fff8dc';
      ctx.shadowBlur = 10; ctx.shadowColor = '#ffd700';
      this._drawStar4(ctx, gl.x, gl.y, gl.size * Math.sin(gl.progress * Math.PI));
      ctx.restore();
      return true;
    });

    if ((this.enabled && this.activeEl) || this.glints.length > 0) this.rafId = requestAnimationFrame(() => this._loop());
    else { this.rafId = null; ctx.clearRect(0, 0, this.viewW, this.viewH); }
  }
}

window.CardHoverShimmerCanvas = CardHoverShimmerCanvas;
