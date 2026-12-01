/**
 * CardFlipCanvas — Canvas 3D 透視流光翻牌動畫（滿版貼齊邊緣，搭配 Hover 流光零縫隙）
 */
class CardFlipCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    if (!this.canvas) throw new Error('CardFlipCanvas 需要傳入 canvas 元素');
    this.ctx = this.canvas.getContext('2d');
    this.duration = options.duration ?? 1100;
    this.speedScale = options.speedScale ?? 1.0;
    this.opacity = options.opacity ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.radius = options.radius ?? 14;
    this.isFlipped = Boolean(options.initialFlipped);
    this.isAnimating = false;
    this.progress = this.isFlipped ? 1 : 0;
    this.sparks = [];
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
    let burstDone = false;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / (this.duration / Math.max(0.25, this.speedScale)));
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.progress = startVal + (endVal - startVal) * eased;

      if (!burstDone && t >= 0.48) {
        burstDone = true;
        this._spawnRevealSparks();
      }
      this.render();

      if (t < 1 || this.sparks.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.isFlipped = endVal === 1;
        this.isAnimating = false;
        this.progress = endVal;
        this.render();
        if (typeof onComplete === 'function') onComplete(this.isFlipped);
      }
    };

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(tick);
  }

  _spawnRevealSparks() {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.0 + Math.random() * 2.8;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 18,
        y: cy + (Math.random() - 0.5) * (this.canvas.height * 0.5),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 1.5 + Math.random() * 2.4,
        alpha: 1
      });
    }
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

  render() {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const pad = Math.max(0, this.inset || 0);
    ctx.save();
    if (pad > 0) { const sc = Math.max(0.5, (w - pad * 2) / w); ctx.translate(w / 2, h / 2); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2); }
    ctx.globalAlpha = this.opacity ?? 1.0;

    const angle = this.progress * Math.PI;
    const scaleX = Math.max(0.015, Math.abs(Math.cos(angle)));
    const lift = Math.sin(angle);
    const showFront = this.progress >= 0.5;
    const img = showFront ? this.frontImg : this.backImg;
    const ready = showFront ? this.frontLoaded : this.backLoaded;

    const cardW = w - 2;
    const cardH = h - 2;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scaleX, 1 - lift * 0.02);

    ctx.save();
    this._roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, this.radius);
    ctx.clip();
    if (ready) ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);

    if (lift > 0.02) {
      const sheenX = -cardW / 2 + (1 - this.progress) * cardW * 1.4 - cardW * 0.2;
      const grad = ctx.createLinearGradient(sheenX - 60, -cardH / 2, sheenX + 60, cardH / 2);
      grad.addColorStop(0, 'rgba(255, 235, 160, 0)');
      grad.addColorStop(0.5, `rgba(255, 240, 185, ${lift * 0.42})`);
      grad.addColorStop(1, 'rgba(255, 235, 160, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
    }
    ctx.restore();
    ctx.restore();

    this.sparks = this.sparks.filter(s => {
      s.x += s.vx; s.y += s.vy; s.vx *= 0.97; s.vy *= 0.97; s.alpha -= 0.022;
      if (s.alpha <= 0) return false;
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#ffe58f';
      ctx.shadowBlur = 8; ctx.shadowColor = '#ffd700';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });
      ctx.restore();
  }
}

window.CardFlipCanvas = CardFlipCanvas;
