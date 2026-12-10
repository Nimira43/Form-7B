// Synyta: the Secret Special Spider. A sassy diva who lives in a corner cobweb
// and gives hints (three per incident) wrapped in insults.
import { INK } from './render.js'

// scene.web is 'tl' (top-left, default) or 'tr' (top-right).
export function webInfo(scene) {
  const right = scene.web === 'tr'
  return {
    right,
    x: right ? 882 : 76,
    side: right ? 1 : -1,
    rect: right ? [868, 0, 92, 84] : [0, 0, 92, 84],
  }
}

export function drawWeb(d, scene) {
  const { ctx } = d
  ctx.save()
  if (webInfo(scene).right) {
    ctx.translate(960, 0)
    ctx.scale(-1, 1)
  }
  const strands = () => {
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(a) * 88, Math.sin(a) * 78)
      ctx.stroke()
    }
    for (let r = 18; r <= 72; r += 18) {
      ctx.beginPath()
      for (let i = 0; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2)
        const sag = i % 5 ? 3 : 0
        const x = Math.cos(a) * r * 1.12 + sag
        const y = Math.sin(a) * r + sag
        if (i) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      ctx.stroke()
    }
  }
  ctx.strokeStyle = 'rgba(20,10,30,.35)'
  ctx.lineWidth = 3
  strands()
  ctx.strokeStyle = 'rgba(255,255,255,.9)'
  ctx.lineWidth = 1.5
  strands()
  ctx.restore()
}

// Synyta as Nick drew her: one big round black body, huge eyes with red irises,
// long lashes, glossy red lips and eight long wiggly legs.
export function drawSynyta(d, x, y, talking) {
  const { ctx } = d
  ctx.strokeStyle = 'rgba(255,255,255,.9)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x, 0)
  ctx.lineTo(x, y - 30)
  ctx.stroke()

  // leg paths for the right side, mirrored for the left
  const LEGS = [
    [24, -16, 40, -34, 58, -32, 64, -20],
    [29, -5, 50, -10, 68, -8, 68, 3],
    [29, 7, 48, 11, 63, 24, 59, 33],
    [20, 20, 30, 37, 43, 48, 35, 52],
  ]

  d.piv(x, y, d.wob(1.6, 0.1), () => {
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const k of [-1, 1]) {
      LEGS.forEach((L, i) => {
        const w1 = Math.sin(d.T * 6 + i * 1.3 + (k > 0 ? 0.8 : 0)) * 4
        const w2 = Math.sin(d.T * 6 + i * 1.3 + 1 + (k > 0 ? 0.8 : 0)) * 5
        const leg = () => {
          ctx.beginPath()
          ctx.moveTo(k * L[0], L[1])
          ctx.lineTo(k * L[2], L[3] + w1)
          ctx.lineTo(k * L[4], L[5] + w2)
          ctx.lineTo(k * L[6], L[7] + w2)
        }
        leg()
        ctx.strokeStyle = 'rgba(20,10,30,.3)'
        ctx.lineWidth = 6
        ctx.save()
        ctx.translate(3, 4)
        ctx.stroke()
        ctx.restore()
        leg()
        ctx.strokeStyle = '#120e0b'
        ctx.lineWidth = 5
        ctx.stroke()
      })
    }

    // body
    d.cut(d.E(0, 0, 33, 31), '#14100d')

    // eyes, with a slow diva blink
    const blink = Math.floor(d.T * 10) % 47 === 0
    for (const [ex, ey] of [
      [-11, -7],
      [12, -5],
    ]) {
      if (blink) {
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(ex - 8, ey + 1)
        ctx.quadraticCurveTo(ex, ey + 5, ex + 8, ey + 1)
        ctx.stroke()
      } else {
        d.cut(d.E(ex, ey, 8, 9), '#ffffff', 1.5)
        const look = Math.sin(d.T * 0.7) * 1.5
        ctx.fillStyle = '#d81e2c'
        ctx.beginPath()
        ctx.arc(ex + look, ey + 1, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(ex + look + 1.5, ey - 0.5, 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
      // lashes: black with a pink sheen
      for (let j = 0; j < 5; j++) {
        const a = -Math.PI * (0.85 - j * 0.175)
        const flutter = talking ? Math.sin(d.T * 12 + j) * 1.5 : 0
        const x1 = ex + Math.cos(a) * 8.5
        const y1 = ey + Math.sin(a) * 9.5
        const x2 = ex + Math.cos(a) * 19
        const y2 = ey + Math.sin(a) * 19 - 3 + flutter
        ctx.strokeStyle = '#000000'
        ctx.lineWidth = 2.6
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
        ctx.strokeStyle = '#ff9fd0'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x1 + 1, y1)
        ctx.lineTo(x2 + 1, y2 + 1)
        ctx.stroke()
      }
    }

    // lip-glossed mouth
    const open = talking && Math.floor(d.T * 9) % 2
    if (open) {
      d.cut(
        () => {
          ctx.beginPath()
          ctx.moveTo(-11, 10)
          ctx.quadraticCurveTo(0, 14, 11, 10)
          ctx.quadraticCurveTo(0, 26, -11, 10)
          ctx.closePath()
        },
        '#e8173a',
        1.5,
      )
    } else {
      ctx.strokeStyle = '#e8173a'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(-11, 11)
      ctx.quadraticCurveTo(-4, 21, 9, 15)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(255,255,255,.75)'
    ctx.beginPath()
    ctx.ellipse(-3, open ? 15 : 14, 2.5, 1.2, -0.3, 0, Math.PI * 2)
    ctx.fill()
  })
}

// The red and white vaudeville hook, used to drag the satsuma off stage.
export function drawHook(d, side, tipX, y) {
  const { ctx } = d
  const x0 = side < 0 ? -30 : 990
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(x0, y)
    ctx.lineTo(tipX, y)
    ctx.arc(tipX, y + 14, 14, -Math.PI / 2, Math.PI / 2, side > 0)
  }
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  path()
  ctx.strokeStyle = '#1b1410'
  ctx.lineWidth = 12
  ctx.stroke()
  path()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 7
  ctx.stroke()
  path()
  ctx.setLineDash([12, 12])
  ctx.strokeStyle = '#d6202a'
  ctx.stroke()
  ctx.restore()
}
