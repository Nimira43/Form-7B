// The Junior Reality Inspector: bowler hat, grey suit, clipboard, red tie.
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

export const headOf = (p, s) => [p.x, p.y - 190 * s]

export function drawPlayer(d, p, s) {
  const { ctx } = d
  const moving = p.path.length > 0
  const sw = moving ? Math.sin(d.T * 14) * 0.45 : 0
  const bob = moving ? -Math.abs(Math.sin(d.T * 14)) * 4 : Math.round(Math.sin(d.T * 1.5)) * 1.5
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.scale(s * p.face, s)

  ctx.fillStyle = 'rgba(20,10,30,.25)'
  ctx.beginPath()
  ctx.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  for (const k of [-1, 1]) {
    d.piv(k * 7, -64 + bob, sw * k, () => {
      d.cut(d.R(-7, 0, 14, 62), '#3a3d48')
      d.cut(d.E(5, 62, 13, 6), INK, 2)
    })
  }

  ctx.translate(0, bob)
  d.piv(-18, -122, 0.15 - sw * 0.6, () => d.cut(d.R(-6, 0, 12, 52), '#4a4e5d'))
  d.cut(d.P(-24, -62, 24, -62, 20, -128, -20, -128), '#565b6b')
  d.cut(d.P(-7, -127, 7, -127, 0, -113), '#ffffff', 2)
  d.cut(d.P(-4, -118, 4, -118, 6, -86, 0, -77, -6, -86), '#d6202a', 2)

  d.cut(d.E(0, -146, 17, 20), '#f2c9a0')
  d.cut(d.E(15, -143, 5, 6), '#eab38a', 2)
  ctx.fillStyle = INK
  ctx.fillRect(5, -152, 4, 4)
  ctx.fillRect(2, -135, 9, 2)

  d.cut(
    () => {
      ctx.beginPath()
      ctx.ellipse(0, -163, 16, 16, 0, Math.PI, 0)
      ctx.closePath()
    },
    INK,
    2,
  )
  d.cut(d.E(0, -162, 25, 5), INK, 2)

  d.piv(16, -122, -0.5 + sw * 0.3, () => {
    d.cut(d.R(-6, 0, 12, 46), '#4a4e5d')
    d.cut(d.R(-4, 34, 30, 38), '#a86a32', 2)
    d.cut(d.R(0, 40, 22, 28), '#ffffff', 2)
  })
  ctx.restore()
}
