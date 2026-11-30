/**
 * FloatingRunesCanvas — 漂浮微光盧恩古文字 + 金色魔法星塵
 * 用法：const bg = new FloatingRunesCanvas({ runeCount: 28 }); bg.start();
 */
class FloatingRunesCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.runeChars = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛞᛟ'.split('');
    this.runeCount = options.runeCount || 28;
    this.dustCount = options.dustCount || 65;
    this.runes = [];
    this.dust = [];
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
    // HiDPI 支援
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._lw = window.innerWidth;
    this._lh = window.innerHeight;
    this.canvas.width  = Math.round(this._lw * dpr);
    this.canvas.height = Math.round(this._lh * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.runes = Array.from({ length: this.runeCount }, () => this._makeRune(true));
    this.dust = Array.from({ length: this.dustCount }, () => ({
      x: Math.random() * this._lw,
      y: Math.random() * this._lh,
      r: 0.8 + Math.random() * 2,
      vy: 0.12 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.15 + Math.random() * 0.5
    }));
  }

  _makeRune(randomY = false) {
    return {
      char: this.runeChars[Math.floor(Math.random() * this.runeChars.length)],
      x: Math.random() * this._lw,
      y: randomY ? Math.random() * this._lh : this._lh + 40,
      size: 16 + Math.random() * 26,
      vy: 0.16 + Math.random() * 0.42,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.22,
      color: Math.random() > 0.35 ? '212, 175, 55' : '147, 197, 253'
    };
  }

  _loop() {
    if (!this.running) return;
    const { ctx } = this;
    const lw = this._lw, lh = this._lh;
    const bg = ctx.createRadialGradient(
      lw * 0.5, lh * 0.35, 20,
      lw * 0.5, lh * 0.5, Math.max(lw, lh) * 0.8
    );
    bg.addColorStop(0, '#14172b');
    bg.addColorStop(0.55, '#090b18');
    bg.addColorStop(1, '#020205');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, lw, lh);

    for (const d of this.dust) {
      d.y -= d.vy;
      d.x += d.vx;
      if (d.y < -10) { d.y = this._lh + 10; d.x = Math.random() * this._lw; }
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 215, 110, ${d.alpha})`;
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.runes.length; i++) {
      const r = this.runes[i];
      r.y -= r.vy;
      r.drift += 0.01;
      const x = r.x + Math.sin(r.drift) * 14;
      if (r.y < -50) {
        this.runes[i] = this._makeRune(false);
        continue;
      }
      ctx.font = `${r.size}px serif`;
      ctx.fillStyle = `rgba(${r.color}, ${r.alpha})`;
      ctx.shadowBlur = 14;
      ctx.shadowColor = `rgba(${r.color}, ${r.alpha * 1.6})`;
      ctx.fillText(r.char, x, r.y);
    }
    ctx.shadowBlur = 0;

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

window.FloatingRunesCanvas = FloatingRunesCanvas;
