// tests/v3-reversed-slot.mjs
// 偵測目標：石頭飛下時若為逆位，點選後槽位圖片也應顯示逆位
//   - 強制讓 FallingStoneCanvas 產出一顆 isUpright=false 的石頭
//   - 模擬點選，驗 slot img 有 v3-img--reversed class
//   - 同時驗 _selectedRuneOrients[0] === false
//   - 也驗 FallingStoneCanvas.onSelect 有把 isUpright 傳到 controller
// 跑法：node pool-run.mjs tests/v3-reversed-slot.mjs

async (page) => {
  const PORT = 'http://localhost:8024'
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })

  const errors = []
  page.on('pageerror', e => errors.push(e.message))

  await page.goto(PORT + '/')
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1500)

  // 觸發流程到 STONES 階段
  await page.evaluate(() => document.getElementById('v3-start-btn').click())
  await page.waitForFunction(() => {
    const ctrl = window.v3Controller
    return ctrl && ctrl.state === 'STONES'
  }, { timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(2000)

  const result = await page.evaluate(() => {
    var ctrl = window.v3Controller
    var fx   = ctrl && ctrl._stoneFx
    if (!ctrl || !fx) return { pass: false, reason: 'no ctrl/fx' }
    var pool = fx._imgPool
    if (!pool || pool.length === 0) return { pass: false, reason: 'no pool' }

    // 重置選取狀態
    ctrl._selectedRuneIds    = [null, null, null]
    ctrl._selectedRuneOrients = [null, null, null]
    fx._selected = 0
    fx._usedSrcs.clear()

    // 強制放一顆逆位石頭 (isUpright=false) 在螢幕中間
    var img = pool[0]
    var stone = {
      x: 200, y: 200,
      vx: 0, vy: 0.5, rot: 0, rotV: 0,
      drawW: 100, drawH: 100,
      img: img, imgSrc: img.src,
      isUpright: false,  // ← 逆位
      hovered: false, selecting: false, selStart: 0, dead: false,
      dying: false, dieStart: 0
    }
    fx._stones = [stone]

    // 模擬點選
    fx._tryPick(200, 200)

    // 驗 1：石頭 selecting=true
    var stoneSelecting = stone.selecting

    // 驗 2：controller 收到 isUpright=false
    var orientRecorded = ctrl._selectedRuneOrients && ctrl._selectedRuneOrients[0]

    // 驗 3：slot 0 圖片有 v3-img--reversed class
    var slot0  = ctrl.$picked && ctrl.$picked.querySelector('[data-slot="0"]')
    var slotImg = slot0 && slot0.querySelector('.v3-picked__img')
    var hasReversedClass = slotImg ? slotImg.classList.contains('v3-img--reversed') : false

    return {
      stoneSelecting:   stoneSelecting,
      orientRecorded:   orientRecorded,   // 期望 false
      hasReversedClass: hasReversedClass, // 期望 true
      pass: stoneSelecting && orientRecorded === false && hasReversedClass
    }
  })

  return Object.assign(result, { errors: errors.slice(0, 5) })
}
