/**
 * CanvasEffectsManager — 統一管理 8 款背景與 5 款慢速點擊特效（含開關、大小、濃淡、速度）
 */
class CanvasEffectsManager {
  constructor(options = {}) {
    this.clickSpeedScale = options.clickSpeedScale ?? 1.0;
    this.clickSizeScale = options.clickSizeScale ?? 1.0;
    this.clickOpacity = options.clickOpacity ?? 0.92;
    this.clickEnabled = options.clickEnabled ?? true;
    this.bgEnabled = options.bgEnabled ?? true;
    this.bgOpacity = options.bgOpacity ?? 1.0;

    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;transition:opacity .25s ease;';
    this.bgCanvas.style.opacity = String(this.bgOpacity);
    document.body.prepend(this.bgCanvas);

    this.fxCanvas = document.createElement('canvas');
    this.fxCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none;';
    document.body.appendChild(this.fxCanvas);

    this.currentBg = null;
    this.currentFx = null;
    this._clickHandler = null;
  }

  setBackground(type = 'aurora') {
    if (this.currentBg) this.currentBg.stop();
    const map = {
      aurora: window.AuroraNebulaCanvas,
      runes: window.FloatingRunesCanvas,
      starry: window.StarryNightCanvas,
      constellation: window.ConstellationCanvas,
      galaxy: window.StarlightVortexBgCanvas,
      golddust: window.GoldenDustCanvas,
      snowfall: window.NordicSnowfallCanvas,
      sacredorbit: window.SacredOrbitCanvas
    };
    const Cls = map[type] || window.AuroraNebulaCanvas;
    if (!Cls) throw new Error(`找不到背景模組：${type}`);
    this.currentBg = new Cls({ canvas: this.bgCanvas });
    if (this.bgEnabled) this.currentBg.start();
  }

  setBackgroundEnabled(flag) {
    this.bgEnabled = Boolean(flag);
    this.bgCanvas.style.display = this.bgEnabled ? 'block' : 'none';
    if (this.currentBg) {
      if (this.bgEnabled) this.currentBg.start();
      else this.currentBg.stop();
    }
  }

  setBackgroundOpacity(val) {
    this.bgOpacity = Math.max(0, Math.min(1, val));
    this.bgCanvas.style.opacity = String(this.bgOpacity);
  }

  setClickEffect(type = 'magic-circle') {
    const map = {
      'magic-circle': window.RuneMagicCircleCanvas,
      'starlight-ripple': window.StarlightRippleCanvas,
      'golden-feather': window.GoldenFeatherBurstCanvas,
      'moon-petal': window.MoonPetalBloomCanvas,
      'rune-ascend': window.RuneAscendCanvas
    };
    const Cls = map[type] || window.RuneMagicCircleCanvas;
    if (!Cls) throw new Error(`找不到點擊特效模組：${type}`);
    this.currentFx = new Cls({
      canvas: this.fxCanvas,
      speedScale: this.clickSpeedScale,
      sizeScale: this.clickSizeScale,
      opacity: this.clickOpacity,
      enabled: this.clickEnabled
    });
  }

  setClickConfig(opts = {}) {
    if (opts.speedScale !== undefined) this.clickSpeedScale = opts.speedScale;
    if (opts.sizeScale !== undefined) this.clickSizeScale = opts.sizeScale;
    if (opts.opacity !== undefined) this.clickOpacity = opts.opacity;
    if (opts.enabled !== undefined) this.clickEnabled = Boolean(opts.enabled);
    if (this.currentFx && this.currentFx.setConfig) this.currentFx.setConfig(opts);
  }

  setClickEnabled(flag) { this.setClickConfig({ enabled: flag }); }
  setClickSpeed(scale) { this.setClickConfig({ speedScale: scale }); }
  setClickSize(scale) { this.setClickConfig({ sizeScale: scale }); }
  setClickOpacity(val) { this.setClickConfig({ opacity: val }); }

  triggerClick(x, y) {
    if (this.clickEnabled && this.currentFx) this.currentFx.trigger(x, y);
  }

  bindClickSelector(selector = null) {
    if (this._clickHandler) document.removeEventListener('click', this._clickHandler);
    this._clickHandler = (e) => {
      if (!this.clickEnabled) return;
      // Modal 開著時不觸發 click 特效，避免漸入 drawer/modal 上方
      if (document.querySelector('.modal--active, .side-menu--active')) return;
      if (!selector || e.target.closest(selector)) this.triggerClick(e.clientX, e.clientY);
    };
    document.addEventListener('click', this._clickHandler);
  }
}

window.CanvasEffectsManager = CanvasEffectsManager;
