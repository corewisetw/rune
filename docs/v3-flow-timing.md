# V3 沉浸式流程 — 最終狀態與時序

> 本文件以目前程式實際值為準：`js/v3/ImmersiveController.js`、`js/v3/FallingStoneCanvas.js`、`css/v3-immersive.css`。調整動畫時請同步更新 [`v3-storyboard.md`](v3-storyboard.md)。

## 狀態機

```text
IDLE
 └─ click #v3-start-btn → STARTING
      ├─ 黑幕 fade in 150ms → fade out 300ms（各含 15ms helper 緩衝）
      ├─ 約 480ms 後進 VIDEO_A，影片 one-shot 播放
      └─ play() 失敗 → 直接星空轉場
           video.ended ─┐
           play fail ───┴→ STARFIELD
                ├─ 黑幕淡出 800ms，文字／星空計時開始
                └─ 約 7800ms 後 → STONES
                     ├─ 選三顆，槽位可退回重選
                     ├─ 第三顆後 800ms → 整體槽位感應
                     ├─ 感應 1200ms → 系統抽「整體」石
                     └─ 再 1200ms → REVEAL
                          ├─ 停特效、建立 session、黑幕淡入 500ms
                          └─ RESULT
                               ├─ showResult / render 四石牌陣
                               ├─ 黑幕淡出 800ms
                               └─ shell 淡出 900ms，1100ms 後 display:none
                                    click #newDivinationBtn → reset() → IDLE
```

`STONES` 時使用者選取、第三顆後的系統抽石，以及 REVEAL 的條件皆由 `ImmersiveController` 控制。`FallingStoneCanvas` 負責落石、點擊命中與選滿三顆後停止生成／鎖定 canvas。

## 首次占卜與影片

以下相對時間由使用者點擊開始：

| 相對時間 | 動作 | 狀態 |
|---|---|---|
| t = 0 | 點 `#v3-start-btn`，同步嘗試取得影片 autoplay 權限 | IDLE → STARTING |
| t = 0–150ms（helper 約 165ms） | 黑幕淡入，停用開始按鈕 | STARTING |
| 約 t = 165ms | IDLE 隱去，影片顯示 | STARTING |
| t ≈ 480ms | 黑幕淡出結束，正式呼叫 `video.play()` | VIDEO_A |
| 影片結束 | pause／隱去影片，啟動星空轉場 | STARFIELD |
| `video.play()` reject | 不等待影片，直接啟動星空轉場 | STARFIELD |

影片長度由媒體檔案決定，不在程式中寫死。`reset()` 會 pause、將 `currentTime` 歸零並呼叫 `load()`，確保下一輪可播放。

## 星空轉場時序

以下相對時間以影片結束（或播放失敗而進入轉場）的瞬間為 `T0`。黑幕 fade-out helper 完成時間約為 815ms（800ms + 15ms）。

| 相對 T0 | 動作 |
|---|---|
| 0ms | 隱去影片，`#v3-stones` stage 就位；`StarfieldCanvas.start(0)`；黑幕開始淡出 800ms |
| 約 815ms | 「心已如止水」開始 opacity 1.2s 淡入 |
| 約 3015ms | 「心已如止水」開始 opacity 0.6s 淡出 |
| 約 3615ms | 前句淡出 callback 後，「抬頭便是整片星空」推入（opacity 2.2s、transform 2.5s）；星空同步 2s 漸亮 |
| 約 6815ms | 第二句開始 opacity 0.6s 淡出 |
| 約 7815ms | `STONES_ENTER` → `_startStonePhase()` → `STONES` |
| 約 8615ms | 提示、計數、槽位 UI 加上顯示 class，開始淡入 |

落石 canvas 在進入 `STONES` 時立即啟動；符石素材先行載入，至少載入 5 張或等待最多 3 秒後開始生成。因而實際第一顆可見落石還受素材載入速度影響。石頭垂直速度為 `1.6–2.6 px/frame`（約 `96–156 px/s @ 60fps`），水平速度與旋轉速度維持原值。

## 選石與系統石時序

```text
選第 1 顆：填過去槽，count=1
選第 2 顆：填現在槽，count=2
選第 3 顆：填未來槽，count=3
  FallingStoneCanvas._stopSpawn()
  canvas cursor='default'，pointerEvents='none'（落石畫布鎖定）
  ImmersiveController 等待 800ms
    → _revealSystemStone()
       整體槽加入 sensing class
       1200ms 後抽出未使用符石並填入整體槽
       再 1200ms 後呼叫 _startReveal()
```

第三顆選定至 REVEAL 約 3200ms（800 + 1200 + 1200）。填好的前三個槽位仍可點擊；`_removeStone()` 會清除該選取、解鎖圖片並呼叫 `restartSpawn()`。重新占卜的 `reset()` 也會清除 canvas 的 inline `pointerEvents`／`cursor`，避免舊一輪的鎖定阻止下一輪點石。

