# V3 沉浸式流程 — 事件與時序參考

> **目的**：所有時間點集中在這裡；每次調整動畫 / 切換邏輯前先查這份，改完同步更新。  
> **狀態機** → `ImmersiveController.js`；**常數** → 底部表格。

---

## 狀態機總覽

```
IDLE
 │  click #v3-start-btn（.v3-breathing 呼吸框按鈕）
 ▼
STARTING
 │  fadeIn(150) + fadeOut(300) = ~465ms 黑幕切換
 ▼
VIDEO_A  ── video.play() 開始，播完才轉場
 │
 └─ video.ended  →  _startStarfieldTransition()
      │  fadeOut(800ms) + 星空漸亮
      │  +815ms  「心已如止水」小字淡入
      │  +2615ms 「抬頭便是整片星空」大字淡入
      │  +5000ms 石頭開始落下 → STONES
      │  +6500ms 文字淡出
      ▼

STONES  ← 石頭落下互動
 │  UI 文字 800ms 後淡入
 │  選 1 顆 / 選 2 顆：正常
 │  選滿 3 顆：
 │    - FallingStoneCanvas: _stopSpawn() + cursor:'default' + pointerEvents:'none'
 │    - 800ms 後 → _revealSystemStone()
 │        整體槽位「感應」動畫
 │        1200ms 後選出系統石頭
 │        再 1200ms 後 → _startReveal()
 ▼
REVEAL
 │  _stoneFx.stop()  _starFx.stop()
 │  _setupSession()  建立 DivinationSession
 │  fadeIn(500) = 500ms 黑幕
 │  移除 #v3-stones.v3-stage--active
 │  _goToResult()
 ▼
RESULT
 │  #resultPage.v3-result-ready 加上（觸發 CSS stagger）
 │  app.showResult()
 │  _renderResultStones()
 │  fadeOut(800) = 800ms 黑幕淡出，結果頁出現
 │  shell opacity:0 (transition 0.9s)
 │  1100ms 後 shell.display = 'none'
 ▼
（使用者在結果頁）
 │  click #newDivinationBtn
 ▼
reset() → IDLE
```

---

## 各路徑詳細時序

### Path A：首次占卜 `_onStart()`

| 時間（相對點擊） | 事件 / 動作 | 狀態 |
|---|---|---|
| t ≈ 480ms | 影片開始播放 | VIDEO_A |
| 影片播完 | `video.ended` → `_startStarfieldTransition()` | → STARFIELD |
| 影片結束 +0ms | 影片 pause；石頭 stage active | |
| +0ms | `_fadeOut(800)` 開始 | |
| +815ms | 黑幕消散；**「心已如止水」** 小字淡入 1.4s | |
| +815ms | StarfieldCanvas.fadeIn(2000ms) 開始（星空漸亮） | |
| +2615ms | **「抬頭便是整片星空」** 大字淡入 1.4s（CSS delay 1.8s）| |
| +3815ms | 石頭開始落下 | → STONES |
| +815 + 4500 = +5315ms | 文字淡出 | |
| +3815 + 800 = +4615ms | hint / counter / picked 文字淡入 | |

### Path C：再次占卜（`reset()` 後回 IDLE）

| 時間（相對點擊「再次占卜」） | 事件 / 動作 | 狀態 |
|---|---|---|
| t = 0ms | 點擊 `#newDivinationBtn` | RESULT |
| t = 0ms | `v3Controller.reset()` | → IDLE |
| t = 0ms | shell `display:''` + `opacity:0` + `transition:none` | |
| t = 0ms | IDLE `v3-stage--active` 加上（內容 ready） | |
| t = 0ms + 1 frame | shell `transition: opacity 0.6s` + `opacity:1` 淡入 | |
| t ≈ 600ms | IDLE 第一幕完全顯現 | |

> 注：**shell 永遠不會被隱藏**（移除舊流程中的 `display:none`）。  
> `_startFromHomepage` 標記 `@deprecated`，再次占卜統一由 `reset()` 處理。

---

## 石頭選取時序

```
選第 1 顆
  _onStoneSelected(0, ...)  →  slot[0] 填入，count = 1

選第 2 顆
  _onStoneSelected(1, ...)  →  slot[1] 填入，count = 2

選第 3 顆
  _onStoneSelected(2, ...)  →  slot[2] 填入，count = 3
  FallingStoneCanvas:
    _stopSpawn()
    canvas.style.cursor = 'default'
    canvas.style.pointerEvents = 'none'   ← 完全停止互動
  ImmersiveController:
    setTimeout(_revealSystemStone, 800ms)

t + 800ms  → _revealSystemStone()
  slot[3].classList.add('v3-picked__item--sensing')
  setTimeout(() => {
    // 選系統石頭、填 slot[3]
    slot[3].classList.add('v3-picked__item--filled')
    setTimeout(_startReveal, 1200ms)
  }, 1200ms)

t + 800 + 1200 = t + 2000ms  → _startReveal()
t + 800 + 1200 + 1200 = t + 3200ms  → _startReveal()  ← 實際
```

