/**
 * SacredOrbitCanvas — 神聖星軌慢旋（極微慢轉的天體星塵與遠空星光，靜謐冥想氛圍）
 */
class SacredOrbitCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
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
    const maxR = Math.hypot(this.canvas.width, this.canvas.height) * 0.65;
    this.stars = Array.from({ length: 180 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * maxR,
      speed: 0.00025 + Math.random() * 0.00045,
      size: 0.5 + Math.random() * 1.4,
      alpha: 0.22 + Math.random() * 0.72,
      gold: Math.random() > 0.65
    }));
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.5;

    const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, Math.max(canvas.width, canvas.height) * 0.75);
    bg.addColorStop(0, '#0f1429');
    bg.addColorStop(0.55, '#070a17');
    bg.addColorStop(1, '#020308');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const s of this.stars) {
      s.angle += s.speed;
      const x = cx + Math.cos(s.angle) * s.radius;
      const y = cy + Math.sin(s.angle) * s.radius;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = s.gold ? `rgba(255, 224, 145, ${s.alpha})` : `rgba(220, 236, 255, ${s.alpha})`;
      ctx.fill();
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  start() { if (this.running) return; this.running = true; window.addEventListener('resize', this._onResize); this._loop(); }
  stop() { this.running = false; window.removeEventListener('resize', this._onResize); if (this.rafId) cancelAnimationFrame(this.rafId); }
}

window.SacredOrbitCanvas = SacredOrbitCanvas;
