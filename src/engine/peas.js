// Ping pong peas. They play no part in anything. They just fly about going "Weeeeeeeeeee".
// Turn them on for a scene with `peas: true`.
import { INK, W, H } from './render.js'

export function createPeas(n = 6) {
  return Array.from({ length: n }, (_, i) => ({
    x: 60 + Math.random() * 840,
    y: 40 + Math.random() * 300,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.16 + Math.random() * 0.14),
    vy: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.12),
    ph: i * 1.7,
  }))
}

export function drawPeas(d, peas, dt, now) {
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
    d.cut(d.E(p.x, p.y, 9, 9), '#62d13d', 2)
    ctx.fillStyle = INK
    ctx.fillRect(p.x - 4, p.y - 3, 2.5, 2.5)
    ctx.fillRect(p.x + 2, p.y - 3, 2.5, 2.5)
    ctx.beginPath()
    ctx.arc(p.x, p.y + 2, 2.5, 0, Math.PI)
    ctx.fill()

    if (Math.floor(now / 2200 + p.ph) % 3 === 0) {
      ctx.save()
      ctx.font = "15px 'Special Elite', serif"
      ctx.textAlign = p.vx > 0 ? 'right' : 'left'
      ctx.textBaseline = 'middle'
      const tx = p.x - Math.sign(p.vx) * 14
      ctx.lineWidth = 4
      ctx.strokeStyle = INK
      ctx.strokeText('Weeeeeeeeeee', tx, p.y)
      ctx.fillStyle = '#c9ff9e'
      ctx.fillText('Weeeeeeeeeee', tx, p.y)
      ctx.restore()
    }
  }
}
