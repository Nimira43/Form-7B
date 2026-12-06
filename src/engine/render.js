// Canvas renderer and Gilliam-style cut-out drawing helpers.
// Everything is drawn in a fixed 960x540 logical space.

export const W = 960
export const H = 540
export const INK = '#1b1410'

function makePaper(ctx) {
  const pc = document.createElement('canvas')
  pc.width = pc.height = 96
  const p = pc.getContext('2d')
  const img = p.createImageData(96, 96)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 70
  }
  p.putImageData(img, 0, 0)
  return ctx.createPattern(pc, 'repeat')
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d')
  const paper = makePaper(ctx)
  let dpr = 1
  const fit = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = W * dpr
    canvas.height = H * dpr
  }
  fit()
  window.addEventListener('resize', fit)

  // mouse: logical coords in scene space (flipped when gravity is)
  // raw: logical coords as seen on screen
  const d = { ctx, T: 0, mouse: { x: -99, y: -99 }, raw: { x: -99, y: -99 } }

  // Stepped time gives the jerky, low frame rate cut-out animation feel.
  d.begin = (now) => {
    d.T = Math.floor(now / 110) * 0.11
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  d.wob = (k, a = 0.04, ph = 0) => Math.sin(d.T * k + ph) * a

  // Path builders: each returns a function that traces the path.
  d.R = (x, y, w, h) => () => {
    ctx.beginPath()
    ctx.rect(x, y, w, h)
  }
  d.E = (x, y, rx, ry) => () => {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  }
  d.P =
    (...p) =>
    () => {
      ctx.beginPath()
      ctx.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
      ctx.closePath()
    }
  d.B = (circles) => () => {
    ctx.beginPath()
    for (const c of circles) {
      ctx.moveTo(c[0] + c[2], c[1])
      ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2)
    }
  }

  // A paper cut-out: drop shadow, flat fill, paper grain, ink outline.
  d.cut = (path, fill, lw = 3) => {
    ctx.save()
    ctx.translate(4, 5)
    path()
    ctx.fillStyle = 'rgba(20,10,30,.3)'
    ctx.fill()
    ctx.restore()
    path()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.save()
    ctx.clip()
    ctx.globalAlpha = 0.25
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = paper
    ctx.fillRect(-W, -H, W * 3, H * 3)
    ctx.restore()
    path()
    ctx.lineWidth = lw
    ctx.strokeStyle = INK
    ctx.lineJoin = 'round'
    ctx.stroke()
  }

  // Draw something rotated about a pin, like a jointed paper puppet.
  d.piv = (x, y, a, fn) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    fn()
    ctx.restore()
  }

  d.txt = (s, x, y, size, color, font = 'Special Elite') => {
    ctx.font = `${size}px '${font}', serif`
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(s, x, y)
  }

  // An eye whose pupil follows the pointer, whatever transform it is drawn under.
  d.eye = (x, y, r) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = INK
    ctx.stroke()
    const m = ctx.getTransform()
    const ex = m.a * x + m.c * y + m.e
    const ey = m.b * x + m.d * y + m.f
    const dx = d.raw.x * dpr - ex
    const dy = d.raw.y * dpr - ey
    const det = m.a * m.d - m.b * m.c || 1
    const lx = (m.d * dx - m.c * dy) / det
    const ly = (-m.b * dx + m.a * dy) / det
    const a = Math.atan2(ly, lx)
    ctx.beginPath()
    ctx.arc(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.45, 0, Math.PI * 2)
    ctx.fillStyle = INK
    ctx.fill()
  }

  // Day of the Tentacle style speech: coloured, outlined text above a speaker.
  d.speech = (text, x, y, color) => {
    ctx.save()
    ctx.font = "18px 'Special Elite', serif"
    const max = 320
    const lines = []
    let line = ''
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w
      if (ctx.measureText(t).width > max && line) {
        lines.push(line)
        line = w
      } else line = t
    }
    if (line) lines.push(line)
    const lh = 22
    const top = Math.max(12, y - lines.length * lh)
    const cx = Math.min(Math.max(x, max / 2 + 10), W - max / 2 - 10)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.lineJoin = 'round'
    lines.forEach((l, i) => {
      ctx.lineWidth = 5
      ctx.strokeStyle = INK
      ctx.strokeText(l, cx, top + i * lh)
      ctx.fillStyle = color
      ctx.fillText(l, cx, top + i * lh)
    })
    ctx.restore()
  }

  // Comic-strip speech bubble. (x, y) is where the bubble sits, (tx, ty) where the tail points.
  d.bubble = (text, x, y, tx = x, ty = y + 30) => {
    ctx.save()
    ctx.font = "15px 'Special Elite', serif"
    const max = 230
    const lines = []
    let line = ''
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w
      if (ctx.measureText(t).width > max && line) {
        lines.push(line)
        line = w
      } else line = t
    }
    if (line) lines.push(line)
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 26
    const bh = lines.length * 19 + 16
    const bx = Math.min(Math.max(x - bw / 2, 6), W - bw - 6)
    const by = Math.max(6, y - bh)
    const mid = Math.min(Math.max(tx, bx + 18), bx + bw - 18)
    d.cut(d.P(mid - 9, by + bh - 3, mid + 9, by + bh - 3, tx, ty), '#ffffff', 2)
    d.cut(
      () => {
        ctx.beginPath()
        ctx.roundRect(bx, by, bw, bh, 12)
      },
      '#ffffff',
      2,
    )
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(mid - 7, by + bh - 4, 14, 4)
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 9 + i * 19))
    ctx.restore()
  }

  return d
}
