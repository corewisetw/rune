/**
 * StarfieldCanvas — 深邃星空渲染
 *
 * 移植自 code_artifact.html（黑曜水鏡）的星空層：
 *   - 銀河星雲微光帶（screen 混合模式）
 *   - 閃爍 tint 星辰（白／天藍／琥珀／薰衣草）
 *   - 明亮星點加十字光芒 cross-flare
 *   - 偶發流星（opacity > 70% 後開始出現）
 *   - 漸入效果：start(0) 後呼叫 fadeIn(ms) 平滑顯示
 *
 * 渲染原理：
 *   canvas 先填純黑，再用 globalCompositeOperation='screen' 疊加星雲 + 星點。
 *   因此 CSS opacity 0→1 的過渡只會讓星星出現，黑色背景與 shell 黑色無縫銜接。
 */
class StarfieldCanvas {
  static TINTS = [
    '255, 255, 255',  // 純白
    '186, 230, 253',  // 天藍
    '254, 240, 138',  // 琥珀
    '199, 210, 254',  // 薰衣草
  ];

  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this._dpr    = Math.min(window.devicePixelRatio || 1, 2);
    this._W      = 0;
    this._H      = 0;

    this._stars         = [];
    this._shootingStars = [];
    this._nebulaPhase   = 0;

    this._active  = false;
    this._rafId   = null;

    // opacity 0~1，由 fadeIn() 推動；控制整個星空層的顯隱
    this._opacity       = 0;
    this._fadeTarget    = 0;
    this._fadeDeltaPerFrame = 0;

    this._onResize = () => { this._resize(); this._initStars(); };
    window.addEventListener('resize', this._onResize);
    this._resize();
  }

  /* ── 調整解析度 ── */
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

  /* ── 初始化星辰（移植自 code_artifact.html: initStarfield） ── */
  _initStars() {
    const { _W: W, _H: H } = this;
    const count = Math.min(240, Math.floor((W * H) / 4200));

    this._stars = [];
    for (let i = 0; i < count; i++) {
      const bright = Math.random() > 0.86;
      this._stars.push({
        x:            Math.random() * W,
        y:            Math.random() * H,
        radius:       bright ? 1.2 + Math.random() * 1.1 : 0.45 + Math.random() * 0.75,
        baseAlpha:    bright ? 0.65 + Math.random() * 0.35 : 0.25 + Math.random() * 0.45,
        twinkleSpeed: 0.015 + Math.random() * 0.035,
        phase:        Math.random() * Math.PI * 2,
        driftY:       -(0.02 + Math.random() * 0.05),  // 緩緩上漂
        tint:         StarfieldCanvas.TINTS[Math.floor(Math.random() * StarfieldCanvas.TINTS.length)],
        crossFlare:   bright && Math.random() > 0.55,
      });
    }
    this._shootingStars = [];
    this._nebulaPhase   = 0;
  }

  /* ── 啟動（opacity 由 0 開始，需手動呼叫 fadeIn） ── */
  start(initialOpacity = 0) {
    this._opacity = initialOpacity;
    this._active  = true;
    this._initStars();
    this._loop();
  }

  /* ── 平滑淡入 ── */
  fadeIn(durationMs = 2000) {
    this._fadeTarget        = 1;
    // 假設 60fps，每幀增加多少
    const frames = (durationMs / 1000) * 60;
    this._fadeDeltaPerFrame = 1 / frames;
  }

  stop() {
    this._active = false;
    cancelAnimationFrame(this._rafId);
  }

  _loop() {
    this._rafId = requestAnimationFrame(() => {
      if (!this._active) return;
      // 推進 opacity
      if (this._opacity < this._fadeTarget) {
        this._opacity = Math.min(this._fadeTarget, this._opacity + this._fadeDeltaPerFrame);
      }
      this._draw();
      this._loop();
    });
  }

  /* ── 渲染（移植自 code_artifact.html: drawStarrySkyLayer） ── */
  _draw() {
    const { ctx, _W: W, _H: H, _opacity: op } = this;

    // 填純黑背景（讓 CSS opacity 淡入時星星浮現而非覆蓋）
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    if (op <= 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'screen'; // 疊在黑色上，星星發亮

    /* ── 銀河星雲微光帶 ── */
    this._nebulaPhase += 0.004;
    const ng = ctx.createRadialGradient(
      W * (0.52 + Math.sin(this._nebulaPhase) * 0.05), H * 0.42, 20,
      W * 0.5, H * 0.5, Math.max(W, H) * 0.72
    );
    ng.addColorStop(0,    `rgba(30, 58, 138, ${(0.24 * op).toFixed(3)})`);
    ng.addColorStop(0.45, `rgba(49, 46, 129, ${(0.12 * op).toFixed(3)})`);
    ng.addColorStop(1,    'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);

    /* ── 閃爍星辰 ── */
    for (const s of this._stars) {
      s.phase += s.twinkleSpeed;
      s.y     += s.driftY;
      if (s.y < -4) { s.y = H + 4; s.x = Math.random() * W; }

      const alpha = s.baseAlpha * (0.65 + Math.sin(s.phase) * 0.35) * op;

      ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();

      // cross-flare 十字光芒（較亮的星才有）
      if (s.crossFlare && alpha > 0.45) {
        const len = s.radius * 4.2;
        ctx.strokeStyle = `rgba(${s.tint}, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth   = 0.7;
        ctx.beginPath();
        ctx.moveTo(s.x - len, s.y); ctx.lineTo(s.x + len, s.y);
        ctx.moveTo(s.x, s.y - len); ctx.lineTo(s.x, s.y + len);
        ctx.stroke();
      }
    }

    /* ── 偶發流星（opacity > 70% 後才開始） ── */
    if (op > 0.7 && Math.random() < 0.008 && this._shootingStars.length < 2) {
      this._shootingStars.push({
        x: Math.random() * W * 0.85,
        y: Math.random() * H * 0.35,
        vx: 5 + Math.random() * 4,
        vy: 2.5 + Math.random() * 2.5,
        alpha: 0.9,
      });
    }

    for (let i = this._shootingStars.length - 1; i >= 0; i--) {
      const st = this._shootingStars[i];
      st.x += st.vx; st.y += st.vy; st.alpha -= 0.018;

      if (st.alpha <= 0 || st.x > W + 80 || st.y > H + 80) {
        this._shootingStars.splice(i, 1);
        continue;
      }

      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 6, st.y - st.vy * 6);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(st.alpha * op).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth   = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 6, st.y - st.vy * 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
  }
}
