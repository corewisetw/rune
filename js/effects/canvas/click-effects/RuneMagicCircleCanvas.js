/**
 * RuneMagicCircleCanvas — 盧恩旋轉魔法陣（支援速度、大小、濃淡、開關）
 * 用法：
 *   const fx = new RuneMagicCircleCanvas({ speedScale: 1.0, sizeScale: 1.0, opacity: 0.9, enabled: true });
 *   fx.trigger(x, y);
 *   fx.setConfig({ sizeScale: 1.3, opacity: 0.7, speedScale: 0.8, enabled: true });
 */
class RuneMagicCircleCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9999);
    this.ctx = this.canvas.getContext('2d');
    this.speedScale = options.speedScale ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.92;
    this.enabled = options.enabled ?? true;
    this.runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';
    this.circles = [];
    this.rafId = null;
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  _createOverlay(zIndex) {
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;`;
    document.body.appendChild(c);
    return c;
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setConfig(opts = {}) {
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.circles = [];
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  trigger(x, y, maxRadius = 128) {
    if (!this.enabled) return;
    this.circles.push({
      x, y,
      progress: 0,
      maxRadius: maxRadius * this.sizeScale,
      angle: Math.random() * Math.PI * 2,
      durationFrames: Math.round(145 / Math.max(0.2, this.speedScale))
    });
    if (!this.rafId) this._loop();
  }

  _easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  _loop() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.circles = this.circles.filter(c => {
      c.progress += 1 / c.durationFrames;
      if (c.progress >= 1) return false;

      const eased = this._easeOutCubic(Math.min(1, c.progress * 1.15));
      const radius = 14 * this.sizeScale + (c.maxRadius - 14 * this.sizeScale) * eased;
      const fadeIn = Math.min(1, c.progress / 0.18);
      const fadeOut = c.progress > 0.45 ? Math.max(0, 1 - (c.progress - 0.45) / 0.55) : 1;
      const alpha = fadeIn * fadeOut * this.opacity;

      c.angle += 0.011 * this.speedScale;

      ctx.save();
      ctx.translate(c.x, c.y);

      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.1);
      glow.addColorStop(0, `rgba(255, 226, 130, ${alpha * 0.16})`);
      glow.addColorStop(0.65, `rgba(212, 175, 55, ${alpha * 0.06})`);
      glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(c.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#f8d775';
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#d4af37';

      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, radius * 0.70, 0, Math.PI * 2); ctx.stroke();

      ctx.save();
      ctx.rotate(-c.angle * 0.6);
      for (let t = 0; t < 2; t++) {
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + (t * Math.PI) / 3;
          const px = Math.cos(a) * radius * 0.70;
          const py = Math.sin(a) * radius * 0.70;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#fff5cc';
      ctx.font = `${Math.max(10, radius * 0.145)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const n = this.runes.length;
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI * 2) / n;
        ctx.save();
        ctx.rotate(a);
        ctx.fillText(this.runes[i], 0, -radius * 0.81);
        ctx.restore();
      }

      ctx.restore();
      return true;
    });

    if (this.circles.length > 0) {
      this.rafId = requestAnimationFrame(() => this._loop());
    } else {
      this.rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}

window.RuneMagicCircleCanvas = RuneMagicCircleCanvas;
