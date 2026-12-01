/**
 * AuroraNebulaCanvas — 北歐暗夜極光（流動極光絲帶 + 閃爍星光）
 * 用法：const bg = new AuroraNebulaCanvas(); bg.start();
 *
 * [perf] 優化項目：
 *   - resize 加 200ms debounce，避免拖曳視窗時每幀重建粒子
 *   - 背景漸層快取到 this._bgGradient，只在 resize 時重建（原本每幀 new）
 *   - 正確設定 DPR，高解析螢幕不模糊
 */
class AuroraNebulaCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createCanvas(options.zIndex ?? -1);
    this.ctx = this.canvas.getContext('2d');
    this.time = 0;
    this.stars = [];
    this.rafId = null;
    this.running = false;
    this._bgGradient = null;    // [perf] 快取背景漸層，只在 resize 重建
    this._ribbonGrads = null;  // [perf] 快取 3 條 ribbon gradient，只在 resize 重建

    // [perf] resize debounce 200ms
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
    // [perf] 正確 DPR 處理，限制最大 2 倍避免 4K 爆記憶體
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._lw = window.innerWidth;
    this._lh = window.innerHeight;
    this.canvas.width  = Math.round(this._lw * dpr);
    this.canvas.height = Math.round(this._lh * dpr);
    this.canvas.style.width  = this._lw + 'px';
    this.canvas.style.height = this._lh + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // [perf] resize 時才重建背景漸層 & ribbon gradients
    this._bgGradient = this._buildBgGradient();
    this._ribbonGrads = this._buildRibbonGrads();

    this.stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * this._lw,
      y: Math.random() * this._lh,
      r: 0.4 + Math.random() * 1.6,
      a: 0.2 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.8
    }));
  }

  // [perf] 抽出背景漸層建立，只在 resize 呼叫
  _buildBgGradient() {
    const { ctx, _lw: lw, _lh: lh } = this;
    const g = ctx.createLinearGradient(0, 0, 0, lh);
    g.addColorStop(0,   '#040814');
    g.addColorStop(0.6, '#081221');
    g.addColorStop(1,   '#02040a');
    return g;
  }

  // [perf] 預建 3 條 ribbon 的 gradient（yBase/amp 固定，只 resize 才換）
  _buildRibbonGrads() {
    const { ctx, _lh: lh } = this;
    const defs = [
      { yBase: lh * 0.28, amp: 60,  c1: 'rgba(16, 185, 129, 0.18)', c2: 'rgba(56, 189, 248, 0.07)' },
      { yBase: lh * 0.44, amp: 75,  c1: 'rgba(139, 92, 246, 0.16)', c2: 'rgba(20, 184, 166, 0.06)' },
      { yBase: lh * 0.20, amp: 45,  c1: 'rgba(212, 175, 55, 0.10)', c2: 'rgba(99, 102, 241, 0.05)' },
    ];
    return defs.map(({ yBase, amp, c1, c2 }) => {
      const g = ctx.createLinearGradient(0, yBase - amp * 1.6, 0, yBase + amp * 2.8);
      g.addColorStop(0,    'rgba(0,0,0,0)');
      g.addColorStop(0.35, c1);
      g.addColorStop(0.7,  c2);
      g.addColorStop(1,    'rgba(0,0,0,0)');
      return g;
    });
  }

  _drawRibbon(yBase, amp, freq, speed, gradObj) {
    const { ctx, _lw: lw, _lh: lh, time } = this;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, lh);
    for (let x = 0; x <= lw; x += 20) {
      const y = yBase
        + Math.sin(x * freq + time * speed) * amp
        + Math.cos(x * freq * 0.5 - time * speed * 0.7) * (amp * 0.5);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(lw, lh);
    ctx.closePath();
    ctx.fillStyle = gradObj; // [perf] 使用快取 gradient，不再每幀 new
    ctx.globalCompositeOperation = 'screen';
    ctx.fill();
    ctx.restore();
  }

  _loop() {
    if (!this.running) return;
    const { ctx } = this;
    const lw = this._lw, lh = this._lh;
    this.time += 0.008;

    // [perf] 使用快取的背景漸層
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = this._bgGradient || (this._bgGradient = this._buildBgGradient());
    ctx.fillRect(0, 0, lw, lh);

    // 閃爍星光
    for (const s of this.stars) {
      const twinkle = 0.4 + 0.6 * Math.sin(this.time * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225, 242, 255, ${(s.a * twinkle).toFixed(3)})`;
      ctx.fill();
    }

    // 極光絲帶（三層）：使用快取 gradient
    const rg = this._ribbonGrads || (this._ribbonGrads = this._buildRibbonGrads());
    this._drawRibbon(lh * 0.28, 60,  0.0030,  0.80, rg[0]);
    this._drawRibbon(lh * 0.44, 75,  0.0023, -0.55, rg[1]);
    this._drawRibbon(lh * 0.20, 45,  0.0040,  0.45, rg[2]);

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

window.AuroraNebulaCanvas = AuroraNebulaCanvas;
