/**
 * CardHoverAuraCanvas — Hover 卡片特效：金色流光繞邊＋微光星塵
 * 支援：sizeScale（粗細）、opacity（濃淡）、speedScale（速度）、inset（邊距微調 px）、enabled（開關）
 *
 * [fix] F12/DevTools 開啟導致動畫偏移的根本修正：
 *   - 每幀直接讀 getBoundingClientRect()，確保 viewport 變化後位置立即正確
 *   - ResizeObserver 取代 window.resize+debounce
 *
 * [perf] RAF 熱路徑優化：
 *   - getComputedStyle 移出：pointerover 讀一次快取 _cachedBorderRadius
 *   - shadowBlur 合批：52 個 tail dots 原本每個指定 shadowBlur，
 *     現在在迴圈外設一次，迴圈內只改 globalAlpha，迴圈後 reset=0
 *     GPU 狀態切換：58-68 次/幀 → 3 次/幀
 *   - particles 物件池：預分配 60 個 slot，不再每幀 push({...})，減少 GC 壓力
 */
class CardHoverAuraCanvas {
  constructor(options = {}) {
    this.canvas = options.canvas || this._createOverlay(options.zIndex ?? 9990);
    this.ctx = this.canvas.getContext('2d');
    this.color = options.color || '#ffd700';
    this.sizeScale = options.sizeScale ?? 1.0;
    this.opacity = options.opacity ?? 0.9;
    this.speedScale = options.speedScale ?? 1.0;
    this.inset = options.inset ?? 0;
    this.enabled = options.enabled ?? true;
    this.activeEl = null;
    this.progress = 0;
    this.rafId = null;
    this.viewW = 0;
    this.viewH = 0;
    this._cachedBorderRadius = 12; // [perf] 快取 borderRadius，避免每幀 getComputedStyle

    // [perf] 物件池：預分配 60 個 particle slot，避免每幀 push({...}) 觸發 GC
    this._particlePool = Array.from({ length: 60 }, () => ({
      x: 0, y: 0, vx: 0, vy: 0, r: 0, alpha: 0, active: false
    }));
    this._activeParticles = []; // 只存活躍 slot 的引用

    // [fix] ResizeObserver 取代 window.resize+debounce
    // canvas 本身 size 改變時立即更新，不受 debounce 延遲影響
    this._ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => this.resize())
      : null;
    if (this._ro) this._ro.observe(this.canvas);
    else window.addEventListener('resize', () => this.resize()); // fallback

