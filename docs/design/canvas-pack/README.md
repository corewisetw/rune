# 盧恩符石占卜網站 — 完整視覺與 Canvas 動畫素材包 v4

## 素材清單

```text
rune-assets-pack-v4/
├── images/
│   ├── runes/                  # 25 張 100% 一致四角花邊盧恩符石（粗體標題位置已下移居中）
│   ├── card-backs/             # 5 款華麗卡片背面（3 深色 + 2 白色）
│   └── backgrounds/            # 6 款 16:9 神秘星空網站背景圖
├── canvas/
│   ├── backgrounds/            # 4 款 Canvas 動態背景（推薦：AuroraNebulaCanvas、FloatingRunesCanvas）
│   ├── click-effects/          # 5 款慢速 Canvas 點擊特效（推薦：RuneMagicCircleCanvas、StarlightRippleCanvas）
│   ├── card-effects/           # ★ 新增：2 款 Canvas 翻牌動畫 + 3 款 Canvas Hover 卡片特效
│   │   ├── CardFlipCanvas.js          # 3D 透視金色流光翻牌動畫
│   │   ├── CardRevealVeilCanvas.js    # 金色光幕星塵揭曉翻牌動畫
│   │   ├── CardHoverAuraCanvas.js     # Hover：金色流光繞邊＋升起星塵
│   │   ├── CardHoverShimmerCanvas.js  # Hover：滑鼠追蹤星光反光＋微閃星芒
│   │   └── CardHoverRuneHaloCanvas.js # Hover：古盧恩符文微光環繞
│   └── CanvasEffectsManager.js # 背景與點擊特效統一管理器
└── demo/
    └── preview.html            # 解壓後直接用瀏覽器開啟，即可完整測試翻牌、Hover、點擊與所有圖片
```

## 翻牌與 Hover Canvas 串接範例

```html
<!-- 1. Canvas 翻牌動畫 -->
<canvas id="rune-card-1" width="240" height="360" class="rune-card"></canvas>
<script src="canvas/card-effects/CardFlipCanvas.js"></script>
<script src="canvas/card-effects/CardHoverAuraCanvas.js"></script>
<script>
  const flipCard = new CardFlipCanvas({
    canvas: document.getElementById('rune-card-1'),
    backSrc: 'images/card-backs/card-back-04-ivory-gold.jpg',
    frontSrc: 'images/runes/rune-01-fehu.jpg',
    duration: 1100
  });
  document.getElementById('rune-card-1').addEventListener('click', () => flipCard.flip());

  // 2. Canvas Hover 特效（自動套用到所有 .rune-card）
  const hoverFx = new CardHoverAuraCanvas();
  hoverFx.attach('.rune-card');
</script>
```
