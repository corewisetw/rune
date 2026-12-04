/**
 * LightBurstCanvas — 5 秒中心白光爆炸轉場
 *
 * 動畫分三段：
 *   0–15%  : 中心一顆微小亮點，強烈輝光
 *   15–90% : 圓形以指數加速擴散，直到蓋過全螢幕
 *   90–100%: 全白停格，解析 promise
 */
class LightBurstCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this._dpr   = Math.min(window.devicePixelRatio || 1, 2);
    this._W     = 0;
    this._H     = 0;
    this._active = false;
    this._rafId  = null;

    this.resize();
    window.addEventListener('resize', this._onResize = () => this.resize());
  }

  resize() {
    const dpr = this._dpr;
    const rect = this.canvas.getBoundingClientRect();
    const w    = rect.width  || window.innerWidth;
    const h    = rect.height || window.innerHeight;
    this._W    = w;
    this._H    = h;
    this.canvas.width  = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** 開始播放，回傳 Promise（動畫結束後 resolve） */
  play(durationMs = 5000) {
    return new Promise(resolve => {
      this._resolve  = resolve;
      this._startTs  = performance.now();
      this._duration = durationMs;
      this._active   = true;
      this._tick();
    });
  }

  stop() {
    this._active = false;
    cancelAnimationFrame(this._rafId);
  }

  _tick() {
    this._rafId = requestAnimationFrame(now => {
      if (!this._active) return;
      const t = Math.min((now - this._startTs) / this._duration, 1);
      this._draw(t);
      if (t >= 1) {
        this._active = false;
        if (this._resolve) this._resolve();
        return;
      }
      this._tick();
    });
  }

  _draw(t) {
    const { ctx, _W: W, _H: H } = this;
    const cx = W / 2;
    const cy = H / 2;
    const maxR = Math.hypot(cx, cy) + 20;

    ctx.clearRect(0, 0, W, H);

    /* ── Phase 1 (0–0.15): 微小亮點 ── */
    if (t <= 0.15) {
      const p  = t / 0.15;         // 0→1
      const r  = p * 4;            // 0→4px 核心
      const g0 = 60 + p * 80;     // 60→140px 外暈

      // 外層柔光
      const rg0 = ctx.createRadialGradient(cx, cy, 0, cx, cy, g0);
      rg0.addColorStop(0,   `rgba(255,255,255,${(0.6 * p).toFixed(3)})`);
      rg0.addColorStop(0.4, `rgba(255,255,255,${(0.2 * p).toFixed(3)})`);
      rg0.addColorStop(1,   'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(cx, cy, g0, 0, Math.PI * 2);
      ctx.fillStyle = rg0; ctx.fill();

      // 核心白點
      if (r > 0) {
        ctx.shadowColor = `rgba(255,255,255,${0.9 * p})`;
        ctx.shadowBlur  = 30 * p;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.shadowBlur = 0;
      }
      return;
    }

    /* ── Phase 2 (0.15–0.90): 爆炸擴散 ── */
    if (t <= 0.90) {
      const p  = (t - 0.15) / 0.75;   // 0→1
      const ep = this._easeOutExpo(p); // 緩出指數（後段加速）
      const r  = 4 + ep * maxR;

      // 多層輝光環
      const glowLayers = [
        { extra: 120, alpha: 0.08 },
        { extra: 60,  alpha: 0.15 },
        { extra: 25,  alpha: 0.25 },
      ];
      for (const { extra, alpha } of glowLayers) {
        const gr = r + extra * (1 - ep * 0.5);
        if (gr <= r) continue;
        const rg = ctx.createRadialGradient(cx, cy, Math.max(0, r - 5), cx, cy, gr);
        rg.addColorStop(0, `rgba(255,255,255,${alpha})`);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath(); ctx.arc(cx, cy, gr, 0, Math.PI * 2);
        ctx.fillStyle = rg; ctx.fill();
      }

      // 擴散邊緣亮線（rim light）
      if (r > 5) {
        const rimW = Math.max(2, 12 * (1 - ep));
        const rg2  = ctx.createRadialGradient(cx, cy, Math.max(0, r - rimW), cx, cy, r + rimW);
        rg2.addColorStop(0,   'rgba(255,255,255,0)');
        rg2.addColorStop(0.5, 'rgba(255,255,255,0.7)');
        rg2.addColorStop(1,   'rgba(255,255,255,0)');
        ctx.beginPath(); ctx.arc(cx, cy, r + rimW, 0, Math.PI * 2);
        ctx.fillStyle = rg2; ctx.fill();
      }

      // 核心白圓
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, r), 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      return;
    }

    /* ── Phase 3 (0.90–1.0): 全白 ── */
    const alpha = Math.min(1, (t - 0.90) / 0.10);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(0, 0, W, H);
  }

  _easeOutExpo(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
  }
}
