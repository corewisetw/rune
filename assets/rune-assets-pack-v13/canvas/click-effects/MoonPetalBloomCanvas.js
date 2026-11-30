/**
 * MoonPetalBloomCanvas — 點擊特效：月光花瓣綻放（柔美慢速版）
 * 特色：珍珠白與淡金色的微光花瓣從點擊處優雅綻開並隨風緩慢飄散淡出。
 * 支援：speedScale、sizeScale、opacity、enabled
 */
class MoonPetalBloomCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9999);
    this.ctx = this.canvas.getContext('2d');
    this.speedScale = options.speedScale ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.enabled = options.enabled ?? true;
    this.petals = [];
    this.halos = [];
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

  resize() { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; }

  setConfig(opts = {}) {
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) { this.petals = []; this.halos = []; this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); }
  }

  trigger(x, y, count = 12) {
    if (!this.enabled) return;
    const s = this.sizeScale;
    const dur = Math.round(150 / Math.max(0.25, this.speedScale));
    this.halos.push({ x, y, progress: 0, duration: Math.round(dur * 0.7), maxR: 80 * s });

    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = (0.55 + Math.random() * 0.85) * this.speedScale * s;
      this.petals.push({
        x, y,
        vx: Math.cos(a) * dist,
        vy: Math.sin(a) * dist - 0.15 * this.speedScale,
        angle: a,
        spin: (Math.random() - 0.5) * 0.025 * this.speedScale,
        len: (9 + Math.random() * 7) * Math.sqrt(s),
        wid: (4 + Math.random() * 3) * Math.sqrt(s),
        progress: 0,
        duration: dur + Math.round(Math.random() * 30),
        color: i % 2 === 0 ? '#fff5d6' : '#dbeafe'
      });
    }
    if (!this.rafId) this._loop();
  }

  _loop() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.halos = this.halos.filter(h => {
      h.progress += 1 / h.duration;
      if (h.progress >= 1) return false;
      const r = 10 + h.maxR * (1 - Math.pow(1 - h.progress, 3));
      const a = Math.sin(h.progress * Math.PI) * 0.28 * this.opacity;
      const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r);
      g.addColorStop(0, `rgba(255, 244, 214, ${a})`);
      g.addColorStop(1, 'rgba(219, 234, 254, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.fill();
      return true;
    });

    this.petals = this.petals.filter(p => {
      p.progress += 1 / p.duration;
      if (p.progress >= 1) return false;
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.986; p.vy *= 0.986;
      p.angle += p.spin;
      const env = Math.sin(p.progress * Math.PI);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = env * 0.88 * this.opacity;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10; ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.moveTo(-p.len / 2, 0);
      ctx.quadraticCurveTo(0, -p.wid, p.len / 2, 0);
      ctx.quadraticCurveTo(0, p.wid, -p.len / 2, 0);
      ctx.fill();
      ctx.restore();
      return true;
    });

    if (this.petals.length > 0 || this.halos.length > 0) this.rafId = requestAnimationFrame(() => this._loop());
    else { this.rafId = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
}

window.MoonPetalBloomCanvas = MoonPetalBloomCanvas;
