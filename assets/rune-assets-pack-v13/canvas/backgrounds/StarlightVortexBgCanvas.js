/**
 * StarlightVortexBgCanvas — 星河螺旋星雲（清晰可見的深藍金色銀河旋臂緩慢旋轉）
 */
class StarlightVortexBgCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.time = 0;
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
    const maxR = Math.hypot(this.canvas.width, this.canvas.height) * 0.56;
    this.stars = Array.from({ length: 240 }, (_, i) => {
      const arm = i % 3;
      const dist = Math.pow(Math.random(), 0.72) * maxR;
      const armAngle = (arm * Math.PI * 2) / 3 + dist * 0.0065 + (Math.random() - 0.5) * 0.65;
      return {
        armAngle,
        dist,
        size: 0.7 + Math.random() * 1.9,
        alpha: 0.25 + Math.random() * 0.7,
        color: Math.random() > 0.45 ? '255, 224, 140' : (Math.random() > 0.5 ? '147, 197, 253' : '216, 180, 254')
      };
    });
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    this.time += 0.0012;
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.5;

    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(canvas.width, canvas.height) * 0.75);
    bg.addColorStop(0, '#171738');
    bg.addColorStop(0.45, '#0b0d22');
    bg.addColorStop(1, '#020309');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 中心柔光核心
    const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, 240);
    core.addColorStop(0, 'rgba(255, 226, 148, 0.14)');
    core.addColorStop(0.5, 'rgba(129, 140, 248, 0.07)');
    core.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, 240, 0, Math.PI * 2); ctx.fill();

    for (const s of this.stars) {
      const a = s.armAngle + this.time;
      const x = cx + Math.cos(a) * s.dist;
      const y = cy + Math.sin(a) * s.dist * 0.72;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = `rgba(${s.color}, ${s.alpha * 0.8})`;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  start() { if (this.running) return; this.running = true; window.addEventListener('resize', this._onResize); this._loop(); }
  stop() { this.running = false; window.removeEventListener('resize', this._onResize); if (this.rafId) cancelAnimationFrame(this.rafId); }
}

window.StarlightVortexBgCanvas = StarlightVortexBgCanvas;
