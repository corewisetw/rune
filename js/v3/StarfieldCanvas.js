/**
 * StarfieldCanvas — 星空閃爍粒子
 *
 * 在冥想背景上疊加隨機閃爍星點，營造夜空氛圍。
 */
class StarfieldCanvas {
  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this._dpr    = Math.min(window.devicePixelRatio || 1, 2);
    this._W      = 0;
    this._H      = 0;
    this._stars  = [];
    this._active = false;
    this._rafId  = null;
    this._last   = 0;

    this._onResize = () => { this._resize(); this._init(); };
    window.addEventListener('resize', this._onResize);
    this._resize();
  }

  _resize() {
    const dpr  = this._dpr;
    const rect = this.canvas.getBoundingClientRect();
    const w    = rect.width  || window.innerWidth;
    const h    = rect.height || window.innerHeight;
    this._W    = w;
    this._H    = h;
    this.canvas.width  = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _init(count = 160) {
    this._stars = Array.from({ length: count }, () => ({
      x:    Math.random() * this._W,
      y:    Math.random() * this._H,
      r:    0.3 + Math.random() * 1.4,
      phi:  Math.random() * Math.PI * 2,
      spd:  0.22 + Math.random() * 0.65,
      base: 0.2  + Math.random() * 0.5,
    }));
  }

  start() {
    this._active = true;
    this._init();
    this._loop(0);
  }

  stop() {
    this._active = false;
    cancelAnimationFrame(this._rafId);
  }

  _loop(now) {
    this._rafId = requestAnimationFrame(t => {
      if (!this._active) return;
      const dt = Math.min((t - this._last) / 1000, 0.05); // cap dt 避免跳幀
      this._last = t;
      this._draw(dt);
      this._loop(t);
    });
  }

  _draw(dt) {
    const { ctx, _W: W, _H: H } = this;
    ctx.clearRect(0, 0, W, H);

    for (const s of this._stars) {
      s.phi += s.spd * dt;
      const a = s.base * (0.3 + 0.7 * (Math.sin(s.phi) * 0.5 + 0.5));

      // 星點
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,245,220,${a.toFixed(3)})`;
      ctx.fill();

      // 較大星星加光暈
      if (s.r > 0.85) {
        const rg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        rg.addColorStop(0, `rgba(255,245,210,${(a * 0.28).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(255,245,210,0)');
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = rg;
        ctx.fill();
      }
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
  }
}
