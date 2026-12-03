/**
 * FallingStoneCanvas — 落石動畫 + 點擊互動（真實石頭圖片版）
 *
 * - 只用 assets/stones/ 的真實 webp 圖片，圖片未載入前不生成石頭
 * - hover 只改 cursor，不加白圈
 * - 選中：金光閃一下即消失
 */
class FallingStoneCanvas {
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

  constructor({ canvas, onSelect, backSrc = null }) {
    this.canvas   = canvas;
    this.ctx      = canvas.getContext('2d');
    this.onSelect = onSelect;

    this._dpr      = Math.min(window.devicePixelRatio || 1, 2);
    this._usedSrcs = new Set(); // 追蹤已選圖片，避免重複
    this._W        = 0;
    this._H        = 0;
    this._stones   = [];
    this._selected = 0;
    this._active   = false;
    this._spawnId  = null;
    this._rafId    = null;
    this._mx       = -9999;
    this._my       = -9999;

    // 背面石（選外）：調別選石時顯示，onSelect 仍回傳真實 imgSrc
    this._backImg  = null;
    this._backSrc  = backSrc;

    // 圖片池：隨機打亂順序，載入完才放入池
    this._imgPool  = [];
    this._preload();

    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    this._resize();
    this._bindInput();
  }

  /* ── 預載（全部 25 張，打亂順序） ── */
  _preload() {
    // 背面石（優先載入）
    if (this._backSrc) {
      const back = new Image();
      back.onload  = () => { this._backImg = back; };
      back.onerror = () => {};
      back.src = this._backSrc;
    }
    // 真實符石圖片池（供 onSelect callback 識別符石 ID 用）
    const srcs = [...FallingStoneCanvas.STONE_SRCS];
    for (let i = srcs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [srcs[i], srcs[j]] = [srcs[j], srcs[i]];
    }
    srcs.forEach(src => {
      const img = new Image();
      img.onload  = () => this._imgPool.push(img);
      img.onerror = () => {};
      img.src = src;
    });
  }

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

  _bindInput() {
    const cv = this.canvas;
    this._evMove = e => {
      const r = cv.getBoundingClientRect();
      this._mx = e.clientX - r.left;
      this._my = e.clientY - r.top;
    };
    this._evClick = e => {
      e.stopPropagation(); // 不觸發全局點擊特效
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
      if (s.dead || s.selecting || s.dying) continue;
      if (this._hits(s, mx, my)) {
        s.selecting = true;
        s.selStart  = performance.now();
        const idx   = this._selected++;
        // ══ 關鍵：選中後立刻殺掉所有相同圖片的石頭，防止重複選 ══
        this._usedSrcs.add(s.imgSrc);
        for (let j = 0; j < this._stones.length; j++) {
          const o = this._stones[j];
          if (o !== s && !o.dead && !o.dying && !o.selecting && o.imgSrc === s.imgSrc) {
            o.dying    = true;
            o.dieStart = performance.now();
          }
        }
        // 傳 isUpright 給 controller，讓槽位和 session 知道正逆位
        if (this.onSelect) this.onSelect(idx, s.imgSrc, s.x, s.y, s.isUpright);
        if (this._selected >= 3) {
          this._stopSpawn();
          this.canvas.style.cursor        = 'default';
          this.canvas.style.pointerEvents = 'none'; // 選滿 3 顆：完全停止互動
        }
        return;
      }
    }
  }

  _hits(s, mx, my) {
    const dx = mx - s.x;
    const dy = my - s.y;
    // 以石頭圖片顯示半徑做橢圓碰撞（觸控適度放大）
    const rxH = s.drawW / 2 * 0.75; // 只算石頭本體（排除透明邊緣）
    const ryH = s.drawH / 2 * 0.75;
    return (dx * dx) / (rxH * rxH) + (dy * dy) / (ryH * ryH) <= 1.3;
  }

  /* ── Stone factory：只用已載入且未被選中的圖片 ── */
  _makeStone(randomY = false) {
    if (this._imgPool.length === 0) return null;

    const W   = this._W;
    const H   = this._H;
    // 從未用的圖片池取（避免和已選石頭重複）
    const availPool = this._imgPool.filter(i => !this._usedSrcs.has(i.src));
    const pool2use  = availPool.length ? availPool : this._imgPool;
    const img = pool2use[Math.floor(Math.random() * pool2use.length)];

    // 顯示尺寸：優先用背面石尺寸（統一外觀），如未載入則用真實石頭
    const dispImg = this._backImg || img;
    const targetSize = Math.min(Math.max(W * 0.11, 80), 130);
    const iw = dispImg.naturalWidth  || 512;
    const ih = dispImg.naturalHeight || 512;
    const sc = targetSize / Math.max(iw, ih);
    const drawW = iw * sc;
    const drawH = ih * sc;

    return {
      x:    drawW / 2 + Math.random() * Math.max(0, W - drawW),
      y:    -drawH,  // 始終從畫面上方進入
      vx:   (Math.random() - 0.5) * 0.4,
      vy:   0.5 + Math.random() * 0.5,  // 速度 0.5~1 px/frame
      rot:  (Math.random() - 0.5) * 0.2,
      rotV: (Math.random() - 0.5) * 0.001,
      drawW, drawH,
      // rx/ry 保留給碰撞（不再用）
      rx: drawW / 2,
      ry: drawH / 2,
      img,
      imgSrc:    img.src,
      isUpright: Math.random() >= 0.5, // 50% 正位 / 50% 逆位
      hovered:   false,
      selecting: false,
      selStart:  0,
      dead:      false,
      dying:     false, // 淡出消失中（同圖被消滅）
      dieStart:  0,
    };
  }

