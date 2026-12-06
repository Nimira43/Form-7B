// Core game: state, interaction rules, scene switching and the frame loop.
// Scenes and items are plain data (see src/data); handlers receive `g`, the game API.
import { createRenderer, W, H } from './render.js'
import { createDialogue } from './dialogue.js'
import {
  createPlayer,
  depthScale,
  walkTo,
  stopPlayer,
  updatePlayer,
  drawPlayer,
  headOf,
} from './player.js'
import { createAbsurdity } from './absurdity.js'
import { sfx } from './audio.js'
import { saveGame, loadGame, clearGame } from './save.js'
import { drawDebug } from './debug.js'
import { renderTools, renderPocket, verbLabel, renderAction } from './ui.js'

const pick = (a) => a[Math.floor(Math.random() * a.length)]
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const SAVE_VERSION = 1

export function startGame(cfg) {
  const { scenes, items, newState, intro, welcomeBack, rules } = cfg
  const $ = (id) => document.getElementById(id)
  const cv = $('cv')
  const d = createRenderer(cv)
  const player = createPlayer()

  let st = newState()
  let verb = 'inspect'
  let sel = null
  let hover = null
  let ended = false
  let debug = location.hash === '#debug'
  let shakeUntil = 0
  let fadeUntil = 0
  let lastGlitch = false
  const fx = []
  const anim = {}
  const moon = { x: 480, y: 60 }
  const scene = () => scenes[st.scene]

  const ab = createAbsurdity({
    banner: $('mut'),
    text: $('mutTxt'),
    button: $('complain'),
    onChange: (m, complaint) => {
      cv.style.filter = m === 'hue' ? 'hue-rotate(170deg) saturate(1.5)' : ''
      if (m === 'moon') {
        moon.x = d.raw.x > 0 ? d.raw.x : 480
        moon.y = 60
      }
      if (complaint)
        dlg.say('You file Form 99: Grievance Regarding Reality. Reality grudgingly reverts.')
    },
  })

  const dlg = createDialogue(
    { who: $('who'), line: $('line'), more: $('more'), choices: $('choices'), msg: $('msg') },
    {
      transform: (t, who) =>
        ab.mut === 'backwards' && who !== 'Clipboard' && who !== 'Inspector'
          ? [...t].reverse().join('')
          : t,
    },
  )

  const name = (id) => items[id].n(st)

  // The API every scene, item and dialogue handler receives.
  const g = {
    get st() {
      return st
    },
    anim,
    say: (...x) => dlg.say(...x),
    look: (t) => dlg.say(['Inspector', t]),
    tree: (def) => dlg.tree(def, g),
    choices: (list) => dlg.choices(list),
    has: (id) => st.inv.includes(id),
    give: (id) => {
      if (!st.inv.includes(id)) st.inv.push(id)
      ui()
    },
    drop: (id) => {
      st.inv = st.inv.filter((x) => x !== id)
      ui()
    },
    addStamp: (s) => {
      if (!st.stamps.includes(s)) st.stamps.push(s)
      ui()
    },
    travel: (id) => travel(id),
    rumble: () => {
      const now = performance.now()
      sfx('rumble')
      shakeUntil = now + 650
      anim.thunderUntil = now + 650
    },
    end: () => showEnd(),
    name,
  }

  // ---------- scenes ----------
  function placePlayer(sc, from) {
    const p = sc.entries[from] || sc.entries.start
    player.x = p[0]
    player.y = p[1]
    stopPlayer(player)
  }

  function travel(id) {
    const from = st.scene
    st.scene = id
    const sc = scene()
    placePlayer(sc, from)
    fadeUntil = performance.now() + 450
    hover = null
    $('loc').textContent = sc.name
    if (sc.onEnter) sc.onEnter(g, from)
    persist()
    ui()
  }

  // ---------- interaction ----------
  const rectOf = (o) => (typeof o.r === 'function' ? o.r() : o.r)
  const visible = () => scene().objects.filter((o) => !o.vis || o.vis(g))
  const the = (o) => o.the || 'the ' + o.name.toLowerCase()

  function hitAt(x, y) {
    const list = visible()
    for (let i = list.length - 1; i >= 0; i--) {
      const r = rectOf(list[i])
      if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return list[i]
    }
    return null
  }

  function use(o, v, arg) {
    let h = o.on && o.on[v]
    if ((v === 'stamp' || v === 'item') && h) h = h[arg]
    if (!h) return false
    if (typeof h === 'function') h(g)
    else if (v === 'inspect') g.look(h)
    else dlg.say(h)
    return true
  }

  function fallback(o, v) {
    const t = the(o)
    if (v === 'inspect') return g.look(`${cap(t)}. Nothing to report. Suspiciously nothing.`)
    if (v === 'take') {
      return g.look(
        pick([
          "I can't take that. It has rights.",
          "It won't fit in my pocket dimension. Nothing does. Except when it does.",
          'Taking that requires Form 31. I do not have Form 31.',
        ]),
      )
    }
    if (v === 'talk')
      return dlg.say(
        ['Inspector', `Hello, ${t}.`],
        `${cap(t)} has nothing to say, but looks like it's thinking about it.`,
      )
    return dlg.say(
      ['Inspector', `Cup of tea, ${t}?`],
      `${cap(t)} politely declines. More of a coffee type.`,
    )
  }

  function stampFx(x, y, s) {
    sfx('stamp')
    fx.push({ x, y, s, t0: performance.now() })
    shakeUntil = performance.now() + 140
  }

  function act(o, v, arg, px, py) {
    if (v === 'item') {
      if (!use(o, 'item', arg)) {
        g.look(
          pick([
            `That doesn't work on ${the(o)}.`,
            `The ${name(arg).toLowerCase()} and ${the(o)} have nothing in common.`,
          ]),
        )
      }
      return after()
    }
    if (o.exit && v !== 'inspect') {
      if (o.go) o.go(g)
      else travel(o.exit)
      return after()
    }
    if (v.startsWith('stamp:')) {
      stampFx(px, py, arg)
      if (!use(o, 'stamp', arg)) {
        dlg.say(
          arg === 'DENIED'
            ? `You stamp ${the(o)} DENIED. It looks hurt, but stays exactly where it is.`
            : `You stamp ${the(o)} ${arg}. It feels validated. Nothing else changes.`,
        )
      }
      return after()
    }
    if (v === 'tea' && !st.tea && !o.teaSource) {
      g.look('My teapot is empty. A union teapot without tea is just a pot.')
      return after()
    }
    if (!use(o, v)) fallback(o, v)
    after()
  }

  function after() {
    for (const sc of Object.values(scenes)) if (sc.after) sc.after(g)
    if (rules) rules(g)
    persist()
    ui()
  }

  function faceTo(o) {
    const r = rectOf(o)
    const cx = r[0] + r[2] / 2
    if (Math.abs(cx - player.x) > 8) player.face = cx < player.x ? -1 : 1
  }

  function interact(o, x, y) {
    const v = sel ? 'item' : verb
    const arg = sel ? sel : v.startsWith('stamp:') ? v.slice(6) : null
    if (sel) {
      sel = null
      ui()
    }
    if (v === 'inspect') {
      faceTo(o)
      return act(o, v, arg, x, y)
    }
    const r = rectOf(o)
    const at = o.at || [r[0] + r[2] / 2, r[1] + r[3] + 12]
    walkTo(player, at, scene().walk, () => {
      faceTo(o)
      act(o, v, arg, x, y)
    })
  }

  function invClick(id) {
    if (dlg.cur) return dlg.next()
    if (dlg.open || ended) return
    const it = items[id]
    if (verb === 'inspect') return g.look(it.d(st))
    if (verb.startsWith('stamp:')) {
      const s = verb.slice(6)
      sfx('stamp')
      const h = it.stamp && it.stamp[s]
      if (h) h(g)
      else
        dlg.say(
          `You stamp the ${name(id).toLowerCase()} ${s}. It is now officially ${s.toLowerCase()}. Nothing else changes.`,
        )
      return after()
    }
    if (sel === id) {
      sel = null
      return ui()
    }
    if (!lastGlitch && Math.random() < 0.14) {
      lastGlitch = true
      return dlg.say(
        `You reach into the pocket dimension for the ${name(id).toLowerCase()} and pull out ${pick([
          'a portable Wednesday',
          'half a memory',
          'a slightly used paradox',
          "somebody else's Tuesday",
          'a small, polite void',
        ])}. You put it back and try again.`,
      )
    }
    lastGlitch = false
    sel = id
    ui()
  }

  // ---------- UI ----------
  const toolsEl = $('tools')
  const pocketEl = $('pocket')
  const actEl = $('act')

  function ui() {
    renderTools(toolsEl, { st, verb, sel }, (v) => {
      verb = v
      sel = null
      ui()
    })
    renderPocket(pocketEl, { st, sel, name }, invClick)
    actionLine()
  }

  function actionLine() {
    const going = hover && hover.exit && verb !== 'inspect' && !sel
    renderAction(actEl, going ? 'Go to' : verbLabel(verb, sel, name), hover ? hover.name : '…')
  }

  // ---------- input ----------
  function pos(e) {
    const r = cv.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    const y = ((e.clientY - r.top) / r.height) * H
    d.raw = { x, y }
    d.mouse = { x, y: ab.mut === 'flip' ? H - y : y }
    return d.mouse
  }

  cv.addEventListener('pointermove', (e) => {
    const m = pos(e)
    const h = hitAt(m.x, m.y)
    if (h !== hover) {
      hover = h
      actionLine()
    }
    cv.style.cursor = h ? 'pointer' : 'crosshair'
  })
  cv.addEventListener('pointerleave', () => {
    hover = null
    actionLine()
  })
  cv.addEventListener('click', (e) => {
    if (ended) return
    if (dlg.cur) return dlg.next()
    if (dlg.open) return
    const m = pos(e)
    const o = hitAt(m.x, m.y)
    hover = o
    if (o) return interact(o, m.x, m.y)
    if (sel) {
      sel = null
      ui()
    }
    walkTo(player, [m.x, m.y], scene().walk)
  })
  window.addEventListener('keydown', (e) => {
    if (e.key === '`') {
      debug = !debug
      return
    }
    if ((e.key === ' ' || e.key === 'Enter') && dlg.cur && e.target === document.body) {
      e.preventDefault()
      dlg.next()
    }
  })

  // ---------- save / end / new game ----------
  function persist() {
    saveGame({ v: SAVE_VERSION, st, px: player.x, py: player.y })
  }

  const endEl = $('end')
  function showEnd() {
    ended = true
    endEl.hidden = false
    ab.stop(false)
  }
  $('keep').onclick = () => {
    ended = false
    endEl.hidden = true
  }

  function newGame() {
    clearGame()
    st = newState()
    verb = 'inspect'
    sel = null
    ended = false
    endEl.hidden = true
    dlg.reset()
    ab.reset()
    placePlayer(scene(), 'start')
    $('loc').textContent = scene().name
    ui()
    intro(g)
  }
  $('again').onclick = newGame

  const ngBtn = $('newgame')
  let ngArmed = 0
  ngBtn.onclick = () => {
    if (performance.now() < ngArmed) {
      ngArmed = 0
      ngBtn.textContent = 'New game'
      return newGame()
    }
    ngArmed = performance.now() + 3000
    ngBtn.textContent = 'Sure? Click again'
    setTimeout(() => {
      if (performance.now() >= ngArmed) ngBtn.textContent = 'New game'
    }, 3100)
  }

  // ---------- drawing ----------
  function drawFx(now) {
    const { ctx } = d
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i]
      const age = now - e.t0
      if (age > 1600) {
        fx.splice(i, 1)
        continue
      }
      const sc = age < 120 ? 1.8 - 0.8 * (age / 120) : 1
      ctx.save()
      ctx.globalAlpha = age > 1100 ? 1 - (age - 1100) / 500 : 1
      ctx.translate(e.x, e.y)
      ctx.rotate(-0.16)
      ctx.scale(sc, sc)
      ctx.font = "28px 'Abril Fatface', serif"
      const w = ctx.measureText(e.s).width + 24
      ctx.strokeStyle = '#d6202a'
      ctx.lineWidth = 4
      ctx.strokeRect(-w / 2, -22, w, 44)
      d.txt(e.s, 0, 1, 28, '#d6202a', 'Abril Fatface')
      ctx.restore()
    }
  }

  function speakerAnchor(who, s) {
    if (who === 'Inspector') return [...headOf(player, s), '#ffffff']
    for (const o of visible()) {
      const v = o.voice
      if (!o.speak) continue
      if (v === who || (Array.isArray(v) && v.includes(who)) || o.name === who) {
        return [o.speak[0], o.speak[1], o.color || '#ffffff']
      }
    }
    return null
  }

  let last = performance.now()
  function frame(now) {
    const dt = Math.min(50, now - last)
    last = now
    const sc = scene()
    const s = depthScale(sc, player.y)
    updatePlayer(player, dt, s)
    d.begin(now)
    const { ctx } = d

    ctx.save()
    if (now < shakeUntil) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8)
    if (ab.mut === 'flip') {
      ctx.translate(0, H)
      ctx.scale(1, -1)
    }
    sc.draw(d, now, g, dt)
    const sprites = sc.sprites ? sc.sprites(d, now, g) : []
    sprites.push({ y: player.y, draw: () => drawPlayer(d, player, depthScale(sc, player.y)) })
    sprites.sort((a, b) => a.y - b.y).forEach((sp) => sp.draw())
    if (sc.front) sc.front(d, now, g)
    if (ab.mut === 'eyes') for (const p of sc.eyes || []) d.eye(p[0], p[1], 9)
    drawFx(now)
    if (hover && !dlg.busy && !ended) {
      const r = rectOf(hover)
      ctx.setLineDash([8, 6])
      ctx.strokeStyle = '#ff2fa8'
      ctx.lineWidth = 3
      ctx.strokeRect(r[0], r[1], r[2], r[3])
      ctx.setLineDash([])
    }
    if (debug) drawDebug(d, { scene: sc, objects: visible(), rectOf, player, st })
    ctx.restore()

    if (dlg.cur) {
      const a = speakerAnchor(dlg.cur.who, s)
      if (a) d.speech(dlg.cur.text, a[0], ab.mut === 'flip' ? H - a[1] + 60 : a[1], a[2])
    }

    if (ab.mut === 'moon') {
      moon.x += (d.raw.x - 30 - moon.x) * 0.04
      moon.y += (d.raw.y - 70 - moon.y) * 0.04
      d.piv(moon.x, moon.y, d.wob(1, 0.1), () => {
        d.cut(d.E(0, 0, 30, 30), '#fff6b0')
        ctx.fillStyle = '#1b1410'
        ctx.fillRect(-12, -6, 5, 5)
        ctx.fillRect(6, -6, 5, 5)
        ctx.lineWidth = 2
        ctx.strokeStyle = '#1b1410'
        ctx.beginPath()
        ctx.arc(0, 10, 8, 0.2, Math.PI - 0.2)
        ctx.stroke()
      })
    }
    if (now < fadeUntil) {
      ctx.fillStyle = `rgba(20,10,30,${(fadeUntil - now) / 450})`
      ctx.fillRect(0, 0, W, H)
    }
    ab.update(now, ended)
    requestAnimationFrame(frame)
  }

  // ---------- boot ----------
  const saved = loadGame()
  if (saved && saved.v === SAVE_VERSION && saved.st && scenes[saved.st.scene]) {
    st = saved.st
    player.x = saved.px
    player.y = saved.py
    $('loc').textContent = scene().name
    ui()
    dlg.say(welcomeBack)
  } else {
    placePlayer(scene(), 'start')
    $('loc').textContent = scene().name
    ui()
    intro(g)
  }
  requestAnimationFrame(frame)

  // Handy in the browser console while authoring.
  window.form7b = {
    g,
    player,
    scenes,
    get st() {
      return st
    },
  }
}
