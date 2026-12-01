/**
 * GoldenDustCanvas — 金塵慢飄深藍夜空（溫潤金色光點緩緩升騰與呼吸閃爍）
 */
class GoldenDustCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.motes = [];
    this.rafId = null;
    this.running = false;
    this._onResize = () => this.resize();
    this.resize();
  }

  _createCanvas(zIndex) {
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;`;
    document.body.prepend(c);
    return c;
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.motes = Array.from({ length: 95 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 0.8 + Math.random() * 2.8,
      vy: 0.12 + Math.random() * 0.35,
      drift: Math.random() * Math.PI * 2,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.52
    }));
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    const bg = ctx.createRadialGradient(canvas.width * 0.5, canvas.height * 0.8, 20, canvas.width * 0.5, canvas.height * 0.5, Math.max(canvas.width, canvas.height) * 0.85);
    bg.addColorStop(0, '#161b30');
    bg.addColorStop(0.55, '#0a0e1d');
    bg.addColorStop(1, '#03040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const m of this.motes) {
      m.y -= m.vy;
      m.drift += 0.008;
      m.phase += 0.015;
      if (m.y < -15) { m.y = canvas.height + 15; m.x = Math.random() * canvas.width; }
      const x = m.x + Math.sin(m.drift) * 18;
      const a = m.alpha * (0.55 + 0.45 * Math.sin(m.phase));

      const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 3.2);
      g.addColorStop(0, `rgba(255, 232, 160, ${a})`);
      g.addColorStop(0.4, `rgba(212, 175, 55, ${a * 0.4})`);
      g.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, m.y, m.r * 3.2, 0, Math.PI * 2); ctx.fill();
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  start() { if (this.running) return; this.running = true; window.addEventListener('resize', this._onResize); this._loop(); }
  stop() { this.running = false; window.removeEventListener('resize', this._onResize); if (this.rafId) cancelAnimationFrame(this.rafId); }
}

window.GoldenDustCanvas = GoldenDustCanvas;