  /* ── Spawner：RAF 內部計時，避免 setInterval 500ms 間隙 ──
   * _startSpawn：初始填滿全螢幕，_spawnTick：每幀判斷是否補石。 */
  _startSpawn() {
    this._spawnActive   = true;
    this._lastSpawnTime = performance.now();

    // 初始填充：12 顆均勻分佈在整個螢幕高度，立即有石頭在畫面上
    for (let i = 0; i < 12; i++) {
      const s = this._makeStone(false);
      if (!s) continue;
      const spread = this._H + s.drawH * 2;
      s.y = -s.drawH + (i / 11) * spread
            + (Math.random() - 0.5) * spread * 0.08;
      this._stones.push(s);
    }
  }

  /* 每幀呼叫 — 在 _tick 內 */
  _spawnTick() {
    if (!this._spawnActive || this._selected >= 3) return;
    const now   = performance.now();
    const alive = this._stones.filter(s => !s.dead && !s.dying).length;
    // 正常 1.2s 補一顆；若少於 5 顆則縮至 300ms 快速補滿
    const interval = alive < 5 ? 300 : 1200;
    if (alive < 15 && (now - this._lastSpawnTime) > interval) {
      const s = this._makeStone(false);
      if (s) { this._stones.push(s); this._lastSpawnTime = now; }
    }
  }

  _stopSpawn() {
    this._spawnActive = false;
    clearInterval(this._spawnId); this._spawnId = null;
  }

  /** 槽位移除後重新啟動生成（同時恢復互動） */
  restartSpawn() {
    this.canvas.style.pointerEvents = '';
    this._spawnActive   = true;
    this._lastSpawnTime = performance.now();
  }

  /* ── Main loop ── */
  start() {
    this._active = true;
    this._tick();

    // 等圖片載入後再生成石頭（最多等 3s）
    const trySpawn = (deadline) => {
      if (!this._active) return;
      if (this._imgPool.length >= 5 || Date.now() >= deadline) {
        this._startSpawn();
      } else {
        setTimeout(() => trySpawn(deadline), 100);
      }
    };
    trySpawn(Date.now() + 3000);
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
      this._spawnTick(); // RAF 內計時補石，不再用 setInterval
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

      // dying：淡出 400ms 後真正死亡
      if (s.dying) {
        s._dieT = (now - s.dieStart) / 400;
        if (s._dieT >= 1) { s.dead = true; s.dying = false; }
        continue; // 不做物理
      }

      if (s.selecting) {
        s._selT = (now - s.selStart) / 500; // 500ms 動畫
        if (s._selT > 1) s.dead = true;
        continue;
      }

      // hover BEFORE physics — stone stops when mouse is over it
      s.hovered = !s.dying && this._hits(s, this._mx, this._my);
      if (s.hovered) { hov = true; continue; }

      s.x   += s.vx;
      s.y   += s.vy;
      s.rot += s.rotV;

      // 牆壁彈回
      const hw = s.drawW / 2;
      if (s.x - hw < 0)  { s.x = hw;     s.vx =  Math.abs(s.vx); }
      if (s.x + hw > W)  { s.x = W - hw; s.vx = -Math.abs(s.vx); }
      if (s.y - s.drawH / 2 > H + 10) { s.dead = true; continue; }
    }

    this.canvas.style.cursor = (hov && this._selected < 3) ? 'pointer' : 'default';
    this._stones = this._stones.filter(s => !s.dead || s.selecting || s.dying);
  }

  /* ── Render ── */
  _draw() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this._W, this._H);

    for (const s of this._stones) {
      if (!s.img) continue;
      if (s.dead && !s.selecting) continue; // 死亡石頭（非選取動畫）不繪製，避免在 filter 前還會顯示一幀
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      let sc = 1, al = 1;

      // dying：淡出 + 縮小（同圖被消滅的石頭）
      if (s.dying) {
        const t = Math.min(s._dieT || 0, 1);
        al = 1 - t;
        sc = 1 - t * 0.3; // 縮至 70%
      } else if (s.hovered && !s.selecting) {
        // 懸停時微放大（無光暈，純尺寸）
        sc = 1.1;
      }

      if (s.selecting) {
        const t = s._selT || 0;
        // 0–20%: 金光爆炸放大；20–100%: 縮小消失
        if (t < 0.20) {
          sc = 1 + (t / 0.20) * 0.4;
          al = 1;
        } else {
          const p = (t - 0.20) / 0.80;
          sc = 1.4 * (1 - p);
          al = 1 - p;
        }
      }
      ctx.scale(sc, sc);
      ctx.globalAlpha = al;
      // 逆位石頭：在 scale 後再轉 180°（不影響 scale 尺寸）
      if (!s.isUpright) ctx.rotate(Math.PI);

      // ── 只有選中時才加金色輝光，hover / 一般不加任何 shadow ──
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      if (s.selecting) {
        ctx.shadowColor = 'rgba(255, 200, 50, 0.9)';
        ctx.shadowBlur  = 45;
      } else {
        // 不加任何 shadow，保持石頭清晰，不出現白圈
        ctx.shadowBlur = 0;
      }

      // ── 繪製石頭圖片 ──
      // 顯示背面石（如有），否則 fallback 到真實符石圖
      ctx.drawImage(this._backImg || s.img, -s.drawW / 2, -s.drawH / 2, s.drawW, s.drawH);

      ctx.restore();
    }
  }

  destroy() {
    this.stop();
    this.canvas.removeEventListener('mousemove', this._evMove);
    this.canvas.removeEventListener('click',     this._evClick);
    this.canvas.removeEventListener('touchend',  this._evTouch);
    window.removeEventListener('resize',         this._onResize);
  }
}
