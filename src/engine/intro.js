// The opening sequence, Gilliam style: the Department presents, the Moon resigns,
// reality falls apart, a giant hand stamps a stick of celery APPOINTED, Synyta disapproves,
// and the title stamps in. A cover card comes first, because sound needs a click to start.
import { W, H, INK } from './render.js'
import { drawPlayer } from './player.js'
import { drawSynyta } from './synyta.js'

const PHASES = [
  ['presents', 3200],
  ['moon', 4200],
  ['chaos', 4500],
  ['appointed', 4600],
  ['synyta', 4200],
  ['title', Infinity],
]

export function createIntro(d, { sfx, onStart, onDone }) {
  let state = null // 'cover' | 'play' | null
  let t0 = 0
  const fired = new Set()
  const celery = { x: 480, y: 470, path: [], face: 1 }
  const titleCelery = { x: 140, y: 500, path: [], face: 1 }

  const at = (key, t, ms, fn) => {
    if (t >= ms && !fired.has(key)) {
      fired.add(key)
      fn()
    }
  }

  function phaseAt(t) {
    let acc = 0
    for (const [name, len] of PHASES) {
      if (t < acc + len) return [name, t - acc]
      acc += len
    }
    return ['title', t - acc]
  }

  const paper = (col = '#efe3c2') => {
    d.ctx.fillStyle = col
    d.ctx.fillRect(0, 0, W, H)
  }

  const caption = (text, y = 470, size = 34, color = '#ffffff') => {
    const { ctx } = d
    ctx.save()
    ctx.font = `${size}px 'Abril Fatface', serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 7
    ctx.strokeStyle = INK
    ctx.strokeText(text, W / 2, y)
    ctx.fillStyle = color
    ctx.fillText(text, W / 2, y)
    ctx.restore()
  }

  // a stamp mark that thumps in at time `since`
  const stampMark = (text, x, y, size, since, rot = -0.08) => {
    if (since < 0) return
    const { ctx } = d
    const sc = since < 140 ? 2.2 - 1.2 * (since / 140) : 1
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.scale(sc, sc)
    ctx.font = `${size}px 'Abril Fatface', serif`
    const w = ctx.measureText(text).width + size * 0.8
    ctx.strokeStyle = '#d6202a'
    ctx.lineWidth = Math.max(3, size / 8)
    ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5)
    d.txt(text, 0, 2, size, '#d6202a', 'Abril Fatface')
    ctx.restore()
  }

  const moon = (x, y, sad) => {
    d.piv(x, y, d.wob(1.5, 0.08), () => {
      d.cut(d.E(0, 0, 52, 52), '#fff6b0')
      const { ctx } = d
      ctx.fillStyle = 'rgba(190,170,90,.5)'
      for (const c of [
        [-20, 18, 8],
        [16, 24, 6],
        [24, -18, 7],
      ]) {
        ctx.beginPath()
        ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = INK
      ctx.fillRect(-18, -12, 7, 7)
      ctx.fillRect(10, -12, 7, 7)
      ctx.lineWidth = 3
      ctx.strokeStyle = INK
      ctx.beginPath()
      if (sad) ctx.arc(0, 22, 12, Math.PI + 0.3, -0.3)
      else ctx.arc(0, 8, 12, 0.3, Math.PI - 0.3)
      ctx.stroke()
    })
  }

  // a cut-out hand reaching down from the sky, holding a rubber stamp
  const hand = (x, y) => {
    d.cut(d.R(x - 30, y - 400, 60, 320), '#4b4f5c')
    d.cut(d.R(x - 34, y - 96, 68, 22), '#ffffff')
    d.cut(d.E(x, y - 50, 40, 34), '#f2c9a0')
    for (let i = 0; i < 4; i++) d.cut(d.R(x - 36 + i * 18, y - 40, 16, 34), '#f2c9a0', 2)
    d.cut(d.R(x - 8, y - 6, 16, 26), '#7a4a1e', 2)
    d.cut(d.R(x - 32, y + 18, 64, 18), '#d6202a', 2)
  }

  function draw(now) {
    const { ctx } = d
    if (state === 'cover') {
      paper()
      d.txt('FORM 7B', W / 2, 200, 96, '#d6202a', 'Abril Fatface')
      d.txt('A Department of Impossible Administration production', W / 2, 270, 18, INK)
      if (Math.floor(now / 600) % 2) d.txt('Click to begin', W / 2, 360, 24, INK)
      d.txt('(Sound on, if you dare.)', W / 2, 400, 15, '#6b5a3e')
      return
    }
    const t = now - t0
    const [phase, p] = phaseAt(t)

    if (phase === 'presents') {
      paper()
      at('p1', t, 350, () => sfx('stamp'))
      stampMark('THE DEPARTMENT OF', W / 2, 190, 34, p - 350, 0)
      stampMark('IMPOSSIBLE ADMINISTRATION', W / 2, 260, 34, p - 700, 0)
      at('p2', t, 700, () => sfx('stamp'))
      if (p > 1300) d.txt('presents', W / 2, 340, 26, INK)
    }

    if (phase === 'moon') {
      const g = ctx.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#0b1340')
      g.addColorStop(1, '#2b2f7a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 60; i++) ctx.fillRect((i * 157) % W, (i * 83) % 380, 2, 2)
      const leave = Math.max(0, p - 2200)
      moon(480 + leave * 0.25, 170, true)
      const ly = Math.min(400, 210 + p * 0.09)
      d.piv(470 + Math.sin(p / 300) * 40, ly, Math.sin(p / 250) * 0.4, () => {
        d.cut(d.R(-26, -18, 52, 36), '#ffffff', 2)
        d.txt('I QUIT', 0, 0, 13, INK)
      })
      at('m1', t, PHASES[0][1] + 200, () => sfx('mutation'))
      caption('The Moon has resigned.')
    }

    if (phase === 'chaos') {
      const sub = Math.min(2, Math.floor(p / 1500))
      if (sub === 0) {
        paper('#d8d8d8')
        d.cut(d.P(380, 400, 380, 260, 480, 180, 580, 260, 580, 400), '#9a9a9a')
        const cols = ['#ff3b8d', '#ffd23f', '#00c2a8', '#8a5cff', '#ff7a1a']
        cols.forEach((c, i) => {
          const k = (p % 1500) / 1500
          d.cut(
            d.E(480 + Math.cos(i * 1.3) * k * 380, 300 - k * 220 + Math.sin(i * 2) * 60, 20, 16),
            c,
            2,
          )
        })
        caption('Colours have escaped.')
      } else if (sub === 1) {
        paper('#f4b52c')
        for (let i = 0; i < 3; i++) {
          d.piv(300 + i * 180, 240, d.wob(2, 0.1, i), () => {
            d.cut(d.R(-60, -70, 120, 140), '#fff7e0')
            d.txt('TUESDAY', 0, 0, 20, '#c21d2a', 'Abril Fatface')
          })
        }
        caption('Three Tuesdays have appeared at once.')
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, H)
        g.addColorStop(0, '#2ec4ff')
        g.addColorStop(1, '#ff7ad9')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
        d.cut(d.E(480, 400, 120, 22), '#4aa8ff')
        ctx.fillStyle = '#1f6bff'
        for (let i = 0; i < 30; i++) {
          const y = 390 - ((p * 0.3 + i * 47) % 300)
          ctx.beginPath()
          ctx.ellipse(380 + ((i * 37) % 200), y, 3, 8, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        caption('Rain is falling upward.')
      }
    }

    if (phase === 'appointed' || phase === 'synyta') {
      paper('#f4b52c')
      ctx.fillStyle = '#e8961c'
      for (let x = 0; x < W; x += 48) ctx.fillRect(x, 0, 20, 420)
      ctx.fillStyle = '#14837a'
      ctx.fillRect(0, 420, W, 120)
      drawPlayer(d, celery, 1.25)
      if (phase === 'appointed') {
        const down =
          p < 1600
            ? Math.min(1, (p - 300) / 1000)
            : p < 2400
              ? 1
              : Math.max(0, 1 - (p - 2400) / 900)
        if (p > 300) hand(640, -40 + Math.max(0, down) * 330)
        at('a1', t, PHASES.slice(0, 3).reduce((s, x) => s + x[1], 0) + 1350, () => sfx('stamp'))
        if (p > 1350) stampMark('APPOINTED', 640, 330, 30, p - 1350, -0.15)
        caption('Reality needs an Inspector.', 500)
      } else {
        stampMark('APPOINTED', 640, 330, 30, 1000, -0.15)
        const sy = Math.min(190, -60 + p * 0.5)
        at('s1', t, PHASES.slice(0, 4).reduce((s, x) => s + x[1], 0) + 50, () => sfx('synyta'))
        drawSynyta(d, 300, sy, p > 900 && p < 3800)
        if (p > 900) d.speech("Oh, darling. They've hired a vegetable.", 330, 100, '#ff7ae0')
      }
    }

    if (phase === 'title') {
      paper()
      at('t1', t, PHASES.slice(0, 5).reduce((s, x) => s + x[1], 0) + 250, () => {
        sfx('stamp')
        sfx('fanfare')
      })
      stampMark('FORM 7B', W / 2, 200, 84, p - 250, -0.05)
      if (p > 900) d.txt('In search of the Holy Form 7B', W / 2, 300, 24, INK)
      if (p > 1500 && Math.floor(now / 600) % 2) d.txt('Click to begin', W / 2, 380, 22, INK)
      drawSynyta(d, 820, 150, false)
      drawPlayer(d, titleCelery, 0.9)
    }

    if (phase !== 'title') d.txt('Click to skip', W - 70, H - 18, 13, 'rgba(27,20,16,.6)')
  }

  return {
    get active() {
      return !!state
    },
    showCover() {
      state = 'cover'
    },
    play() {
      state = 'play'
      t0 = performance.now()
      fired.clear()
    },
    // Clicks: on the cover, start; during the film, skip; on the title, begin.
    click() {
      if (state === 'cover') {
        if (onStart) onStart()
        this.play()
        return
      }
      state = null
      onDone()
    },
    draw,
  }
}
