# V3 沉浸式流程 — 事件與時序參考

> **目的**：所有時間點集中在這裡；每次調整動畫 / 切換邏輯前先查這份，改完同步更新。  
> **狀態機** → `ImmersiveController.js`；**常數** → 底部表格。

---

## 狀態機總覽

```
IDLE
 │  click #v3-start-btn (_onStart)
 │  或 click #startBtn  (_startFromHomepage，再次占卜路徑)
 ▼
STARTING
 │  _onStart:         fadeIn(150) + fadeOut(300) = ~465ms 黑幕切換
 │  _startFromHomepage: 立即黑幕(0ms) + 1 frame + fadeOut(500) ~515ms
 ▼
VIDEO_A  ── video.play() 開始
 │
 ├─ [路徑 A] timeupdate → currentTime ≥ STONE_TRIGGER_T (2.5s)  ← 只有 _onStart 路徑有
 │    └─ _startStonePhaseDuringVideo()  →  STONES_ENTER → STONES
 │
 └─ [路徑 B] video.ended  (影片播完；或路徑 A 的 fallback)
      └─ _startStarfieldTransition()  →  STARFIELD
            │  fadeOut(800) = 800ms 黑幕淡出
            │  + 顯示「心已如水止」文字
            │  + StarfieldCanvas.fadeIn(2000ms)
            │  + 文字 4500ms 後淡出
            │  + 3000ms 後 →  STONES_ENTER → _startStonePhase() → STONES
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

### Path A：首次占卜 `_onStart()`（IDLE → 影片 → timeupdate 路徑）

| 時間（相對點擊） | 事件 / 動作 | 狀態 |
|---|---|---|
| t = 0ms | 點擊 `#v3-start-btn` | IDLE |
| t = 0ms | `button.disabled = true` | → STARTING |
| t = 0ms | 嘗試 `video.play()` 聲索 autoplay | |
| t = 0ms | `_fadeIn(150)` 開始 | |
| t ≈ 165ms | 黑幕完成；IDLE `v3-stage--active` 移除；影片層顯示 | |
| t ≈ 165ms | `_fadeOut(300)` 開始 | |
| t ≈ 480ms | 黑幕消散，影片曝出 | → VIDEO_A |
| t ≈ 480ms | `video.play()` 正式播放 | |
| t ≈ 480ms + 2.5s = ≈3s | `timeupdate` 偵測到 `currentTime ≥ 2.5s` | |
| t ≈ 3s | `_startStonePhaseDuringVideo()` | → STONES_ENTER |
| t ≈ 3s | 石頭 stage 疊加影片；StarfieldCanvas fadeIn(3000ms) | |
| t ≈ 3s | `_startStonePhase()` | → STONES |
| t ≈ 3s + 800ms | hint / counter / picked 文字淡入 | |
| ⋮ | 使用者選石頭 | |

### Path B：首次占卜 `_onStart()`（影片播完，starfield 路徑）

| 時間（相對點擊） | 事件 / 動作 | 狀態 |
|---|---|---|
| ≈ 480ms | 影片開始 | VIDEO_A |
| 影片時長（依 1-video.mp4） | `video.ended` | |
| 影片結束 | `_startStarfieldTransition()` | → STARFIELD |
| +0ms | 影片 pause；石頭 stage active | |
| +0ms | `_fadeOut(800)` 開始 | |
| +815ms | 黑幕消散；顯示「心已如水止」文字 | |
| +815ms | `StarfieldCanvas.fadeIn(2000ms)` 開始 | |
| +815ms + 3000ms = +3815ms | `_startStonePhase()` | → STONES_ENTER → STONES |
| +815ms + 4500ms = +5315ms | 「心已如水止」文字淡出 | |
| +3815ms + 800ms | hint / counter / picked 文字淡入 | |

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
_pendingTimeUpdateCleanup()      ← 清掉 timeupdate listener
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
| `STONE_TRIGGER_T` | `ImmersiveController.js` 底部 | `2.5` (秒) | 影片播放到幾秒觸發石頭落下 |
| `_fadeIn(ms)` 預設 | `ImmersiveController._fadeIn` | `150ms` | IDLE→影片 黑幕淡入 |
| `_fadeOut(ms)` 預設 | `ImmersiveController._fadeOut` | `300ms` | 黑幕淡出（播影片時） |
| fadeOut（homepage路徑） | `_startFromHomepage` | `500ms` | 再次占卜黑幕淡出 |
| fadeOut（starfield） | `_startStarfieldTransition` | `800ms` | 星空轉場黑幕淡出 |
| starfield → stones delay | `_startStarfieldTransition` | `3000ms` | 黑幕消後 3s 才落石 |
| starfield text hide | `_startStarfieldTransition` | `4500ms` | 「心已如水止」存在時長 |
| StarfieldCanvas.fadeIn（路徑A） | `_startStonePhaseDuringVideo` | `3000ms` | 疊加在影片上的星空淡入 |
| StarfieldCanvas.fadeIn（路徑B） | `_startStarfieldTransition` | `2000ms` | 純星空背景淡入 |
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
| `timeupdate` 而非 `setTimeout` 觸發石頭 | 影片播速可能因網路緩衝而變動；用時間戳才精確 |
| 兩個觸發路徑（timeupdate + ended） | timeupdate = 正常路徑（影片中途）；ended = fallback（影片先播完才觸發） |
| `video.load()` 在 `reset()` | 不 load() 的話第二次 `play()` 在某些瀏覽器上會失敗 |
| `pointerEvents: none` 在選滿 3 顆後 | cursor:'default' 只改視覺，仍可 hover；none 才完全封住互動 |
| `_startFromHomepage` 不走 timeupdate 路徑 | 再次占卜時用戶已看過完整流程，直接跳 starfield 節奏較流暢；若要改需複製 step 5a |
| `button.disabled` 在 `_onStart` 但不在 `_startFromHomepage` | IDLE 按鈕在 homepage 路徑中不存在（已是 shell 內部狀態） |
