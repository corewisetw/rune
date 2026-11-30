/**
 * CardPortalRevealCanvas — 翻牌特效 3：星辰圓陣傳送門展開
 * 特色：從卡片中心綻放一道金色符文圓陣光環，緩慢向外擴張揭曉牌面。
 */
class CardPortalRevealCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.duration = options.duration ?? 1400;
    this.speedScale = options.speedScale ?? 1.0;
    this.opacity = options.opacity ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.radius = options.radius ?? 14;
    this.isFlipped = Boolean(options.initialFlipped);
    this.isAnimating = false;
    this.progress = this.isFlipped ? 1 : 0;
    this.rafId = null;

    this.backImg = new Image();
    this.frontImg = new Image();
    this.backLoaded = false; this.frontLoaded = false;
    this.backImg.onload = () => { this.backLoaded = true; this.render(); };
    this.frontImg.onload = () => { this.frontLoaded = true; this.render(); };
    if (options.backSrc) this.backImg.src = options.backSrc;
    if (options.frontSrc) this.frontImg.src = options.frontSrc;
  }

  setConfig(opts = {}) {
    if (opts.speedScale !== undefined) this.speedScale = Math.max(0.25, opts.speedScale);
    if (opts.duration !== undefined) this.duration = opts.duration;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.inset !== undefined) { this.inset = opts.inset; if (!this.isAnimating) this.render(); }
  }

  flip(onComplete) {
    if (this.isAnimating) return;
    this.isAnimating = true;
    const startVal = this.isFlipped ? 1 : 0;
    const endVal = this.isFlipped ? 0 : 1;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / (this.duration / Math.max(0.25, this.speedScale)));
      const eased = 1 - Math.pow(1 - t, 3);
      this.progress = startVal + (endVal - startVal) * eased;
      this.render(t > 0 && t < 1);
      if (t < 1) this.rafId = requestAnimationFrame(tick);
      else {
        this.isFlipped = endVal === 1;
        this.isAnimating = false;
        this.progress = endVal;
        this.render(false);
        if (typeof onComplete === 'function') onComplete(this.isFlipped);
      }
    };
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(tick);
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  render(active = false) {
    const { ctx, canvas } = this;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const pad = Math.max(0, this.inset || 0);
    ctx.save();
    if (pad > 0) { const sc = Math.max(0.5, (w - pad * 2) / w); ctx.translate(w / 2, h / 2); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2); }
    ctx.globalAlpha = this.opacity ?? 1.0;

    ctx.save();
    this._roundRectPath(ctx, 0, 0, w, h, this.radius);
    ctx.clip();

    if (this.backLoaded) ctx.drawImage(this.backImg, 0, 0, w, h);

    const maxR = Math.hypot(w, h) * 0.56;
    const curR = maxR * this.progress;

    if (this.frontLoaded && curR > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, curR, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(this.frontImg, 0, 0, w, h);
      ctx.restore();
    }

    if (active && curR > 2 && curR < maxR * 0.98) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 226, 130, 0.95)';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 18;
      ctx.shadowColor = '#ffd700';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, curR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.max(2, curR - 8), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
      ctx.restore();
  }
}

window.CardPortalRevealCanvas = CardPortalRevealCanvas;
