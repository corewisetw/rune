/**
 * CardGoldenRiseCanvas — 翻牌特效：金光浮現（柔光由下而上漫開＋星塵緩升）
 * 特色：柔和的金色光暈由下往上緩緩升起並照亮卡面，伴隨細微向上飄升的金粉。
 *
 * [fix] isReversed 支援：逆位卡牌 CSS rotate(180deg)，畫布坐標對應視覺方向相反。
 *   isReversed=false → lineY 從 h→0（畫布下到上 = 視覺下到上）
 *   isReversed=true  → lineY 從 0→h（畫布上到下 = 視覺下到上，因 180° 翻轉）
 *   效果一律視覺下到上，不受顛倒影響。
 */
class CardGoldenRiseCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas;
    if (!this.canvas) throw new Error('CardGoldenRiseCanvas 需要傳入 canvas 元素');
    this.ctx = this.canvas.getContext('2d');
    this.duration = options.duration ?? 1550;
    this.speedScale = options.speedScale ?? 1.0;
    this.opacity = options.opacity ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.radius = options.radius ?? 14;
    this.isReversed = Boolean(options.isReversed); // [fix] 逆位時畫布坐標方向對調
    this.isFlipped = Boolean(options.initialFlipped);
    this.isAnimating = false;
    this.progress = this.isFlipped ? 1 : 0;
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
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      this.progress = startVal + (endVal - startVal) * eased;

      if (t < 0.9) {
        // [fix] 逆位：lineY 從上往下 = 視覺下往上（因 CSS 180°）
        const lineY = this.isReversed
          ? this.canvas.height * this.progress
          : this.canvas.height * (1 - this.progress);
        for (let i = 0; i < 3; i++) {
          this.motes.push({
            x: Math.random() * this.canvas.width,
            y: lineY + (Math.random() - 0.5) * 26,
            vx: (Math.random() - 0.5) * 0.45,
            vy: this.isReversed ? (0.45 + Math.random() * 0.95) : (-0.45 - Math.random() * 0.95),
            r: 1.0 + Math.random() * 2.0,
            alpha: 0.92
          });
        }
      }

      this.render(t);
      if (t < 1 || this.motes.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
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

    if (this.backLoaded) ctx.drawImage(this.backImg, 0, 0, w, h);

    // [fix] isReversed → lineY 從上往下（視覺下到上，因 CSS 180°）
    const lineY = this.isReversed
      ? h * this.progress
      : h * (1 - this.progress);
    if (this.frontLoaded && this.progress > 0.001) {
      // 揭開遮罩：逆位從上揭（= 視覺下揭），正位從下揭
      ctx.save();
      ctx.beginPath();
      if (this.isReversed) {
        ctx.rect(0, 0, w, lineY);       // 揭開上半（視覺下半）
      } else {
        ctx.rect(0, lineY, w, h - lineY); // 揭開下半（視覺下半）
      }
      ctx.clip();
      ctx.drawImage(this.frontImg, 0, 0, w, h);
      ctx.restore();
    }

    // 柔和金色升騰光帶（不刺眼、無火燒感）
    if (t > 0 && t < 1) {
      const env = Math.sin(t * Math.PI);
      const bandH = 64;
      const g = ctx.createLinearGradient(0, lineY - bandH, 0, lineY + bandH);
      g.addColorStop(0, 'rgba(255, 224, 130, 0)');
      g.addColorStop(0.45, `rgba(255, 240, 185, ${0.55 * env})`);
      g.addColorStop(0.55, `rgba(255, 215, 100, ${0.65 * env})`);
      g.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, lineY - bandH, w, bandH * 2);
    }

    // 向上飄散的細緻金粉
    this.motes = this.motes.filter(m => {
      m.x += m.vx; m.y += m.vy; m.alpha -= 0.016;
      if (m.alpha <= 0) return false;
      ctx.save();
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = '#fff3c4';
      ctx.shadowBlur = 10; ctx.shadowColor = '#ffd700';
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });

    ctx.restore();
      ctx.restore();
  }
}

window.CardGoldenRiseCanvas = CardGoldenRiseCanvas;
