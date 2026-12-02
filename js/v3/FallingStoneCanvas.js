/**
 * FallingStoneCanvas — 落石動畫 + 點擊互動
 *
 * 石頭從頂部隨機位置落下，使用者點擊選取 3 顆。
 * 每選一顆觸發 onSelect(index) 回調（index = 0/1/2）。
 */
class FallingStoneCanvas {
  constructor({ canvas, onSelect }) {
    this.canvas   = canvas;
    this.ctx      = canvas.getContext('2d');
    this.onSelect = onSelect;

    this._dpr    = Math.min(window.devicePixelRatio || 1, 2);
    this._W      = 0;
    this._H      = 0;
    this._stones = [];
    this._selected = 0;
    this._active   = false;
    this._spawnId  = null;
    this._rafId    = null;
    this._mx       = -9999;
    this._my       = -9999;

    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    this._resize();
    this._bindInput();
  }

  /* ── DPR-aware resize ── */
  _resize() {
    const dpr  = this._dpr;
    const rect = this.canvas.getBoundingClientRect();
    const w    = rect.width  || window.innerWidth;
    const h    = rect.height || window.innerHeight;
    this._W = w;
    this._H = h;
    this.canvas.width  = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ── Input binding ── */
  _bindInput() {
    const cv = this.canvas;

    this._evMove = (e) => {
      const r   = cv.getBoundingClientRect();
      this._mx  = e.clientX - r.left;
      this._my  = e.clientY - r.top;
    };

    this._evClick = (e) => {
      if (!this._active || this._selected >= 3) return;
      const r  = cv.getBoundingClientRect();
      this._tryPick(e.clientX - r.left, e.clientY - r.top);
    };

    this._evTouch = (e) => {
      e.preventDefault();
      if (!this._active || this._selected >= 3) return;
      const r  = cv.getBoundingClientRect();
      const t  = e.changedTouches[0];
      this._tryPick(t.clientX - r.left, t.clientY - r.top);
    };

    cv.addEventListener('mousemove', this._evMove);
    cv.addEventListener('click',     this._evClick);
    cv.addEventListener('touchend',  this._evTouch, { passive: false });
  }

  _tryPick(mx, my) {
    // 從最上層（陣列尾端）開始找
    for (let i = this._stones.length - 1; i >= 0; i--) {
      const s = this._stones[i];
      if (s.dead || s.selecting) continue;
      if (this._hits(s, mx, my)) {
        s.selecting = true;
        s.selStart  = performance.now();
        const idx   = this._selected++;
        if (this.onSelect) this.onSelect(idx);
        if (this._selected >= 3) {
          this._stopSpawn();
          this.canvas.style.cursor = 'default';
        }
        return;
      }
    }
  }

  _hits(s, mx, my) {
    const dx = mx - s.x;
    const dy = my - s.y;
    // 橢圓 hit-test，觸控放大 1.5 倍
    return (dx * dx) / (s.rx * s.rx * 1.5) + (dy * dy) / (s.ry * s.ry * 1.5) <= 1;
  }

  /* ── Stone factory ── */
  _makeStone(randomY = false) {
    const W  = this._W;
    const H  = this._H;
    const br = Math.min(W * 0.055, 44);
    const rx = br * (0.85 + Math.random() * 0.5);
    const ry = rx * (0.58 + Math.random() * 0.32);

    const PALETTES = [
      { light: '#8fa0ad', dark: '#4b5e6c' },
      { light: '#7a8c78', dark: '#3c4c3b' },
      { light: '#9c8a7a', dark: '#5a4a3c' },
      { light: '#888898', dark: '#494959' },
      { light: '#a09080', dark: '#605048' },
      { light: '#7a8898', dark: '#3c4858' },
    ];
    const p = PALETTES[Math.floor(Math.random() * PALETTES.length)];

    return {
      x:    rx + Math.random() * Math.max(0, W - rx * 2),
      y:    randomY ? (Math.random() * H * 0.8) : -ry,
      vx:   (Math.random() - 0.5) * 0.55,
      vy:   0.55 + Math.random() * 1.1,
      rot:  (Math.random() - 0.5) * 0.5,
      rotV: (Math.random() - 0.5) * 0.0018,
      rx, ry,
      light:     p.light,
      dark:      p.dark,
      hovered:   false,
      selecting: false,
      selStart:  0,
      dead:      false,
    };
  }

  /* ── Spawner ── */
  _startSpawn() {
    // 初始散佈一批
    for (let i = 0; i < 10; i++) {
      this._stones.push(this._makeStone(true));
    }
    this._spawnId = setInterval(() => {
      const alive = this._stones.filter(s => !s.dead).length;
      if (alive < 20 && this._selected < 3) {
        this._stones.push(this._makeStone(false));
      }
    }, 320);
  }

  _stopSpawn() {
    clearInterval(this._spawnId);
    this._spawnId = null;
  }

  /* ── Main loop ── */
  start() {
    this._active = true;
    this._startSpawn();
    this._tick();
  }

  stop() {
    this._active = false;
    this._stopSpawn();
    cancelAnimationFrame(this._rafId);
  }

  _tick() {
    this._rafId = requestAnimationFrame(() => {
      if (!this._active) return;
      this._update();
      this._draw();
      this._tick();
    });
  }

  /* ── Physics ── */
  _update() {
    const now = performance.now();
    const W   = this._W;
    const H   = this._H;
    let hov   = false;

    for (const s of this._stones) {
      if (s.dead) continue;

      if (s.selecting) {
        const t = (now - s.selStart) / 650;
        s._selT = t;
        if (t > 1) s.dead = true;
        continue;
      }

      s.x   += s.vx;
      s.y   += s.vy;
      s.rot += s.rotV;

      // 牆壁彈回
      if (s.x - s.rx < 0)  { s.x = s.rx;     s.vx =  Math.abs(s.vx); }
      if (s.x + s.rx > W)  { s.x = W - s.rx; s.vx = -Math.abs(s.vx); }

      // 超出底部
      if (s.y - s.ry > H + 10) { s.dead = true; continue; }

      // Hover check
      s.hovered = this._hits(s, this._mx, this._my);
      if (s.hovered) hov = true;
    }

    this.canvas.style.cursor = (hov && this._selected < 3) ? 'pointer' : 'default';

    // GC（保留 selecting 中的石頭直到動畫結束）
    this._stones = this._stones.filter(s => !s.dead || s.selecting);
  }

  /* ── Render ── */
  _draw() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this._W, this._H);

