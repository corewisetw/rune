/**
 * FloatingRunesCanvas — 漂浮微光盧恩古文字 + 金色魔法星塵
 * 用法：const bg = new FloatingRunesCanvas({ runeCount: 28 }); bg.start();
 *
 * [perf] 優化項目：
 *   - resize 加 200ms debounce，避免拖曳視窗時每幀重建粒子
 *   - createRadialGradient 快取到 this._bgGradient，只在 resize 時重建（原本每幀 new）
 *   - ctx.font 按 size 分組批次設定，減少每幀 font 切換次數（28 → 約 8~10 次）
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
    this._bgGradient = null; // [perf] 快取 gradient，只在 resize 重建

    // [perf] resize 加 debounce，200ms 後才真正重建粒子
    this._resizeTimer = null;
    this._onResize = () => {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => this.resize(), 200);
    };
    this.resize();
  }

  _createCanvas(zIndex) {
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;`;
    document.body.prepend(c);
    return c;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._lw = window.innerWidth;
    this._lh = window.innerHeight;
    this.canvas.width  = Math.round(this._lw * dpr);
    this.canvas.height = Math.round(this._lh * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // [perf] resize 時才重建 gradient，快取起來
    this._bgGradient = this._buildBgGradient();

    this.runes = Array.from({ length: this.runeCount }, () => this._makeRune(true));
    // [fix] sort 移到 resize()，不在每幀 _loop() 排序（原本每秒 60 次 sort，比多切 font 更貴）
    this.runes.sort((a, b) => a.size - b.size);
    this.dust = Array.from({ length: this.dustCount }, () => ({
      x: Math.random() * this._lw,
      y: Math.random() * this._lh,
      r: 0.8 + Math.random() * 2,
      vy: 0.12 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.15 + Math.random() * 0.5
    }));
  }

  // [perf] 抽出 gradient 建立，只在 resize 呼叫
  _buildBgGradient() {
    const { ctx, _lw: lw, _lh: lh } = this;
    const g = ctx.createRadialGradient(
      lw * 0.5, lh * 0.35, 20,
      lw * 0.5, lh * 0.5, Math.max(lw, lh) * 0.8
    );
    g.addColorStop(0, '#14172b');
    g.addColorStop(0.55, '#090b18');
    g.addColorStop(1, '#020205');
    return g;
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

    // [perf] 直接使用快取的 gradient，不再每幀 new；[fix] null guard 以防 canvas context 重建
    ctx.fillStyle = this._bgGradient || (this._bgGradient = this._buildBgGradient());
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

    // [fix] sort 已移到 resize()，此處不再 sort
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 14;
    let lastFont = '';

    for (let i = 0; i < this.runes.length; i++) {
      const r = this.runes[i];
      r.y -= r.vy;
      r.drift += 0.01;
      const x = r.x + Math.sin(r.drift) * 14;
      if (r.y < -50) {
        const newRune = this._makeRune(false);
        // [fix] 新符文插入正確位置以維持排序（避免每幀全量 sort）
        let j = i;
        while (j > 0 && this.runes[j - 1].size > newRune.size) {
          this.runes[j] = this.runes[j - 1]; j--;
        }
        this.runes[j] = newRune;
        continue;
      }
      // [perf] 只有 font 變化時才設定（同 size 的批次共用）
      const font = `${Math.round(r.size)}px serif`;
      if (font !== lastFont) { ctx.font = font; lastFont = font; }

      ctx.fillStyle = `rgba(${r.color}, ${r.alpha})`;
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
    clearTimeout(this._resizeTimer); // [perf] 清除 debounce 計時器
    window.removeEventListener('resize', this._onResize);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }
}

window.FloatingRunesCanvas = FloatingRunesCanvas;