---

## 結果頁進場時序（CSS driven）

| 元素 | animation | delay |
|---|---|---|
| `.v3-spread__item:nth-child(1)` | `v3-card-rise 0.65s` | `0.15s` |
| `.v3-spread__item:nth-child(2)` | `v3-card-rise 0.65s` | `0.35s` |
| `.v3-spread__item:nth-child(3)` | `v3-card-rise 0.65s` | `0.55s` |
| `.v3-spread__item:nth-child(4)` | `v3-card-rise 0.65s` | `0.75s` |
| `.result-rune:nth-child(1)` | `v3-card-rise 0.65s` | `0.1s` |
| `.result-rune:nth-child(2)` | `v3-card-rise 0.65s` | `0.3s` |
| `.result-rune:nth-child(3)` | `v3-card-rise 0.65s` | `0.5s` |
| `.result-rune:nth-child(4)` | `v3-card-rise 0.65s` | `0.7s` |
| `.interpretation` | `v3-card-rise 0.65s` | `0.9s` |

觸發條件：`#resultPage` 加上 `.v3-result-ready` class（由 `_goToResult()` 設定）。

---

## reset() 清理順序

```
state = 'IDLE'
_stoneFx.destroy() / _starFx.destroy()
clearTimeout(_starfieldTextTimer)
重置 _selectedRuneIds / _selectedRuneOrients / _systemRuneId
video.pause() + load()           ← load() 重置媒體狀態機（讓第二次 play 正常）
UI class 全清除
shell.display = ''               ← 拉回 shell（它在 _goToResult 裡已被隱藏）
shell.opacity = '0'              ← 從透明開始淡入
#v3-idle.classList.add('v3-stage--active')
startBtn.disabled = false
下一幀： shell.transition = 'opacity 0.6s' + opacity = '1'
✔️ shell 永遠在，不再顯示 homepage
```

---

## 常數 / 可調參數

| 常數 | 位置 | 預設值 | 說明 |
|---|---|---|---|
| `_fadeIn(ms)` 預設 | `ImmersiveController._fadeIn` | `150ms` | IDLE→影片 黑幕淡入 |
| `_fadeOut(ms)` 預設 | `ImmersiveController._fadeOut` | `300ms` | 黑幕淡出（播影片時） |
| fadeOut（starfield） | `_startStarfieldTransition` | `800ms` | 星空轉場黑幕淡出 |
| starfield → stones delay | `_startStarfieldTransition` | `3000ms` | 黑幕消後 3s 才落石 |
| starfield text hide | `_startStarfieldTransition` | `4500ms` | 兩行文字存在總時長（淡出 0.6s） |
| StarfieldCanvas.fadeIn | `_startStarfieldTransition` | `2000ms` | 星空背景淡入 |
| 選石後等待 | `_onStoneSelected` | `800ms` | 3顆選完→整體石頭感應 |
| 系統石頭感應 | `_revealSystemStone` | `1200ms` | 感應→顯示系統石頭 |
| 系統石頭→reveal | `_revealSystemStone` | `1200ms` | 顯示→開始 reveal |
| reveal 黑幕 | `_startReveal` | `500ms` | 石頭→黑幕→結果頁 |
| result 淡出 | `_goToResult` | `800ms` | 黑幕消散，結果頁曝出 |
| shell 淡出 | `_goToResult` | `0.9s (CSS)` | shell opacity:0 transition |
| shell display:none | `_goToResult` | `1100ms` | opacity 動畫完成後 |
| pick-ring 動畫 | `_triggerPickEffect` | `1300ms` | 金色光環存活時長 |
| hint/counter/picked 淡入 | `_startStonePhase` | `800ms delay` | UI 文字出現時機 |

---

## 關鍵設計決策（Why）

| 決策 | 原因 |
|---|---|
| **影片播完才轉場** | 敘事完整性；中途冒出石頭打斷沉浸感 |
| `video.load()` 在 `reset()` | 不 load() 的話第二次 `play()` 在某些瀏覽器上會失敗 |
| `pointerEvents: none` 在選滿 3 顆後 | cursor:'default' 只改視覺，仍可 hover；none 才完全封住互動 |
| shell 永遠覆蓋 | reset() 回 IDLE 第一幕，不再跳出到 homepage |
