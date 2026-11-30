/**
 * RuneAscendCanvas — 點擊特效：古符文光柱浮升（慢速神秘版）
 * 特色：點擊處泛起柔和金光底座，數個發光古盧恩符文緩緩向上飄升並消融於星塵中。
 * 支援：speedScale、sizeScale、opacity、enabled
 */
class RuneAscendCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9999);
    this.ctx = this.canvas.getContext('2d');
    this.speedScale = options.speedScale ?? 1.0;
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.92;
    this.enabled = options.enabled ?? true;
    this.chars = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛞᛟ';
    this.items = [];
    this.bases = [];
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
    if (!this.enabled) { this.items = []; this.bases = []; this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); }
  }

  trigger(x, y, count = 6) {
    if (!this.enabled) return;
    const s = this.sizeScale;
    const dur = Math.round(155 / Math.max(0.25, this.speedScale));
    this.bases.push({ x, y, progress: 0, duration: Math.round(dur * 0.75), rx: 52 * s, ry: 18 * s });

    for (let i = 0; i < count; i++) {
      this.items.push({
        char: this.chars[Math.floor(Math.random() * this.chars.length)],
        x: x + (Math.random() - 0.5) * 64 * s,
        y: y + (Math.random() - 0.5) * 18 * s,
        vy: (0.45 + Math.random() * 0.55) * this.speedScale * s,
        sway: Math.random() * Math.PI * 2,
        size: (15 + Math.random() * 10) * Math.sqrt(s),
        progress: 0,
        duration: dur + Math.round(Math.random() * 35),
        color: i % 3 === 0 ? '#bae6fd' : '#fde68a'
      });
    }
    if (!this.rafId) this._loop();
  }

  _loop() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.bases = this.bases.filter(b => {
      b.progress += 1 / b.duration;
      if (b.progress >= 1) return false;
      const a = Math.sin(b.progress * Math.PI) * 0.55 * this.opacity;
      const scale = 0.5 + 0.6 * (1 - Math.pow(1 - b.progress, 3));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.4;
      ctx.shadowBlur = 14; ctx.shadowColor = '#d4af37';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.rx * scale, b.ry * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.items = this.items.filter(it => {
      it.progress += 1 / it.duration;
      if (it.progress >= 1) return false;
      it.y -= it.vy;
      it.sway += 0.03 * this.speedScale;
      const px = it.x + Math.sin(it.sway) * 7;
      const env = Math.sin(it.progress * Math.PI);

      ctx.save();
      ctx.globalAlpha = env * 0.92 * this.opacity;
      ctx.font = `${it.size}px serif`;
      ctx.fillStyle = it.color;
      ctx.shadowBlur = 14; ctx.shadowColor = it.color;
      ctx.fillText(it.char, px, it.y);
      ctx.restore();
      return true;
    });

    if (this.items.length > 0 || this.bases.length > 0) this.rafId = requestAnimationFrame(() => this._loop());
    else { this.rafId = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }
}

window.RuneAscendCanvas = RuneAscendCanvas;