## REVEAL 與結果頁

| 順序 | 動作 |
|---|---|
| 1 | `_startReveal()` 將 state 設為 `REVEAL`，停止落石與星空特效，建立四石 `DivinationSession` |
| 2 | 黑幕淡入 500ms，隱藏石頭 stage |
| 3 | `_goToResult()` 加上 `#resultPage.v3-result-ready`，等待 `app.showResult()` 完成，再繪製四石牌陣 |
| 4 | 黑幕淡出 800ms，結果頁顯現 |
| 5 | shell opacity 0，CSS transition 900ms；1100ms 後 `display:none` |

四石順序是過去、現在、未來、整體；牌陣位置為左、中、右、上。結果頁點石頭呼叫符石含義說明。`v3-result-ready` 觸發結果卡片與解讀的 CSS stagger：

| 元素 | 動畫 | delay |
|---|---|---|
| `.v3-spread__item:nth-child(1–4)` | `v3-card-rise 0.65s` | 0.15s、0.35s、0.55s、0.75s |
| `.result-rune:nth-child(1–4)` | `v3-card-rise 0.65s` | 0.1s、0.3s、0.5s、0.7s |
| `.interpretation` | `v3-card-rise 0.65s` | 0.9s |

## 再次占卜 `reset()`

點擊 `#newDivinationBtn` 時以 capture listener 攔截舊 handler，呼叫 `reset()`：

1. 設 state 為 `IDLE`，destroy 舊的落石／星空 canvas，清除星空文字 timer 與選石資料。
2. pause／歸零／load 影片；移除各 stage 的 active class、清空槽位與計數。
3. **清除 `#v3-stone-cvs` inline `pointerEvents` 與 `cursor`**，供下一輪同一個 canvas 恢復互動。
4. 移除結果頁 `v3-result-ready`，shell 顯示並恢復 pointer events。
5. IDLE stage active、開始按鈕解除 disabled；下一個 animation frame 將 shell 以 opacity 0.6s 淡入。

| 相對點擊再次占卜 | 動作 |
|---|---|
| 0ms | `reset()`，shell display 恢復、opacity 設 0；清除選石畫布鎖定 |
| 同一 frame | IDLE stage active，開始按鈕可用 |
| 下一個 animation frame | transition 設為 opacity 0.6s，shell opacity 設 1 |
| 約 600ms | IDLE 呼吸框完成淡入 |

## 主要時間值

| 項目 | 實際設定 | 程式位置 |
|---|---:|---|
| 開始黑幕淡入／淡出 | 150ms／300ms（helper 各 +15ms） | `_onStart()` |
| 星空黑幕淡出 | 800ms（helper +15ms） | `_startStarfieldTransition()` |
| 「心已如止水」淡入／停留後淡出 | 1.2s／2200ms 後開始 0.6s 淡出 | `_startStarfieldTransition()` |
| 星空文字第二句推入 | 前句淡出 callback 後；opacity 2.2s、transform 2.5s | `_startStarfieldTransition()` |
| 星空漸亮 | 2000ms，與第二句推入同步 | `StarfieldCanvas.fadeIn()` |
| 星空轉場至落石 | 7000ms（自 fade-out promise callback 起計） | `_startStarfieldTransition()` |
| 石頭垂直速度 | 1.6–2.6 px/frame（約 96–156 px/s @ 60fps） | `FallingStoneCanvas._makeStone()` |
| 選石 UI 延遲 | 800ms | `_startStonePhase()` |
| 第三顆至感應 | 800ms | `_onStoneSelected()` |
| 感應至系統石 | 1200ms | `_revealSystemStone()` |
| 系統石至 reveal | 1200ms | `_revealSystemStone()` |
| Reveal 黑幕／結果黑幕淡出 | 500ms／800ms（helper +15ms） | `_startReveal()`／`_goToResult()` |
| shell 結果淡出／隱藏 | 900ms／1100ms | `_goToResult()` |
| reset 後 shell 淡入 | 600ms | `reset()` |

## 設計與回歸注意事項

- 影片結束後才進入星空；播放失敗時走相同轉場，不應卡住。
- 選滿三顆僅鎖定落石 canvas；槽位仍允許退回重選。
- `pointerEvents='none'` 是落石 canvas 的 inline style；新一輪重用 canvas 前必須在 `reset()` 清除。
- shell 在結果頁淡出並隱藏；再次占卜時需恢復 display、opacity 與 pointer events。
- 狀態／動畫時間若調整，需同時更新本文件與分鏡文件，並重跑 V3 回歸測試。
