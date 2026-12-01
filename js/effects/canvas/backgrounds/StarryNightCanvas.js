/**
 * StarryNightCanvas — 閃爍深邃星空 + 隨機金色流星
 */
class StarryNightCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.starCount = options.starCount || 220;
    this.shootingStarChance = options.shootingStarChance ?? 0.008;
    this.stars = [];
    this.shootingStars = [];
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
    this.stars = Array.from({ length: this.starCount }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 0.4 + Math.random() * 1.5,
      alpha: 0.2 + Math.random() * 0.8,
      speed: 0.003 + Math.random() * 0.012,
      dir: Math.random() > 0.5 ? 1 : -1,
      hue: Math.random() > 0.75 ? '255, 225, 150' : '255, 255, 255'
    }));
  }

  spawnShootingStar() {
    this.shootingStars.push({
      x: Math.random() * this.canvas.width * 0.85,
      y: Math.random() * this.canvas.height * 0.45,
      length: 55 + Math.random() * 85,
      speed: 6 + Math.random() * 6,
      alpha: 1
    });
  }

  _loop() {
    if (!this.running) return;
    const { ctx, canvas } = this;
    const g = ctx.createLinearGradient(0, 0, canvas.width * 0.3, canvas.height);
    g.addColorStop(0, '#0a0e27');
    g.addColorStop(0.5, '#15152b');
    g.addColorStop(1, '#000000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const s of this.stars) {
      s.alpha += s.speed * s.dir;
      if (s.alpha >= 1 || s.alpha <= 0.15) s.dir *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.hue}, ${s.alpha})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = `rgba(${s.hue}, ${s.alpha * 0.8})`;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    if (Math.random() < this.shootingStarChance) this.spawnShootingStar();

    this.shootingStars = this.shootingStars.filter(st => {
      st.x += st.speed;
      st.y += st.speed * 0.48;
      st.alpha -= 0.015;
      if (st.alpha <= 0) return false;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.length, st.y - st.length * 0.48);
      grad.addColorStop(0, `rgba(255, 245, 210, ${st.alpha})`);
      grad.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.length, st.y - st.length * 0.48);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();
      return true;
    });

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

window.StarryNightCanvas = StarryNightCanvas;
