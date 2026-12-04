/**
 * RippleCanvas — 2D 波動方程水波紋物理引擎
 *
 * 萃取自 code_artifact.html（黑曜水鏡）
 * 只保留水波物理 + 渲染，不含音效、星空、UI 控制。
 *
 * 用法：
 *   const fx = new RippleCanvas(canvasEl);
 *   fx.start();
 *   fx.disturb(cssX, cssY, radius, strength); // 任意位置激起水波
 *   fx.destroy();
 */
class RippleCanvas {
  /** 光澤色調（和 code_artifact.html 的 lightThemes 一致） */
  static THEMES = {
    silver: { r: 215, g: 228, b: 245, rimR: 90,  rimG: 115, rimB: 150 },
    cyan:   { r: 125, g: 225, b: 255, rimR: 14,  rimG: 116, rimB: 185 },
    gold:   { r: 253, g: 224, b: 135, rimR: 180, rimG: 115, rimB: 30  },
  };

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [opts]
   * @param {string} [opts.theme='silver']
   * @param {number} [opts.resolutionScale=2]  物理格解析度：每 N px 一格
   * @param {number} [opts.damping=0.986]
   */
  constructor(canvas, opts = {}) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d', { alpha: false });

    const { theme = 'silver', resolutionScale = 2, damping = 0.986 } = opts;
    this._theme   = RippleCanvas.THEMES[theme] ?? RippleCanvas.THEMES.silver;
    this._scale   = resolutionScale;
    this._damping = damping;

    this.cols = 0; this.rows = 0;
    this.buf1 = null; this.buf2 = null;

    this._offscreen    = document.createElement('canvas');
    this._offCtx       = this._offscreen.getContext('2d');
    this._imgData      = null;

    this._active = false;
    this._rafId  = null;

    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    this._resize();
  }

  /* ── 調整畫布尺寸 ── */
  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width  || window.innerWidth;
    const h = rect.height || window.innerHeight;

    this.canvas.width  = w;
    this.canvas.height = h;

    this.cols = Math.max(60, Math.floor(w / this._scale));
    this.rows = Math.max(60, Math.floor(h / this._scale));

    const size = this.cols * this.rows;
    this.buf1 = new Float32Array(size);
    this.buf2 = new Float32Array(size);

    this._offscreen.width  = this.cols;
    this._offscreen.height = this.rows;
    this._imgData = this._offCtx.createImageData(this.cols, this.rows);
  }

  /* ── 在 CSS 座標 (x, y) 激起水波紋 ── */
  disturb(cssX, cssY, radius = 5, strength = 650) {
    const gx = Math.floor((cssX / this.canvas.width)  * this.cols);
    const gy = Math.floor((cssY / this.canvas.height) * this.rows);
    this._disturb(gx, gy, radius, strength);
  }

  /** 在中央激起較大的進場漣漪 */
  disturbCenter(radius = 7, strength = 900) {
    this._disturb(
      Math.floor(this.cols * 0.5),
      Math.floor(this.rows * 0.48),
      radius, strength
    );
  }

  _disturb(gx, gy, radius, strength) {
    const r2 = radius * radius;
    const minX = Math.max(1, gx - radius);
    const maxX = Math.min(this.cols - 2, gx + radius);
    const minY = Math.max(1, gy - radius);
    const maxY = Math.min(this.rows - 2, gy + radius);

    for (let y = minY; y <= maxY; y++) {
      const dy = y - gy;
      const row = y * this.cols;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - gx;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          const fall = 1 - Math.sqrt(d2) / (radius + 0.5);
          this.buf1[row + x] += strength * fall;
        }
      }
    }
  }

  /* ── 一步物理模擬 + 渲染 ── */
  _step() {
    const { cols, rows, buf1, buf2, _damping: D } = this;

    /* 2D 波動方程 */
    for (let y = 1; y < rows - 1; y++) {
      const row  = y * cols;
      const pRow = (y - 1) * cols;
      const nRow = (y + 1) * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i = row + x;
        const h = (buf1[i-1] + buf1[i+1] + buf1[pRow+x] + buf1[nRow+x]) * 0.5 - buf2[i];
        buf2[i] = h * D;
      }
    }

    /* 把高度場轉成法線高光像素 */
    const px = this._imgData.data;
    const { r, g, b, rimR, rimG, rimB } = this._theme;

    for (let y = 1; y < rows - 1; y++) {
      const row = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const i  = row + x;
        const dx = buf2[i-1]    - buf2[i+1];
        const dy = buf2[i-cols] - buf2[i+cols];
        const ld = dx * 0.72 + dy * 0.72;
        const sm = Math.abs(dx) + Math.abs(dy);
        const p  = i * 4;

        if (sm < 0.35) {
          px[p] = px[p+1] = px[p+2] = 0;
          px[p+3] = 255;
        } else {
          const sp  = Math.max(0, Math.min(1, ld / 195));
          const rim = Math.max(0, Math.min(1, sm / 260));
          px[p]   = Math.min(255, sp * r   + rim * rimR * 0.55);
          px[p+1] = Math.min(255, sp * g   + rim * rimG * 0.55);
          px[p+2] = Math.min(255, sp * b   + rim * rimB * 0.65);
          px[p+3] = 255;
        }
      }
    }

    /* swap buffers */
    this.buf1 = buf2;
    this.buf2 = buf1;

    this._offCtx.putImageData(this._imgData, 0, 0);
    this.ctx.drawImage(this._offscreen, 0, 0, this.canvas.width, this.canvas.height);
  }

  /* ── RAF 主迴圈 ── */
  _tick() {
    if (!this._active) return;
    this._step();
    this._rafId = requestAnimationFrame(() => this._tick());
  }

  start() {
    if (this._active) return;
    this._active = true;
    this._tick();
  }

  stop() {
    this._active = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = null;
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
  }
}