    for (const s of this._stones) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      let sc = 1, al = 1;

      if (s.selecting) {
        const t = s._selT || 0;
        if (t < 0.22) {
          sc = 1 + (t / 0.22) * 0.65;
          al = 1;
        } else {
          const p = (t - 0.22) / 0.78;
          sc = 1.65 - p * 1.65;
          al = 1 - p;
        }
      }

      ctx.scale(sc, sc);
      ctx.globalAlpha = al;

      // ── Glow / shadow ──
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      if (s.selecting) {
        ctx.shadowColor = 'rgba(255, 210, 70, 1)';
        ctx.shadowBlur  = 60;
      } else if (s.hovered) {
        ctx.shadowColor = 'rgba(255, 248, 190, 0.9)';
        ctx.shadowBlur  = 30;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur  = 16;
      }

      // ── 石頭本體（徑向漸層） ──
      const grd = ctx.createRadialGradient(
        -s.rx * 0.18, -s.ry * 0.22, s.rx * 0.04,
        0, 0, s.rx * 0.95
      );
      if (s.selecting) {
        grd.addColorStop(0, '#ffe87c');
        grd.addColorStop(0.6, '#d4920a');
        grd.addColorStop(1, '#8a5a00');
      } else {
        grd.addColorStop(0, s.light);
        grd.addColorStop(1, s.dark);
      }

      ctx.beginPath();
      ctx.ellipse(0, 0, s.rx, s.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // ── 高光反射 ──
      if (!s.selecting) {
        ctx.beginPath();
        ctx.ellipse(
          -s.rx * 0.19, -s.ry * 0.24,
          s.rx * 0.19, s.ry * 0.1,
          -0.4, 0, Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ── Cleanup ── */
  destroy() {
    this.stop();
    this.canvas.removeEventListener('mousemove', this._evMove);
    this.canvas.removeEventListener('click',     this._evClick);
    this.canvas.removeEventListener('touchend',  this._evTouch);
    window.removeEventListener('resize', this._onResize);
  }
}
