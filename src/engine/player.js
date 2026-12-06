import { findPath } from './walk.js'
import { INK } from './render.js'

export const createPlayer = () => ({ x: 440, y: 490, path: [], face: 1, onArrive: null })

// Characters shrink as they walk away from the camera.
// scene.depth = [farY, nearY, farScale, nearScale]
export function depthScale(scene, y) {
  const [fy, ny, fs, ns] = scene.depth
  const t = Math.max(0, Math.min(1, (y - fy) / (ny - fy)))
  return fs + (ns - fs) * t
}

export function walkTo(p, target, poly, onArrive) {
  p.path = findPath([p.x, p.y], target, poly)
  p.onArrive = onArrive || null
}

export function stopPlayer(p) {
  p.path = []
  p.onArrive = null
}

export function updatePlayer(p, dt, scale) {
  if (!p.path.length) return
  const [tx, ty] = p.path[0]
  const dx = tx - p.x
  const dy = ty - p.y
  const dist = Math.hypot(dx, dy)
  const step = 0.17 * dt * scale
  if (Math.abs(dx) > 0.5) p.face = dx < 0 ? -1 : 1
  if (dist <= step) {
    p.x = tx
    p.y = ty
    p.path.shift()
    if (!p.path.length && p.onArrive) {
      const f = p.onArrive
      p.onArrive = null
      f()
    }
  } else {
    p.x += (dx / dist) * step
    p.y += (dy / dist) * step
  }
}

export const headOf = (p, s) => [p.x, p.y - 232 * s]

// The Junior Reality Inspector is a stick of celery (a nod to the Fifth Doctor's lapel),
// with shoots for arms and legs, a bow tie, two eyes and a beanie, leaves poking out the top.
export function drawPlayer(d, p, s) {
  const { ctx } = d
  const moving = p.path.length > 0
  const sw = moving ? Math.sin(d.T * 14) * 0.5 : 0
  const bob = moving ? -Math.abs(Math.sin(d.T * 14)) * 5 : Math.round(Math.sin(d.T * 1.5)) * 1.5
  const SHOOT = '#7fc35a'
  const LEAF = '#4f9a34'
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.scale(s * p.face, s)

  ctx.fillStyle = 'rgba(20,10,30,.25)'
  ctx.beginPath()
  ctx.ellipse(0, 0, 26, 6, 0, 0, Math.PI * 2)
  ctx.fill()

  // legs
  for (const k of [-1, 1]) {
    d.piv(k * 7, -42 + bob, sw * k, () => {
      d.cut(d.R(-3, 0, 6, 42), SHOOT, 2)
      d.cut(d.E(6, 42, 10, 4), LEAF, 2)
    })
  }

  ctx.translate(0, bob)

  // back arm
  d.piv(-12, -112, 0.5 - sw * 0.6, () => {
    d.cut(d.R(-2.5, 0, 5, 40), SHOOT, 2)
    d.cut(d.E(0, 43, 6, 8), LEAF, 2)
  })

  // leaves sprouting through the top of the beanie
  for (const [a, len] of [
    [-0.55, 24],
    [0, 32],
    [0.55, 24],
  ]) {
    d.piv(0, -176, a + d.wob(2, 0.1, a * 3), () => {
      d.cut(d.R(-2, -len, 4, len), SHOOT, 2)
      d.cut(d.E(0, -len - 6, 7, 10), LEAF, 2)
    })
  }

  // the stalk
  d.cut(() => {
    ctx.beginPath()
    ctx.moveTo(-15, -40)
    ctx.quadraticCurveTo(-18, -100, -12, -162)
    ctx.lineTo(12, -162)
    ctx.quadraticCurveTo(18, -100, 15, -40)
    ctx.quadraticCurveTo(0, -35, -15, -40)
    ctx.closePath()
  }, '#b9e28c')
  ctx.strokeStyle = '#8cc766'
  ctx.lineWidth = 2
  for (const x of [-8, 0, 8]) {
    ctx.beginPath()
    ctx.moveTo(x, -44)
    ctx.quadraticCurveTo(x * 1.15, -100, x * 0.8, -158)
    ctx.stroke()
  }

  // beanie
  d.cut(
    () => {
      ctx.beginPath()
      ctx.ellipse(0, -160, 15, 20, 0, Math.PI, 0)
      ctx.closePath()
    },
    '#3b6fd8',
    2,
  )
  d.cut(d.R(-16, -165, 32, 9), '#2a54ad', 2)

  // face
  d.eye(-5, -138, 5.5)
  d.eye(7, -138, 5.5)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-2, -123)
  ctx.quadraticCurveTo(2, -120, 6, -123)
  ctx.stroke()

  // bow tie
  d.cut(d.P(0, -106, -14, -114, -14, -98), '#d6202a', 2)
  d.cut(d.P(0, -106, 14, -114, 14, -98), '#d6202a', 2)
  d.cut(d.E(0, -106, 3.5, 4), '#a3121c', 2)

  // front arm with clipboard
  d.piv(12, -112, -0.6 + sw * 0.35, () => {
    d.cut(d.R(-2.5, 0, 5, 36), SHOOT, 2)
    d.cut(d.R(-6, 30, 26, 32), '#a86a32', 2)
    d.cut(d.R(-2, 35, 18, 23), '#ffffff', 2)
  })
  ctx.restore()
}
