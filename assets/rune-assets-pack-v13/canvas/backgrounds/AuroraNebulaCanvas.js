/**
 * AuroraNebulaCanvas — 北歐暗夜星光極光（流動極光絲帶 + 閃爍星光）
 * 用法：const bg = new AuroraNebulaCanvas(); bg.start();
 */
class AuroraNebulaCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.time = 0;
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
    this.stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 0.4 + Math.random() * 1.4,
      a: 0.25 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.5
    }));
  }

  _drawRibbon(yBase, amp, freq, speed, color1, color2) {
    const { ctx, canvas, time } = this;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width; x += 24) {
      const y = yBase + Math.sin(x * freq + time * speed) * amp + Math.cos(x * freq * 0.5 - time * speed * 0.7) * (amp * 0.5);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, yBase - amp * 1.6, 0, yBase + amp * 2.8);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.35, color1);
    grad.addColorStop(0.7, color2);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.globalCompositeOperation = 'screen';
    ctx.fill();
    ctx.restore();
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    this.time += 0.008;

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#040814');
    bg.addColorStop(0.6, '#081221');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const s of this.stars) {
      const twinkle = 0.4 + 0.6 * Math.sin(this.time * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225, 242, 255, ${s.a * twinkle})`;
      ctx.fill();
    }

    this._drawRibbon(canvas.height * 0.30, 55, 0.0030, 0.8, 'rgba(16, 185, 129, 0.16)', 'rgba(56, 189, 248, 0.06)');
    this._drawRibbon(canvas.height * 0.45, 70, 0.0023, -0.55, 'rgba(139, 92, 246, 0.14)', 'rgba(20, 184, 166, 0.05)');
    this._drawRibbon(canvas.height * 0.22, 42, 0.0040, 0.45, 'rgba(212, 175, 55, 0.08)', 'rgba(99, 102, 241, 0.04)');

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  start() {
    if (this.running) return;
    this.running = true;
    window.addEventListener('resize', this._onResize);
    this._loop();
  }

  stop() {
    this.running = false;
    window.removeEventListener('resize', this._onResize);
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}

window.AuroraNebulaCanvas = AuroraNebulaCanvas;
