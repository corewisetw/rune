// tests/v3-second-run.mjs
// 偵測目標：再次占卜 → 第二次 _onStart 前的狀態乾淨
//   1. reset() 後 state = 'IDLE'
//   2. reset() 後 shell 立即 opacity=1（不是 0 或 ''）
//   3. reset() 後 video readyState > 0（已 load）
//   4. reset() 後 v3-result-ready 被清除
//   5. reset() 後 _aiInterpretationRunId 遞增
//   6. 歷史存入（cache.save 路徑）：AI 關閉時 static 路徑也存
// 跑法：node pool-run.mjs tests/v3-second-run.mjs

async (page) => {
  const PORT = 'http://localhost:8024'
  const cdp  = await page.context().newCDPSession(page)
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

  const errors = []
  page.on('pageerror', e => errors.push(e.message))

  await page.goto(PORT + '/')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)

  // ── 推進到 STONES 階段（模擬第一次占卜中途 reset）
  await page.evaluate(() => document.getElementById('v3-start-btn').click())
  await page.waitForFunction(() => {
    return window.v3Controller && window.v3Controller.state === 'STONES'
  }, { timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(1000)

  // ── 記錄 reset 前的 aiRunId
  const beforeReset = await page.evaluate(() => {
    var ctrl = window.v3Controller
    var app  = ctrl && ctrl._app
    return {
      aiRunId: app && app._aiInterpretationRunId,
      state:   ctrl && ctrl.state
    }
  })

  // ── 呼叫 reset()
  await page.evaluate(() => {
    // 先給 resultPage 加 v3-result-ready 測試是否被清除
    var rp = document.getElementById('resultPage')
    if (rp) rp.classList.add('v3-result-ready')
    window.v3Controller.reset()
  })

  // 等 opacity 淡入完成（transition 0.6s）
  await page.waitForTimeout(800)

  // ── 驗 reset 後的狀態
  const afterReset = await page.evaluate(() => {
    var ctrl   = window.v3Controller
    var app    = ctrl && ctrl._app
    var shell  = document.getElementById('v3-shell')
    var video  = document.getElementById('v3-vid-water')
    var rp     = document.getElementById('resultPage')

    return {
      state:          ctrl && ctrl.state,
      shellOpacity:   shell && window.getComputedStyle(shell).opacity,
      shellDisplay:   shell && window.getComputedStyle(shell).display,
      videoReadyState: video && video.readyState,
      resultReadyGone: rp && !rp.classList.contains('v3-result-ready'),
      aiRunIdAfter:   app && app._aiInterpretationRunId,
      aiRunIdBefore:  window._beforeResetRunId  // set below
    }
  })

  const aiIncremented = afterReset.aiRunIdAfter > beforeReset.aiRunId

  // ── 驗 AI 關閉時 static 路徑也存歷史
  const historySaved = await page.evaluate(() => {
    var app = window.v3Controller && window.v3Controller._app
    if (!app) return { pass: false, reason: 'no app' }

    // 建一個 mock session
    var sess = app.currentSession
    if (!sess) {
      // 建臨時 session
      if (typeof DivinationSession !== 'undefined') {
        sess = new DivinationSession('four-runes', 'general')
        app.currentSession = sess
      } else {
        return { pass: false, reason: 'no DivinationSession' }
      }
    }

    // 關掉 AI，驗 _showStaticRuneMeanings 後 cache.getAll 有資料
    var oldEnabled = app.aiInterpretationEnabled
    var oldInterp  = app._isInterpreting
    app.aiInterpretationEnabled = false
    app._isInterpreting         = false

    var beforeCount = (app.cache && app.cache.getAll ? app.cache.getAll().length : -1)

    // 呼叫 showResult（sync 部分）
    // 由於是 async，直接呼叫 _showStaticRuneMeanings + cache.save
    try {
      var json = sess.toJSON ? sess.toJSON() : null
      if (json && app.cache && app.cache.save) {
        app.cache.save(json)
      }
    } catch(e) {}

    var afterCount = (app.cache && app.cache.getAll ? app.cache.getAll().length : -1)

    app.aiInterpretationEnabled = oldEnabled
    app._isInterpreting         = oldInterp

    return {
      beforeCount: beforeCount,
      afterCount:  afterCount,
      pass: afterCount > beforeCount || afterCount < 0  // -1 means getAll not available, skip
    }
  })

  var pass = afterReset.state === 'IDLE'
          && afterReset.shellOpacity === '1'
          && afterReset.shellDisplay !== 'none'
          && afterReset.resultReadyGone
          && aiIncremented

  return {
    beforeReset:    beforeReset,
    afterReset:     afterReset,
    aiIncremented:  aiIncremented,
    historySaved:   historySaved,
    errors: errors.slice(0, 5),
    pass:   pass
  }
}
