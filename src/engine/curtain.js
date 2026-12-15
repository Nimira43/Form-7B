// The very, very end: taking Form 78 from the in-tray. A pop-up congratulates you, a couple
// of damp squibs go off behind it, it gets steadily ruder, and then the screen goes black.
// The lines and the pauses between them are Nick's.

const LINES = [
  [0, "Look - you've already completed the game. Congratulations. "],
  [4500, "That's it. That's the last of the budget. Goodbye!"],
  [14500, "Go away! It's over! Go play GTA 6 or something"],
  [24500, 'Bloody humans'],
]
const BLACK = 29000

export function playCurtain({ sfx, stopMusic, fast = false }) {
  const k = fast ? 0.1 : 1
  const root = document.createElement('div')
  root.className = 'curtain'
  root.id = 'curtain'
  const sky = document.createElement('canvas')
  sky.className = 'squibs'
  const card = document.createElement('div')
  card.className = 'card curtain-card'
  card.setAttribute('role', 'alertdialog')
  card.setAttribute('aria-live', 'assertive')
  const p = document.createElement('p')
  p.id = 'curtainLine'
  card.appendChild(p)
  root.append(sky, card)
  document.body.appendChild(root)
  stopMusic()

  // ---------- damp squibs ----------
  const ctx = sky.getContext('2d')
  const fit = () => {
    sky.width = innerWidth
    sky.height = innerHeight
  }
  fit()
  addEventListener('resize', fit)
  const squibs = []
  const launch = (x) => {
    squibs.push({
      x: x * sky.width,
      y: sky.height + 10,
      vy: -9 - Math.random() * 1.5,
      t0: performance.now(),
      sparks: null,
    })
    sfx('squib')
  }
  let raf = 0
  const draw = (now) => {
    ctx.clearRect(0, 0, sky.width, sky.height)
    for (const s of squibs) {
      if (!s.sparks) {
        // a feeble climb, wobbling, losing heart
        s.y += s.vy
        s.vy += 0.16
        s.x += Math.sin(now / 60) * 1.2
        ctx.fillStyle = '#ffcf6b'
        ctx.beginPath()
        ctx.arc(s.x, s.y, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(200,200,200,.35)'
        for (let i = 1; i < 6; i++) {
          ctx.beginPath()
          ctx.arc(s.x + Math.sin(i + now / 200) * 3, s.y + i * 9, 3 + i, 0, Math.PI * 2)
          ctx.fill()
        }
        if (s.vy > -0.5) {
          // pfft: three sad sparks
          s.sparks = [-1, 0, 1].map((d) => ({ x: s.x, y: s.y, vx: d * 0.8, vy: -0.6, life: 1 }))
        }
      } else {
        for (const sp of s.sparks) {
          sp.x += sp.vx
          sp.y += sp.vy
          sp.vy += 0.08
          sp.life -= 0.012
          if (sp.life <= 0) continue
          ctx.fillStyle = `rgba(255,170,90,${sp.life})`
          ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4)
        }
      }
    }
    raf = requestAnimationFrame(draw)
  }
  raf = requestAnimationFrame(draw)
  setTimeout(() => launch(0.3), 600 * k)
  setTimeout(() => launch(0.68), 1900 * k)

  // ---------- the lines, then black ----------
  const timers = LINES.map(([at, text]) =>
    setTimeout(() => {
      p.textContent = text
      card.classList.remove('nudge')
      void card.offsetWidth
      card.classList.add('nudge')
    }, at * k),
  )
  timers.push(
    setTimeout(() => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
      root.classList.add('black')
    }, BLACK * k),
  )
}
