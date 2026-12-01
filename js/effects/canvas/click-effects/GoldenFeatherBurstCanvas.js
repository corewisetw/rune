/**
 * GoldenFeatherBurstCanvas — 點擊特效：星羽光塵飄落（奧丁渡鴉星光羽毛慢飄版）
 * 支援：speedScale、sizeScale、opacity、enabled
 */
class GoldenFeatherBurstCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9999);
    this.ctx = this.canvas.getContext('2d');
    this.speedScale = options.speedScale ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.92;
    this.enabled = options.enabled ?? true;
    this.feathers = [];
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
    if (!this.enabled) { this.feathers = []; this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); }
  }

  trigger(x, y, count = 8) {
    if (!this.enabled) return;
    const s = this.sizeScale;
    const dur = Math.round(165 / Math.max(0.25, this.speedScale));
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = (0.55 + Math.random() * 0.75) * this.speedScale * s;
      this.feathers.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.7 - 0.35 * this.speedScale,
        swayPhase: Math.random() * Math.PI * 2,
        rot: a,
        len: (16 + Math.random() * 10) * Math.sqrt(s),
        wid: (4.5 + Math.random() * 2.5) * Math.sqrt(s),
        progress: 0,
        duration: dur + Math.round(Math.random() * 35),
        color: i % 2 === 0 ? '#fde68a' : '#e0f2fe'
      });
    }
    if (!this.rafId) this._loop();
  }

  _loop() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.feathers = this.feathers.filter(f => {
      f.progress += 1 / f.duration;
      if (f.progress >= 1) return false;
      f.swayPhase += 0.04 * this.speedScale;
      f.x += f.vx + Math.sin(f.swayPhase) * 0.45 * this.speedScale;
      f.y += f.vy + 0.32 * this.speedScale;
      f.vx *= 0.985;
      f.vy *= 0.985;
      const env = Math.sin(f.progress * Math.PI);

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot + Math.sin(f.swayPhase) * 0.25);
      ctx.globalAlpha = env * 0.9 * this.opacity;
      ctx.strokeStyle = f.color;
      ctx.fillStyle = f.color;
      ctx.shadowBlur = 10; ctx.shadowColor = f.color;

      // 羽瓣輪廓
      ctx.beginPath();
      ctx.moveTo(-f.len * 0.55, 0);
      ctx.quadraticCurveTo(0, -f.wid, f.len * 0.55, 0);
      ctx.quadraticCurveTo(0, f.wid * 0.75, -f.len * 0.55, 0);
      ctx.globalAlpha = env * 0.42 * this.opacity;
      ctx.fill();

      // 羽軸細線
      ctx.globalAlpha = env * 0.95 * this.opacity;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-f.len * 0.65, 0);
      ctx.lineTo(f.len * 0.55, 0);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    if (this.feathers.length > 0) this.rafId = requestAnimationFrame(() => this._loop());
    else { this.rafId = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
}

window.GoldenFeatherBurstCanvas = GoldenFeatherBurstCanvas;
