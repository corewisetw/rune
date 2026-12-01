# Rune stone image set

The active artwork lives in this folder:

- `back/stone-back-indigo_sapphire.webp` — stone reverse
- `front/rune-01-fehu.webp` … `front/rune-25-wyrd.webp` — rune faces

The supplied transparent PNG artwork was converted to WebP (quality 90) for delivery; the 26 images total about 1.2 MB instead of 12.7 MB.

To replace the artwork later, keep these folder and filename conventions and overwrite the corresponding WebP files. If a set uses different filenames or a different folder, add its `basePath`, `back`, and `frontPattern` to `js/data/rune-stone-assets.js`, then change `activeSet`. Rendering, result cards, the shuffle animation, and card backgrounds all use `RuneStoneAssetService`; no view-specific image paths need editing.

`stone-preset.json` is the original stone design preset and is retained with the asset set.
