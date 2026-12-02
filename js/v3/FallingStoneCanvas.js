/**
 * FallingStoneCanvas — 落石動畫 + 點擊互動（真實石頭圖片版）
 *
 * 使用 assets/stones/rune-xx-name.webp 作為石頭外觀。
 * 點選 3 顆後觸發 onSelect(index, imgSrc) 回調。
 */
class FallingStoneCanvas {
  /* ── 25 顆石頭的路徑清單 ── */
  static STONE_SRCS = [
    'assets/stones/rune-01-fehu.webp',
    'assets/stones/rune-02-uruz.webp',
    'assets/stones/rune-03-thurisaz.webp',
    'assets/stones/rune-04-ansuz.webp',
    'assets/stones/rune-05-raidho.webp',
    'assets/stones/rune-06-kenaz.webp',
    'assets/stones/rune-07-gebo.webp',
    'assets/stones/rune-08-wunjo.webp',
    'assets/stones/rune-09-hagalaz.webp',
    'assets/stones/rune-10-nauthiz.webp',
    'assets/stones/rune-11-isa.webp',
    'assets/stones/rune-12-jera.webp',
    'assets/stones/rune-13-eihwaz.webp',
    'assets/stones/rune-14-perthro.webp',
    'assets/stones/rune-15-algiz.webp',
    'assets/stones/rune-16-sowilo.webp',
    'assets/stones/rune-17-tiwaz.webp',
    'assets/stones/rune-18-berkano.webp',
    'assets/stones/rune-19-ehwaz.webp',
    'assets/stones/rune-20-mannaz.webp',
    'assets/stones/rune-21-laguz.webp',
    'assets/stones/rune-22-ingwaz.webp',
    'assets/stones/rune-23-dagaz.webp',
    'assets/stones/rune-24-othala.webp',
    'assets/stones/rune-25-wyrd.webp',
  ];

  constructor({ canvas, onSelect }) {
    this.canvas   = canvas;
    this.ctx      = canvas.getContext('2d');
    this.onSelect = onSelect; // callback(index: 0/1/2, imgSrc: string)

    this._dpr      = Math.min(window.devicePixelRatio || 1, 2);
    this._W        = 0;
    this._H        = 0;
    this._stones   = [];
    this._selected = 0;
    this._active   = false;
    this._spawnId  = null;
    this._rafId    = null;
    this._mx       = -9999;
    this._my       = -9999;

    // 預載圖片池（全部 25 張，分配給落石）
    this._imgPool  = [];
    this._imgsReady = false;
    this._preload();

    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    this._resize();
    this._bindInput();
  }

  /* ── 預載石頭圖片 ── */
  _preload() {
    const srcs = [...FallingStoneCanvas.STONE_SRCS];
    // Fisher-Yates 打亂順序（確保每次落石組合不同）
    for (let i = srcs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [srcs[i], srcs[j]] = [srcs[j], srcs[i]];
    }
    let loaded = 0;
    srcs.forEach(src => {
      const img = new Image();
      img.onload = () => {
        this._imgPool.push(img);
        loaded++;
        if (loaded === srcs.length) this._imgsReady = true;
      };
      img.onerror = () => { loaded++; if (loaded === srcs.length) this._imgsReady = true; };
      img.src = src;
    });
  }

  /* ── DPR-aware resize ── */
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

  /* ── Input ── */
  _bindInput() {
    const cv = this.canvas;
    this._evMove = e => {
      const r = cv.getBoundingClientRect();
      this._mx = e.clientX - r.left;
      this._my = e.clientY - r.top;
    };
    this._evClick = e => {
      if (!this._active || this._selected >= 3) return;
      const r = cv.getBoundingClientRect();
      this._tryPick(e.clientX - r.left, e.clientY - r.top);
    };
    this._evTouch = e => {
      e.preventDefault();
      if (!this._active || this._selected >= 3) return;
      const r = cv.getBoundingClientRect();
      const t = e.changedTouches[0];
      this._tryPick(t.clientX - r.left, t.clientY - r.top);
    };
    cv.addEventListener('mousemove', this._evMove);
    cv.addEventListener('click',     this._evClick);
    cv.addEventListener('touchend',  this._evTouch, { passive: false });
  }

