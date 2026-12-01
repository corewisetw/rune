/**
 * NordicSnowfallCanvas — 北歐靜謐星雪（細緻冰藍與暖白微光雪粒緩慢飄落）
 */
class NordicSnowfallCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.flakes = [];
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
    this.flakes = Array.from({ length: 110 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 0.7 + Math.random() * 2.0,
      vy: 0.22 + Math.random() * 0.55,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.005 + Math.random() * 0.01,
      alpha: 0.2 + Math.random() * 0.65,
      tint: Math.random() > 0.75 ? '255, 240, 200' : '215, 238, 255'
    }));
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#070d1c');
    bg.addColorStop(0.6, '#0c1629');
    bg.addColorStop(1, '#03060d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const f of this.flakes) {
      f.y += f.vy;
      f.sway += f.swaySpeed;
      f.x += Math.sin(f.sway) * 0.35;
      if (f.y > canvas.height + 10) { f.y = -10; f.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${f.tint}, ${f.alpha})`;
      ctx.fill();
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  start() { if (this.running) return; this.running = true; window.addEventListener('resize', this._onResize); this._loop(); }
  stop() { this.running = false; window.removeEventListener('resize', this._onResize); if (this.rafId) cancelAnimationFrame(this.rafId); }
}

window.NordicSnowfallCanvas = NordicSnowfallCanvas;
