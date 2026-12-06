// Cameos: characters who wander on, say something, and leave. No interaction.
// Currently: the satsuma with a blonde wig, holding the flag of Liberia.
import { INK } from './render.js'

function liberiaFlag(d, x, y, w, h) {
  const { ctx } = d
  const stripe = h / 11
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#bf0a30'
    ctx.fillRect(x, y + i * stripe, w, stripe + 0.5)
  }
  const c = stripe * 5
  ctx.fillStyle = '#002868'
  ctx.fillRect(x, y, c, c)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? c * 0.14 : c * 0.34
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const px = x + c / 2 + Math.cos(a) * r
    const py = y + c / 2 + Math.sin(a) * r
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, w, h)
}

export function drawSatsuma(d, x, y, talking, flail) {
  const { ctx } = d
  const tilt = d.wob(3, 0.08) + (flail ? Math.sin(d.T * 22) * 0.45 : 0)
  d.piv(x, y, tilt, () => {
    // the small arm and the flag
    ctx.strokeStyle = '#e8761a'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(24, -32)
    ctx.lineTo(36, flail ? -60 : -48)
    ctx.stroke()
    ctx.strokeStyle = '#7a4a1e'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(37, flail ? -54 : -40)
    ctx.lineTo(37, -98)
    ctx.stroke()
    liberiaFlag(d, 38, -98, 40, 26)
    d.cut(d.E(36, flail ? -60 : -48, 4, 4), '#ff8c1a', 1.5)

    // the satsuma
    d.cut(d.E(0, -30, 30, 28), '#ff8c1a')
    ctx.fillStyle = 'rgba(160,70,0,.45)'
    for (const p of [
      [-14, -20],
      [12, -14],
      [-4, -8],
      [18, -30],
      [-20, -34],
    ]) {
      ctx.beginPath()
      ctx.arc(p[0], p[1], 1.6, 0, Math.PI * 2)
      ctx.fill()
    }

    // blonde wig, swept over
    d.cut(() => {
      ctx.beginPath()
      ctx.moveTo(-31, -36)
      ctx.quadraticCurveTo(-30, -66, 2, -64)
      ctx.quadraticCurveTo(34, -62, 36, -46)
      ctx.quadraticCurveTo(26, -40, 14, -48)
      ctx.quadraticCurveTo(-2, -54, -18, -40)
      ctx.quadraticCurveTo(-26, -34, -31, -36)
      ctx.closePath()
    }, '#ffd84d')
    ctx.strokeStyle = '#d9a91c'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-20, -52)
    ctx.quadraticCurveTo(4, -62, 28, -52)
    ctx.stroke()

    // face
    ctx.fillStyle = INK
    ctx.fillRect(-11, -33, 5, 4)
    ctx.fillRect(6, -33, 5, 4)
    if (talking && Math.floor(d.T * 9) % 2) {
      d.cut(d.E(0, -17, 7, 5), '#7a1010', 2)
    } else {
      ctx.lineWidth = 2.5
      ctx.strokeStyle = INK
      ctx.beginPath()
      ctx.moveTo(-6, -17)
      ctx.quadraticCurveTo(0, -14, 6, -17)
      ctx.stroke()
    }
  })
}