    this.resize();
  }

  _createOverlay(zIndex) {
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;top:0;left:0;width:100%;height:100%;z-index:${zIndex};pointer-events:none;`;
    document.body.appendChild(c);
    return c;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // [fix] 用 clientWidth/clientHeight 取得 CSS 尺寸（position:fixed canvas 與 viewport 同大）
    const w = document.documentElement.clientWidth;
    const h = document.documentElement.clientHeight;
    this.viewW = w;
    this.viewH = h;
    this.canvas.width  = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width  = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setConfig(opts = {}) {
    if (opts.sizeScale !== undefined) this.sizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.opacity = opts.opacity;
    if (opts.speedScale !== undefined) this.speedScale = opts.speedScale;
    if (opts.inset !== undefined) this.inset = opts.inset;
    if (opts.enabled !== undefined) this.setEnabled(opts.enabled);
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      // 物件池重置
      this._activeParticles = [];
      this._particlePool.forEach(p => { p.active = false; });
      this.ctx.clearRect(0, 0, this.viewW, this.viewH);
    } else if (this.activeEl && !this.rafId) {
      this._loop();
    }
  }

  attach(selector = '.rune-card') {
    this.detach();
    this._selector = selector;
    this._boundEnter = (e) => {
      const el = e.target.closest(selector);
      if (el) {
        this.activeEl = el;
        // [perf] hover enter 時才讀 getComputedStyle，每幀不再呼叫
        this._cachedBorderRadius = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 12;
        if (this.enabled && !this.rafId) this._loop();
      }
    };
    this._boundLeave = (e) => {
      const el = e.target.closest(selector);
      if (el && el === this.activeEl) {
        this.activeEl = null;
      }
    };
    document.addEventListener('pointerover', this._boundEnter);
    document.addEventListener('pointerout',  this._boundLeave);
  }

  detach() {
    if (this._boundEnter) document.removeEventListener('pointerover', this._boundEnter);
    if (this._boundLeave) document.removeEventListener('pointerout',  this._boundLeave);
    if (this._ro) { this._ro.disconnect(); }
    else window.removeEventListener('resize', this.resize);
    this.activeEl = null;
  }

  _getBorderRadius(el, w, h) {
    // [perf] 使用 hover enter 時快取的值，不在熱路徑每幀呼叫 getComputedStyle
    const raw = this._cachedBorderRadius;
    return Math.max(0, Math.min(raw - this.inset * 0.5, w / 2, h / 2));
  }

  _strokeRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y,     x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x,     y + h, r);
    ctx.arcTo(x,     y + h, x,     y,     r);
    ctx.arcTo(x,     y,     x + w, y,     r);
    ctx.closePath();
    ctx.stroke();
  }

  _pointOnRoundedRect(x, y, w, h, r, t) {
    const straightX = Math.max(0, w - 2 * r);
    const straightY = Math.max(0, h - 2 * r);
    const arcLen = 0.5 * Math.PI * r;
    const perim = 2 * straightX + 2 * straightY + 4 * arcLen;
    let d = (((t % 1) + 1) % 1) * perim;

    if (d < straightX) return { x: x + r + d, y };
    d -= straightX;
    if (d < arcLen) {
      const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightY) return { x: x + w, y: y + r + d };
    d -= straightY;
    if (d < arcLen) {
      const a = (d / arcLen) * (Math.PI / 2);
      return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightX) return { x: x + w - r - d, y: y + h };
    d -= straightX;
    if (d < arcLen) {
      const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
    }
    d -= arcLen;
    if (d < straightY) return { x, y: y + h - r - d };
    d -= straightY;
    const a = Math.PI + (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
    return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
  }

  _loop() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    if (this.enabled && this.activeEl) {
      // [fix] 每幀直接讀 getBoundingClientRect()
      // position:fixed canvas 的 top/left 恆為 0，直接用 viewport 座標，不需要 canvasRect offset
      const rect = this.activeEl.getBoundingClientRect();
      const x = rect.left + this.inset;
      const y = rect.top  + this.inset;
      const w = Math.max(4, rect.width  - this.inset * 2);
      const h = Math.max(4, rect.height - this.inset * 2);
      const r = this._getBorderRadius(this.activeEl, w, h);

      this.progress = (this.progress + 0.0042 * this.speedScale) % 1;

      ctx.save();
      ctx.strokeStyle = `rgba(255, 215, 100, ${0.42 * this.opacity})`;
      ctx.lineWidth = 1.8 * this.sizeScale;
      ctx.shadowBlur = 14 * this.sizeScale;
      ctx.shadowColor = `rgba(212, 175, 55, ${0.8 * this.opacity})`;
      this._strokeRoundedRect(ctx, x, y, w, h, r);
      ctx.restore();

      // [perf] shadowBlur 合批：迴圈外設一次，迴圈內只改 globalAlpha
      // 52 個 dots 只觸發 1 次 GPU 狀態切換（原本 52 次）
      ctx.fillStyle = '#fff5cc';
      ctx.shadowBlur = 10 * this.sizeScale;
      ctx.shadowColor = this.color;
      [0, 0.5].forEach(offset => {
        const tailSteps = 26;
        for (let i = 0; i < tailSteps; i++) {
          const p = this._pointOnRoundedRect(x, y, w, h, r, this.progress + offset - i * 0.0038);
          const alpha = (1 - i / tailSteps) * 0.9 * this.opacity;
          const dotR  = ((1 - i / tailSteps) * 2.8 + 0.5) * this.sizeScale;
          // [perf] 只改 globalAlpha，shadowBlur/Color/fillStyle 在迴圈外已設
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // tail dots 結束後清除狀態
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // [perf] 物件池取用：找的第一個閒置 slot，不再 push({...}) 觸發 GC
      if (Math.random() < 0.4) {
        const slot = this._particlePool.find(p => !p.active);
        if (slot) {
          const edgePt = this._pointOnRoundedRect(x, y, w, h, r, Math.random());
          slot.x     = edgePt.x + (Math.random() - 0.5) * 4;
          slot.y     = edgePt.y + (Math.random() - 0.5) * 4;
          slot.vx    = (Math.random() - 0.5) * 0.4;
          slot.vy    = -0.3 - Math.random() * 0.55;
          slot.r     = (0.9 + Math.random() * 1.6) * this.sizeScale;
          slot.alpha = 0.9;
          slot.active = true;
          this._activeParticles.push(slot);
        }
      }
    }

    // [perf] particles 合批：shadowBlur 設一次，迴圈內只改 globalAlpha
    // 原本 N 次狀態切換 → 1 次
    if (this._activeParticles.length > 0) {
      ctx.fillStyle = '#ffe58f';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffd700';
      this._activeParticles = this._activeParticles.filter(p => {
        p.x += p.vx; p.y += p.vy; p.alpha -= 0.015;
        if (p.alpha <= 0) { p.active = false; return false; }
        ctx.globalAlpha = p.alpha * this.opacity;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    if ((this.enabled && this.activeEl) || this._activeParticles.length > 0) {
      this.rafId = requestAnimationFrame(() => this._loop());
    } else {
      this.rafId = null;
      ctx.clearRect(0, 0, this.viewW, this.viewH);
    }
  }
}

window.CardHoverAuraCanvas = CardHoverAuraCanvas;
