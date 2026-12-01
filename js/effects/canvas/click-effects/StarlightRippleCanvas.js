/**
 * StarlightRippleCanvas — 星光能量漣漪（支援速度、大小、濃淡、開關）
 */
class StarlightRippleCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9999);
    this.ctx = this.canvas.getContext('2d');
    this.speedScale = options.speedScale ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.enabled = options.enabled ?? true;
    this.waves = [];
    this.motes = [];
    this.pulses = [];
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
      this.waves = []; this.motes = []; this.pulses = [];
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  trigger(x, y) {
    if (!this.enabled) return;
    const baseFrames = Math.round(155 / Math.max(0.2, this.speedScale));
    const s = this.sizeScale;

    this.pulses.push({ x, y, progress: 0, maxR: 72 * s, duration: Math.round(baseFrames * 0.72) });

    [
      { delay: 0,  maxR: 150 * s, color: '255, 223, 128', width: 2.0, dashed: false },
      { delay: 14, maxR: 118 * s, color: '186, 230, 253', width: 1.4, dashed: false },
      { delay: 28, maxR: 88 * s,  color: '255, 244, 214', width: 1.0, dashed: true  }
    ].forEach(cfg => {
      this.waves.push({
        x, y,
        delay: Math.round(cfg.delay / Math.max(0.2, this.speedScale)),
        progress: 0,
        duration: baseFrames,
        maxR: cfg.maxR,
        color: cfg.color,
        width: cfg.width,
        dashed: cfg.dashed
      });
    });

    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const startDist = (10 + Math.random() * 24) * s;
      const speed = (0.28 + Math.random() * 0.58) * this.speedScale * s;
      this.motes.push({
        x: x + Math.cos(a) * startDist,
        y: y + Math.sin(a) * startDist,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 0.08 * this.speedScale,
        size: (i < 9 ? 4.5 + Math.random() * 5.5 : 1.4 + Math.random() * 1.8) * Math.sqrt(s),
        isStar: i < 9,
        progress: 0,
        duration: Math.round((120 + Math.random() * 60) / Math.max(0.2, this.speedScale)),
        twinklePhase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? '#fff3c4' : '#bae6fd'
      });
    }

    if (!this.rafId) this._loop();
  }

  _easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  _drawStar4(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.fill();
  }

  _loop() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.pulses = this.pulses.filter(p => {
      p.progress += 1 / p.duration;
      if (p.progress >= 1) return false;
      const r = 8 + p.maxR * this._easeOutQuart(p.progress);
      const a = Math.sin(p.progress * Math.PI) * 0.36 * this.opacity;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(255, 240, 185, ${a})`);
      g.addColorStop(0.5, `rgba(186, 230, 253, ${a * 0.45})`);
      g.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      return true;
    });

    this.waves = this.waves.filter(w => {
      if (w.delay > 0) { w.delay--; return true; }
      w.progress += 1 / w.duration;
      if (w.progress >= 1) return false;

      const eased = this._easeOutQuart(w.progress);
      const r = 6 + (w.maxR - 6) * eased;
      const fadeIn = Math.min(1, w.progress / 0.14);
      const fadeOut = Math.pow(1 - w.progress, 1.45);
      const alpha = fadeIn * fadeOut * 0.88 * this.opacity;

      ctx.save();
      ctx.strokeStyle = `rgba(${w.color}, ${alpha})`;
      ctx.lineWidth = Math.max(0.5, w.width * (1 - w.progress * 0.55));
      ctx.shadowBlur = 14;
      ctx.shadowColor = `rgba(${w.color}, ${alpha * 0.9})`;
      if (w.dashed) ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      return true;
    });

    this.motes = this.motes.filter(m => {
      m.progress += 1 / m.duration;
      if (m.progress >= 1) return false;
      m.x += m.vx; m.y += m.vy;
      m.vx *= 0.988; m.vy *= 0.988;

      const env = Math.sin(m.progress * Math.PI);
      const twinkle = 0.65 + 0.35 * Math.sin(m.progress * 10 + m.twinklePhase);
      const alpha = env * twinkle * this.opacity;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = m.color;
      if (m.isStar) this._drawStar4(ctx, m.x, m.y, m.size * (0.55 + 0.45 * env));
      else { ctx.beginPath(); ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      return true;
    });

    if (this.waves.length > 0 || this.motes.length > 0 || this.pulses.length > 0) {
      this.rafId = requestAnimationFrame(() => this._loop());
    } else {
      this.rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}

window.StarlightRippleCanvas = StarlightRippleCanvas;
