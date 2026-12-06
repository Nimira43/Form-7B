// Ping pong peas. They play no part in anything. They just fly about squealing.
// Each one squeals now and then (a synthesised slide whistle; the chickpea sings "o-LÉÉÉ").
// The words are only drawn when sound is off.
// Turn them on for a scene with `peas: true`.
import { INK, W, H } from './render.js'

export function createPeas(n = 6) {
  return Array.from({ length: n }, (_, i) => ({
    x: 60 + Math.random() * 840,
    y: 40 + Math.random() * 300,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.16 + Math.random() * 0.14),
    vy: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.12),
    ph: i * 1.7,
    // the first one is the hero: a Spanish chickpea, a charmer
    chick: i === 0,
    next: performance.now() + 2000 + i * 1900 + Math.random() * 3000,
  }))
}

export function drawPeas(d, peas, dt, now, { showText = true, onSqueal } = {}) {
  const { ctx } = d
  for (const p of peas) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (p.x < 12 || p.x > W - 12) {
      p.vx *= -1
      p.x = Math.min(Math.max(p.x, 12), W - 12)
    }
    if (p.y < 12 || p.y > H - 12) {
      p.vy *= -1
      p.y = Math.min(Math.max(p.y, 12), H - 12)
    }
    if (p.chick) {
      d.cut(d.E(p.x, p.y, 13, 12), '#e9c98f', 2)
      ctx.strokeStyle = '#b8955c'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(p.x - 2, p.y - 11)
      ctx.quadraticCurveTo(p.x + 5, p.y - 2, p.x - 1, p.y + 10)
      ctx.stroke()
      ctx.fillStyle = INK
      ctx.fillRect(p.x - 6, p.y - 4, 3, 3)
      ctx.fillRect(p.x + 3, p.y - 4, 3, 3)
      // a dashing little moustache and a rose
      ctx.lineWidth = 2
      ctx.strokeStyle = INK
      ctx.beginPath()
      ctx.moveTo(p.x - 6, p.y + 2)
      ctx.quadraticCurveTo(p.x, p.y - 1, p.x + 6, p.y + 2)
      ctx.stroke()
      ctx.strokeStyle = '#2f8a2f'
      ctx.beginPath()
      ctx.moveTo(p.x + 2, p.y + 5)
      ctx.lineTo(p.x + 14, p.y + 9)
      ctx.stroke()
      d.cut(d.E(p.x + 15, p.y + 9, 4, 4), '#e8173a', 1.5)
    } else {
      d.cut(d.E(p.x, p.y, 9, 9), '#62d13d', 2)
      ctx.fillStyle = INK
      ctx.fillRect(p.x - 4, p.y - 3, 2.5, 2.5)
      ctx.fillRect(p.x + 2, p.y - 3, 2.5, 2.5)
      ctx.beginPath()
      ctx.arc(p.x, p.y + 2, 2.5, 0, Math.PI)
      ctx.fill()
    }

    let squealing = now - (p.last || -1e9) < 1200
    if (now > p.next) {
      p.last = now
      p.next = now + (p.chick ? 9000 : 7000) + Math.random() * 7000
      squealing = true
      if (onSqueal) onSqueal(p)
    }
    if (showText && squealing) {
      ctx.save()
      ctx.font = "15px 'Special Elite', serif"
      ctx.textAlign = p.vx > 0 ? 'right' : 'left'
      ctx.textBaseline = 'middle'
      const tx = p.x - Math.sign(p.vx) * (p.chick ? 18 : 14)
      ctx.lineWidth = 4
      ctx.strokeStyle = INK
      ctx.strokeText(p.chick ? 'Oleeeeeeeeeeee' : 'Weeeeeeeeeee', tx, p.y)
      ctx.fillStyle = p.chick ? '#ffc46b' : '#c9ff9e'
      ctx.fillText(p.chick ? 'Oleeeeeeeeeeee' : 'Weeeeeeeeeee', tx, p.y)
      ctx.restore()
    }
  }
}
