// Walkable areas are polygons (arrays of [x, y]). Concave shapes are fine:
// paths route round corners using a visibility graph over the polygon's vertices.

export function inside(p, poly) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

function nearestOnSeg(p, a, b) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)),
  )
  return [a[0] + t * dx, a[1] + t * dy]
}

// Find a point just inside the polygon near q.
function nudge(q, poly, radii = [2, 4, 7, 10]) {
  if (inside(q, poly)) return q
  for (const r of radii) {
    for (let a = 0; a < 8; a++) {
      const c = [q[0] + Math.cos((a * Math.PI) / 4) * r, q[1] + Math.sin((a * Math.PI) / 4) * r]
      if (inside(c, poly)) return c
    }
  }
  return null
}

export function clampTo(p, poly) {
  if (inside(p, poly)) return p
  let best = poly[0]
  let bd = Infinity
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const q = nearestOnSeg(p, poly[j], poly[i])
    const dd = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2
    if (dd < bd) {
      bd = dd
      best = q
    }
  }
  return nudge(best, poly) || best
}

function clear(a, b, poly) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (!inside([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], poly)) return false
  }
  return true
}

export function findPath(from, to, poly) {
  const a = clampTo(from, poly)
  const b = clampTo(to, poly)
  if (clear(a, b, poly)) return [b]
  const nodes = [a, b, ...poly.map((v) => nudge(v, poly, [6, 9])).filter(Boolean)]
  const n = nodes.length
  const dist = Array(n).fill(Infinity)
  const prev = Array(n).fill(-1)
  const done = Array(n).fill(false)
  dist[0] = 0
  for (let k = 0; k < n; k++) {
    let u = -1
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0 || dist[u] === Infinity || u === 1) break
    done[u] = true
    for (let v = 0; v < n; v++) {
      if (done[v] || !clear(nodes[u], nodes[v], poly)) continue
      const dd = dist[u] + Math.hypot(nodes[v][0] - nodes[u][0], nodes[v][1] - nodes[u][1])
      if (dd < dist[v]) {
        dist[v] = dd
        prev[v] = u
      }
    }
  }
  if (dist[1] === Infinity) return [b]
  const path = []
  for (let v = 1; v !== 0 && v !== -1; v = prev[v]) path.unshift(nodes[v])
  return path
}