  _tryPick(mx, my) {
    for (let i = this._stones.length - 1; i >= 0; i--) {
      const s = this._stones[i];
      if (s.dead || s.selecting) continue;
      if (this._hits(s, mx, my)) {
        s.selecting = true;
        s.selStart  = performance.now();
        const idx   = this._selected++;
        if (this.onSelect) this.onSelect(idx, s.imgSrc);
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
    // 以石頭顯示半徑做橢圓碰撞（觸控擴大 1.4x）
    return (dx * dx) / (s.rx * s.rx * 1.4) + (dy * dy) / (s.ry * s.ry * 1.4) <= 1;
  }

  /* ── Stone factory ── */
  _makeStone(randomY = false) {
    const W   = this._W;
    const H   = this._H;
    // 石頭尺寸：依螢幕寬度縮放，限制 50–90px
    const r   = Math.min(Math.max(W * 0.065, 50), 90);
    const rx  = r * (0.9 + Math.random() * 0.3);
    const ry  = r * (0.75 + Math.random() * 0.25); // 略偏扁

    // 從圖片池隨機挑一張
    const img = this._imgPool.length
      ? this._imgPool[Math.floor(Math.random() * this._imgPool.length)]
      : null;

    return {
      x:    rx + Math.random() * Math.max(0, W - rx * 2),
      y:    randomY ? (Math.random() * H * 0.75) : -ry,
      vx:   (Math.random() - 0.5) * 0.6,
      vy:   0.5 + Math.random() * 0.9,
      rot:  (Math.random() - 0.5) * 0.25,
      rotV: (Math.random() - 0.5) * 0.001,
      rx, ry,
      img,
      imgSrc: img?.src || '',
      hovered:   false,
      selecting: false,
      selStart:  0,
      dead:      false,
    };
  }

  /* ── Spawner ── */
  _startSpawn() {
    // 初始散佈 8 顆
    for (let i = 0; i < 8; i++) this._stones.push(this._makeStone(true));
    this._spawnId = setInterval(() => {
      const alive = this._stones.filter(s => !s.dead).length;
      if (alive < 16 && this._selected < 3) this._stones.push(this._makeStone(false));
    }, 400);
  }
  _stopSpawn() { clearInterval(this._spawnId); this._spawnId = null; }

  /* ── Main loop ── */
  start() { this._active = true; this._startSpawn(); this._tick(); }
  stop()  { this._active = false; this._stopSpawn(); cancelAnimationFrame(this._rafId); }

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
    let   hov = false;

    for (const s of this._stones) {
      if (s.dead) continue;

      if (s.selecting) {
        s._selT = (now - s.selStart) / 650;
        if (s._selT > 1) s.dead = true;
        continue;
      }

      s.x   += s.vx;
      s.y   += s.vy;
      s.rot += s.rotV;

      if (s.x - s.rx < 0)  { s.x = s.rx;     s.vx =  Math.abs(s.vx); }
      if (s.x + s.rx > W)  { s.x = W - s.rx; s.vx = -Math.abs(s.vx); }
      if (s.y - s.ry > H + 10) { s.dead = true; continue; }

      s.hovered = this._hits(s, this._mx, this._my);
      if (s.hovered) hov = true;
    }

    this.canvas.style.cursor = (hov && this._selected < 3) ? 'pointer' : 'default';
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
          sc = 1 + (t / 0.22) * 0.6;
          al = 1;
        } else {
          const p = (t - 0.22) / 0.78;
          sc = 1.6 - p * 1.6;
          al = 1 - p;
        }
      }
      ctx.scale(sc, sc);
      ctx.globalAlpha = al;

      // ── 石頭陰影 / 輝光 ──
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      if (s.selecting) {
        ctx.shadowColor = 'rgba(255, 210, 60, 1)';
        ctx.shadowBlur  = 60;
      } else if (s.hovered) {
        ctx.shadowColor = 'rgba(255, 248, 180, 0.95)';
        ctx.shadowBlur  = 35;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur  = 18;
      }

      if (s.img) {
        // ── 使用真實石頭圖片 ──
        const iw = s.img.naturalWidth  || 512;
        const ih = s.img.naturalHeight || 512;
        const sc2 = (s.rx * 2) / Math.max(iw, ih);
        const dw  = iw * sc2;
        const dh  = ih * sc2;
        ctx.drawImage(s.img, -dw / 2, -dh / 2, dw, dh);
      } else {
        // ── Fallback：canvas 繪製橢圓 ──
        const grd = ctx.createRadialGradient(
          -s.rx * 0.18, -s.ry * 0.22, s.rx * 0.04, 0, 0, s.rx * 0.95
        );
        grd.addColorStop(0, s.selecting ? '#ffe87c' : '#8fa0ad');
        grd.addColorStop(1, s.selecting ? '#c89010' : '#4b5e6c');
        ctx.beginPath();
        ctx.ellipse(0, 0, s.rx, s.ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = grd;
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
    window.removeEventListener('resize',         this._onResize);
  }
}
