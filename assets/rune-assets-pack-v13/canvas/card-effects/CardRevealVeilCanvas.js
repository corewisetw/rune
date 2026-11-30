/**
 * CardRevealVeilCanvas — 金色光幕星塵揭曉翻牌動畫（滿版貼齊邊緣）
 */
class CardRevealVeilCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    if (!this.canvas) throw new Error('CardRevealVeilCanvas 需要傳入 canvas 元素');
    this.ctx = this.canvas.getContext('2d');
    this.duration = options.duration ?? 1400;
    this.speedScale = options.speedScale ?? 1.0;
    this.opacity = options.opacity ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.radius = options.radius ?? 14;
    this.isFlipped = Boolean(options.initialFlipped);
    this.isAnimating = false;
    this.sweep = this.isFlipped ? 1 : 0;
    this.motes = [];
    this.rafId = null;

    this.backImg = new Image();
    this.frontImg = new Image();
    this.backLoaded = false;
    this.frontLoaded = false;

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
      this.sweep = startVal + (endVal - startVal) * eased;

      if (t < 0.92) {
        const beamX = this.canvas.width * this.sweep;
        for (let i = 0; i < 3; i++) {
          this.motes.push({
            x: beamX + (Math.random() - 0.5) * 10,
            y: Math.random() * this.canvas.height,
            vx: (endVal > startVal ? -1 : 1) * (0.4 + Math.random() * 1.4),
            vy: (Math.random() - 0.5) * 0.9,
            r: 1 + Math.random() * 2.2,
            alpha: 0.95
          });
        }
      }

      this.render(t > 0 && t < 1);
      if (t < 1 || this.motes.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.isFlipped = endVal === 1;
        this.isAnimating = false;
        this.sweep = endVal;
        this.render(false);
        if (typeof onComplete === 'function') onComplete(this.isFlipped);
      }
    };

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(tick);
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  render(showBeam = false) {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const pad = Math.max(0, this.inset || 0);
    ctx.save();
    if (pad > 0) { const sc = Math.max(0.5, (w - pad * 2) / w); ctx.translate(w / 2, h / 2); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2); }
    ctx.globalAlpha = this.opacity ?? 1.0;

    const cardW = w - 2;
    const cardH = h - 2;
    const splitX = 1 + cardW * this.sweep;

    ctx.save();
    this._roundRectPath(ctx, 1, 1, cardW, cardH, this.radius);
    ctx.clip();

    if (this.backLoaded) ctx.drawImage(this.backImg, 1, 1, cardW, cardH);

    if (this.frontLoaded && this.sweep > 0.001) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(1, 1, cardW * this.sweep, cardH);
      ctx.clip();
      ctx.drawImage(this.frontImg, 1, 1, cardW, cardH);
      ctx.restore();
    }

    if (showBeam) {
      const grad = ctx.createLinearGradient(splitX - 28, 1, splitX + 28, 1);
      grad.addColorStop(0, 'rgba(255, 215, 100, 0)');
      grad.addColorStop(0.5, 'rgba(255, 243, 196, 0.85)');
      grad.addColorStop(1, 'rgba(255, 215, 100, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(splitX - 28, 1, 56, cardH);
    }
    ctx.restore();

    this.motes = this.motes.filter(m => {
      m.x += m.vx; m.y += m.vy; m.alpha -= 0.02;
      if (m.alpha <= 0) return false;
      ctx.save();
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = '#fff0b3';
      ctx.shadowBlur = 8; ctx.shadowColor = '#ffd700';
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });
      ctx.restore();
  }
}

window.CardRevealVeilCanvas = CardRevealVeilCanvas;
