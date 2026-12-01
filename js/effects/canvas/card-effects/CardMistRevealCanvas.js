/**
 * CardMistRevealCanvas — 翻牌特效 5：神聖星霧柔化顯影
 * 特色：柔和的金色星霧掠過卡面，伴隨漂浮光點，讓牌背優雅淡出、盧恩符石緩慢浮現。
 */
class CardMistRevealCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.duration = options.duration ?? 1450;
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
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      this.progress = startVal + (endVal - startVal) * eased;
      this.render(t);
      if (t < 1) this.rafId = requestAnimationFrame(tick);
      else {
        this.isFlipped = endVal === 1;
        this.isAnimating = false;
        this.progress = endVal;
        this.render(0);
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

  render(t = 0) {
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

    if (this.backLoaded) {
      ctx.globalAlpha = 1 - this.progress;
      ctx.drawImage(this.backImg, 0, 0, w, h);
    }
    if (this.frontLoaded) {
      ctx.globalAlpha = this.progress;
      ctx.drawImage(this.frontImg, 0, 0, w, h);
    }
    ctx.globalAlpha = 1;

    if (t > 0 && t < 1) {
      const mistAlpha = Math.sin(t * Math.PI);
      for (let i = 0; i < 4; i++) {
        const mx = w * (0.2 + 0.6 * ((t + i * 0.27) % 1));
        const my = h * (0.18 + i * 0.22);
        const rad = w * (0.45 + 0.15 * Math.sin(t * 6 + i));
        const g = ctx.createRadialGradient(mx, my, 4, mx, my, rad);
        g.addColorStop(0, `rgba(255, 240, 195, ${mistAlpha * 0.34})`);
        g.addColorStop(0.55, `rgba(186, 230, 253, ${mistAlpha * 0.14})`);
        g.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.restore();
      ctx.restore();
  }
}

window.CardMistRevealCanvas = CardMistRevealCanvas;
