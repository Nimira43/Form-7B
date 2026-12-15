// Core game: state, interaction rules, scene switching and the frame loop.
// Scenes, items, incidents and cameos are plain data (see src/data);
// handlers receive `g`, the game API.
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
import { sfx, unlockAudio, playMusic, audioPrefs, audioReady, setPref } from './audio.js'
import { createIntro } from './intro.js'
import { borrowButton, climbSidebar } from './fourthwall.js'
import { playCurtain } from './curtain.js'
import { debate } from './argument.js'
import { saveGame, loadGame, clearGame } from './save.js'
import { drawDebug } from './debug.js'
import {
  renderTools,
  renderPocket,
  renderPatience,
  renderRetorts,
  verbLabel,
  renderAction,
} from './ui.js'
import { webInfo, drawWeb, drawSynyta, drawHook } from './synyta.js'
import { drawSatsuma } from './cameo.js'
import { createPeas, drawPeas } from './peas.js'

const pick = (a) => a[Math.floor(Math.random() * a.length)]
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const SAVE_VERSION = 1
// ?test in the URL: no random reality mutations, and a faster walk, so automated tests are quick and repeatable.
const TEST = new URLSearchParams(location.search).has('test')
const HINTS_PER_INCIDENT = 3

export function startGame(cfg) {
  const {
    scenes,
    items,
    incidents,
    cameos = [],
    synyta: SY,
    retorts: RETORTS = {},
    newState,
    intro,
    welcomeBack,
  } = cfg
  const $ = (id) => document.getElementById(id)
  const cv = $('cv')
  const d = createRenderer(cv)
  const player = createPlayer()

  const normalize = (s) => {
    s.hints = s.hints || {}
    s.seen = s.seen || {}
    s.retorts = s.retorts || []
    s.incident = s.incident || Object.keys(incidents)[0]
    if (cfg.normalize) cfg.normalize(s)
    return s
  }

  let st = normalize(newState())
  let verb = 'inspect'
  let sel = null
  let hover = null
  let ended = false
  let debug = location.hash === '#debug'
  let shakeUntil = 0
  let fadeUntil = 0
  let lastGlitch = false
  let syn = { phase: null, t0: 0 }
  let cameo = null
  let pendingCameo = null
  const peas = createPeas(6)
  const fx = []
  const anim = {}
  let climbCleanup = null
  const moon = { x: 480, y: 60 }
  const scene = () => scenes[st.scene]
  const inc = () => incidents[st.incident]

  const ab = createAbsurdity({
    banner: $('mut'),
    text: $('mutTxt'),
    button: $('complain'),
    onChange: (m, complaint) => {
      cv.style.filter = m === 'hue' ? 'hue-rotate(170deg) saturate(1.5)' : ''
      if (m) sfx('mutation')
      if (complaint) sfx('complaint')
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

  // The API every scene, item, incident and dialogue handler receives.
  const g = {
    get st() {
      return st
    },
    get player() {
      return player
    },
    anim,
    say: (...x) => dlg.say(...x),
    look: (t) => dlg.say(['Inspector', t]),
    tree: (def) => dlg.tree(def, g),
    choices: (list) => dlg.choices(list),
    has: (id) => st.inv.includes(id),
    give: (id) => {
      if (!st.inv.includes(id)) {
        st.inv.push(id)
        sfx('jingle')
      }
      ui()
    },
    drop: (id) => {
      st.inv = st.inv.filter((x) => x !== id)
      ui()
    },
    addStamp: (s) => {
      if (!st.stamps.includes(s)) {
        st.stamps.push(s)
        sfx('fanfare')
      }
      ui()
    },
    sfx: (kind, opts) => sfx(kind, opts),
    // Overhearing a good line teaches the Inspector a comeback for arguments.
    learn: (id) => {
      if (!RETORTS[id] || st.retorts.includes(id)) return
      st.retorts.push(id)
      sfx('learn')
      dlg.say(`New comeback learned: "${RETORTS[id]}"`)
      ui()
    },
    debate: (def) => debate(g, def, RETORTS),
    travel: (id) => travel(id),
    rumble: () => {
      const now = performance.now()
      sfx('rumble')
      shakeUntil = now + 650
      anim.thunderUntil = now + 650
    },
    cameo: (id, done) => {
      const def = cameos.find((c) => c.id === id)
      if (def) startCameo(def, done)
      else if (done) done()
    },
    cheat: () => inc().cheat(g),
    // The celery climbs out of the game, takes the New Game button, and carries it into the scene.
    borrowNewGame: (onAtSea) => {
      stopPlayer(player)
      anim.hidePlayer = true
      borrowButton({
        button: ngBtn,
        canvas: cv,
        player,
        scale: depthScale(scene(), player.y),
        sea: scene().buttonSea || [480, 330],
        onAtSea,
      })
    },
    // The celery climbs the sidebar, using the tool buttons as ledges, up to the title.
    climbSidebar: (onDone) => {
      stopPlayer(player)
      anim.hidePlayer = true
      anim.block = true
      const ledges = [...document.querySelectorAll('#tools button')].reverse()
      climbCleanup = climbSidebar({
        canvas: cv,
        player,
        scale: depthScale(scene(), player.y),
        ledges: [...ledges, $('newgame')],
        summit: $('gameTitle'),
        onDone,
      })
    },
    endClimb: () => {
      if (climbCleanup) climbCleanup()
      climbCleanup = null
      anim.hidePlayer = false
      anim.block = false
    },
    returnNewGame: () => {
      ngBtn.classList.remove('loaned')
      ngBtn.textContent = 'New game'
      anim.hidePlayer = false
    },
    incident: () => inc(),
    // Synyta comes down uninvited, says her piece, and goes back up. Costs no hints.
    synyta: (lines, done) => {
      syn = { phase: 'down', t0: performance.now() }
      sfx('synyta')
      dlg.say(
        ...lines.map((l) => ['Synyta', l]),
        () => {
          syn = { phase: 'up', t0: performance.now() }
        },
        ...(done ? [done] : []),
      )
    },
    end: (kind) => showEnd(kind),
    // The very end: no more game. Only a pop-up, some damp squibs, and then the dark.
    curtain: () => {
      ended = true
      dlg.reset()
      ab.stop(false)
      persist()
      playCurtain({ sfx, stopMusic: () => playMusic(null), fast: TEST })
    },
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
    syn = { phase: null, t0: 0 }
    sfx('lift')
    playMusic(sc.music)
    if (cameo && !cameo.def.blocking) cameo = null
    if (sc.onEnter) sc.onEnter(g, from)
    persist()
    ui()
  }

  // ---------- built-in objects: yourself, and Synyta's web ----------
  const selfObj = {
    id: 'self',
    name: 'Yourself (a celery)',
    the: 'yourself',
    self: true,
    r: () => {
      const s = depthScale(scene(), player.y)
      return [player.x - 20 * s, player.y - 228 * s, 40 * s, 228 * s]
    },
    on: {
      inspect: 'A stick of celery in a beanie and a bow tie. Devastatingly handsome. Mostly water.',
      take: "I'm already holding myself together. Just about.",
      tea: (g) => g.look("Not on duty. Celery and hot tea don't mix. I go limp."),
      talk: (g) => inc().fourthWall(g),
      stamp: {
        APPROVED: (g) => g.look('I approve of myself. Somebody has to.'),
        DENIED: (g) => g.look('I deny myself. Nothing happens. Classic me.'),
        TRANSFERRED: (g) =>
          g.look(
            g.st.f.c_hold
              ? "Not on me, thanks. I'm a vegetable, not a filing system."
              : "Transfer myself? Where to? I've only just got here.",
          ),
      },
      item: {
        moustache: (g) =>
          g.say(
            'You put the moustache on the celery.',
            ['Inspector', 'I look like a vegetable with a secret.'],
            'You take it off again.',
          ),
      },
    },
  }
  const webObj = {
    id: 'web',
    name: 'Corner cobweb (call Synyta)',
    synyta: true,
    r: () => webInfo(scene()).rect,
    on: {},
  }

  // ---------- interaction ----------
  const rectOf = (o) => (typeof o.r === 'function' ? o.r() : o.r)
  // Yourself has the lowest priority, so you never block what's behind you; the web the highest.
  const visible = () => [selfObj, ...scene().objects.filter((o) => !o.vis || o.vis(g)), webObj]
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
    if (v === 'talk') {
      return dlg.say(
        ['Inspector', `Hello, ${t}.`],
        `${cap(t)} has nothing to say, but looks like it's thinking about it.`,
      )
    }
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
        const STAMP_FALLBACK = {
          DENIED: `You stamp ${the(o)} DENIED. It looks hurt, but stays exactly where it is.`,
          APPROVED: `You stamp ${the(o)} APPROVED. It feels validated. Nothing else changes.`,
          TRANSFERRED: `You stamp ${the(o)} TRANSFERRED. Nothing about it is worth moving anywhere.`,
        }
        dlg.say(STAMP_FALLBACK[arg] || `You stamp ${the(o)} ${arg}. Nothing much happens.`)
      }
      return after()
    }
    if (v === 'tea' && !st.tea && !o.teaSource && !o.self) {
      g.look('My teapot is empty. A union teapot without tea is just a pot.')
      return after()
    }
    if (!use(o, v)) fallback(o, v)
    after()
  }

  function after() {
    for (const sc of Object.values(scenes)) if (sc.after) sc.after(g)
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
    if (o.synyta) return summonSynyta()
    if (o.self) return act(o, v, arg, x, y)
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
    if (dlg.open || ended || (cameo && cameo.def.blocking)) return
    const it = items[id]
    if (verb === 'inspect') return g.look(it.d(st))
    if (verb.startsWith('stamp:')) {
      const s = verb.slice(6)
      sfx('stamp')
      const h = it.stamp && it.stamp[s]
      if (h) h(g)
      else {
        dlg.say(
          `You stamp the ${name(id).toLowerCase()} ${s}. It is now officially ${s.toLowerCase()}. Nothing else changes.`,
        )
      }
      return after()
    }
    if (sel === id) {
      sel = null
      return ui()
    }
    if (!lastGlitch && Math.random() < 0.14) {
      lastGlitch = true
      sfx('glitch')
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

  // ---------- Synyta ----------
  function hintsLeft() {
    return HINTS_PER_INCIDENT - (st.hints[st.incident] || 0)
  }

  function summonSynyta() {
    if (syn.phase) return
    const I = inc()
    syn = { phase: 'down', t0: performance.now() }
    sfx('synyta')
    let lines
    if (I.done(g)) lines = [['Synyta', pick(SY.done)]]
    else if (hintsLeft() <= 0) lines = [['Synyta', pick(SY.refuse)], () => g.learn('diva')]
    else {
      st.hints[st.incident] = (st.hints[st.incident] || 0) + 1
      lines = [
        ['Synyta', pick(SY.openers)],
        ['Synyta', I.hint(g)],
        ['Synyta', pick(SY.closers)],
      ]
      if (hintsLeft() === 0) lines.push(['Synyta', SY.last])
    }
    dlg.say(...lines, () => {
      syn = { phase: 'up', t0: performance.now() }
    })
    persist()
    ui()
  }

  // Her height on the thread, stepped for the jerky cut-out feel.
  function synY(now) {
    if (!syn.phase) return null
    const t = Math.floor((now - syn.t0) / 90) * 90
    if (syn.phase === 'down') {
      if (t >= 630) syn.phase = 'stay'
      return Math.min(165, -50 + 215 * (t / 630))
    }
    if (syn.phase === 'stay') return 165
    const y = 165 - 240 * (t / 540)
    if (y < -60) {
      syn = { phase: null, t0: 0 }
      return null
    }
    return y
  }

  // ---------- cameos ----------
  function startCameo(def, done) {
    const spot = scene().cameoSpot || [560, 480]
    cameo = { def, done, t0: performance.now(), tx: spot[0], gy: spot[1] }
    if (def.who === 'satsuma') sfx('kazoo')
    st.seen[def.id] = true
    persist()
  }

  function checkCameos(now) {
    if (cameo || ended) return
    const def = cameos.find((c) => c.scene === st.scene && c.when && !st.seen[c.id] && c.when(g))
    if (!def) {
      pendingCameo = null
      return
    }
    if (!pendingCameo || pendingCameo.def !== def)
      pendingCameo = { def, at: now + (def.delay ?? 1500) }
    else if (now > pendingCameo.at) {
      pendingCameo = null
      startCameo(def)
    }
  }

  function drawCameo(now) {
    if (!cameo) return
    const ENTER = 1700
    const TALK = 3800
    const EXIT = 1900
    const { def, tx, gy } = cameo
    const t = Math.floor((now - cameo.t0) / 90) * 90
    const w = webInfo(scene())
    let x = tx
    let talking = false
    let flail = false
    let hookTip = null
    let moving = false
    if (t < ENTER) {
      x = 1010 - (1010 - tx) * (t / ENTER)
      moving = true
    } else if (t < ENTER + TALK) {
      talking = true
    } else if (t < ENTER + TALK + EXIT) {
      const e = (t - ENTER - TALK) / EXIT
      if (def.exit === 'hook') {
        const hx0 = w.side < 0 ? -40 : 1000
        if (e < 0.4) hookTip = hx0 + (tx - hx0) * (e / 0.4)
        else {
          flail = true
          x = tx + (hx0 + w.side * 80 - tx) * ((e - 0.4) / 0.6)
          hookTip = x
        }
      } else {
        x = tx + (1010 - tx) * e
        moving = true
      }
    } else {
      const done = cameo.done
      cameo = null
      if (done) done()
      return
    }
    const y = moving ? gy - Math.abs(Math.sin((now - cameo.t0) / 140)) * 10 : gy
    if (def.who === 'satsuma') drawSatsuma(d, x, y, talking, flail)
    if (talking) d.bubble(def.line, x, y - 120, x - 6, y - 72)
    if (hookTip !== null) {
      if (!cameo.hooked) {
        cameo.hooked = true
        sfx('hook')
      }
      drawSynyta(d, w.x, 120, true)
      drawHook(d, w.side, hookTip, y - 62)
      if (def.hookLine) d.bubble(def.hookLine, w.x - w.side * 90, 110, w.x - w.side * 30, 104)
    }
  }

  // ---------- UI ----------
  const toolsEl = $('tools')
  const pocketEl = $('pocket')
  const patienceEl = $('patience')
  const actEl = $('act')

  function ui() {
    renderTools(toolsEl, { st, verb, sel }, (v) => {
      verb = v
      sel = null
      ui()
    })
    renderPocket(pocketEl, { st, sel, name }, invClick)
    renderPatience(patienceEl, Math.max(0, hintsLeft()), HINTS_PER_INCIDENT)
    renderRetorts($('retorts'), st.retorts, RETORTS)
    $('sndBtn').textContent = `Sound: ${audioPrefs().sound ? 'on' : 'off'}`
    $('musBtn').textContent = `Music: ${audioPrefs().music ? 'on' : 'off'}`
    $('incident').textContent = inc().title
    $('loc').textContent = scene().name
    actionLine()
  }

  function actionLine() {
    const going = hover && hover.exit && verb !== 'inspect' && !sel
    const label = hover && hover.synyta ? 'Summon' : going ? 'Go to' : verbLabel(verb, sel, name)
    renderAction(actEl, label, hover ? hover.name : '…')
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
    if (introFilm.active) return introFilm.click()
    if (ended) return
    if (dlg.cur) return dlg.next()
    if (dlg.open || (cameo && cameo.def.blocking) || anim.block) return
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
  function showEnd(kind = 'normal') {
    const I = inc()
    const e = I.endings[kind] || I.endings.normal
    $('endStamp').textContent = e.stamp
    $('endTitle').textContent = e.title
    $('endText').textContent = e.text
    $('endNext').textContent = I.next
    ended = true
    endEl.hidden = false
    sfx('fanfare')
    ab.stop(false)
  }
  $('keep').onclick = () => {
    ended = false
    endEl.hidden = true
  }

  function newGame() {
    if (climbCleanup) g.endClimb()
    if (ngBtn.classList.contains('loaned')) g.returnNewGame()
    clearGame()
    st = normalize(newState())
    verb = 'inspect'
    sel = null
    ended = false
    endEl.hidden = true
    syn = { phase: null, t0: 0 }
    cameo = null
    pendingCameo = null
    dlg.reset()
    ab.reset()
    placePlayer(scene(), 'start')
    ui()
    introMode = 'new'
    introFilm.play()
  }
  $('again').onclick = newGame

  // An incident can make the title itself the summit (Mount Bureaucracy's fourth-wall cheat).
  $('gameTitle').addEventListener('click', () => {
    if (!ended && !dlg.busy && !anim.block && inc().titleCheat) inc().titleCheat(g)
  })

  const ngBtn = $('newgame')
  let ngArmed = 0
  ngBtn.onclick = () => {
    if (ngBtn.classList.contains('loaned')) return
    // An incident can hijack the New Game button (the Ocean's fourth-wall cheat).
    if (!ended && !dlg.busy && inc().newGameCheat && inc().newGameCheat(g)) return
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
    if (who === 'Synyta') {
      const w = webInfo(scene())
      return [w.x - w.side * 200, 150, SY.color]
    }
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
    if (introFilm.active) {
      d.begin(now)
      introFilm.draw(now)
      requestAnimationFrame(frame)
      return
    }
    const sc = scene()
    const s = depthScale(sc, player.y)
    updatePlayer(player, TEST ? dt * 3 : dt, s)
    if (sc.tick && !dlg.busy && !ended && !(cameo && cameo.def.blocking)) sc.tick(g, now)
    d.begin(now)
    const { ctx } = d

    ctx.save()
    if (now < shakeUntil) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8)
    if (ab.mut === 'flip') {
      ctx.translate(0, H)
      ctx.scale(1, -1)
    }
    sc.draw(d, now, g, dt)
    drawWeb(d, sc)
    const sprites = sc.sprites ? sc.sprites(d, now, g) : []
    if (!anim.hidePlayer) {
      sprites.push({ y: player.y, draw: () => drawPlayer(d, player, depthScale(sc, player.y)) })
    }
    sprites.sort((a, b) => a.y - b.y).forEach((sp) => sp.draw())
    if (sc.front) sc.front(d, now, g)
    drawCameo(now)
    if (sc.peas) {
      drawPeas(d, peas, dt, now, {
        showText: !audioReady() || !audioPrefs().sound,
        onSqueal: (p) => sfx(p.chick ? 'ole' : 'weee', { pan: p.x / 480 - 1 }),
      })
    }
    const sy = synY(now)
    if (sy !== null) drawSynyta(d, webInfo(sc).x, sy, dlg.cur && dlg.cur.who === 'Synyta')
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
    checkCameos(now)
    ab.update(now, ended || TEST)
    requestAnimationFrame(frame)
  }

  // ---------- opening film, sound toggles, boot ----------
  let introMode = 'new'
  const introFilm = createIntro(d, {
    sfx,
    onStart: () => {
      unlockAudio()
      playMusic('office')
    },
    onDone: () => {
      if (introMode === 'new') {
        placePlayer(scene(), 'start')
        ui()
        intro(g)
      }
      playMusic(scene().music)
    },
  })
  $('howtoBtn').onclick = () => {
    const dlgEl = $('howto')
    if (dlgEl.showModal) dlgEl.showModal()
    else dlgEl.setAttribute('open', '')
  }
  document.addEventListener('pointerdown', () => {
    unlockAudio()
    if (!introFilm.active) playMusic(scene().music)
  })
  $('sndBtn').onclick = () => {
    setPref('sound', !audioPrefs().sound)
    ui()
  }
  $('musBtn').onclick = () => {
    setPref('music', !audioPrefs().music)
    ui()
  }

  const saved = loadGame()
  if (saved && saved.v === SAVE_VERSION && saved.st && scenes[saved.st.scene]) {
    st = normalize(saved.st)
    player.x = saved.px
    player.y = saved.py
    ui()
    dlg.say(welcomeBack)
  } else {
    placePlayer(scene(), 'start')
    ui()
    introFilm.showCover()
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
    // for the automated tests
    walking: () => player.path.length > 0,
    blocked: () => !!(anim.block || (cameo && cameo.def.blocking) || introFilm.active),
    ended: () => ended,
  }
}
