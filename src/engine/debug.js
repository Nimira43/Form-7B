// Authoring overlay (toggle with the backtick key): walk area, hotspots,
// walk-to points, current path, pointer position and story flags.
import { H } from './render.js'

export function drawDebug(d, { scene, objects, rectOf, player, st }) {
  const { ctx } = d
  ctx.save()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#00e5ff'
  ctx.fillStyle = 'rgba(0,229,255,.12)'
  ctx.beginPath()
  scene.walk.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.font = '11px monospace'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  for (const o of objects) {
    const r = rectOf(o)
    ctx.strokeStyle = o.exit ? '#7CFF6B' : '#ffe14d'
    ctx.strokeRect(r[0], r[1], r[2], r[3])
    ctx.fillStyle = 'rgba(0,0,0,.65)'
    ctx.fillRect(r[0], r[1], ctx.measureText(o.id).width + 6, 14)
    ctx.fillStyle = ctx.strokeStyle
    ctx.fillText(o.id, r[0] + 3, r[1] + 1)
    if (o.at) {
      ctx.beginPath()
      ctx.moveTo(o.at[0] - 5, o.at[1] - 5)
      ctx.lineTo(o.at[0] + 5, o.at[1] + 5)
      ctx.moveTo(o.at[0] + 5, o.at[1] - 5)
      ctx.lineTo(o.at[0] - 5, o.at[1] + 5)
      ctx.stroke()
    }
  }

  if (player.path.length) {
    ctx.strokeStyle = '#ff2fa8'
    ctx.beginPath()
    ctx.moveTo(player.x, player.y)
    for (const p of player.path) ctx.lineTo(p[0], p[1])
    ctx.stroke()
  }

  const lines = [
    `scene ${scene.id}  mouse ${Math.round(d.mouse.x)},${Math.round(d.mouse.y)}  player ${Math.round(player.x)},${Math.round(player.y)}`,
    `flags ${JSON.stringify(st.f)}`,
    `inv ${st.inv.join(', ')}  stamps ${st.stamps.join(', ')}  tea ${st.tea}`,
  ]
  ctx.fillStyle = 'rgba(0,0,0,.72)'
  ctx.fillRect(6, H - 8 - lines.length * 15, 948, lines.length * 15 + 4)
  ctx.fillStyle = '#fff'
  lines.forEach((l, i) => ctx.fillText(l.slice(0, 150), 10, H - 6 - (lines.length - i) * 15))
  ctx.restore()
}
