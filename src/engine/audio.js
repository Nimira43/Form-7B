// All audio is synthesised with Web Audio: sound effects and an original oom-pah soundtrack.
// No audio files. Browsers only allow sound after a click, so unlockAudio() runs on the first one.

const PREF_KEY = 'form7b-audio'
const prefs = { sound: true, music: true }
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(PREF_KEY) || '{}'))
} catch {
  // storage unavailable: defaults
}

let ac = null
let sfxBus = null
let musicBus = null
let noiseBuf = null
let wanted = null
let cur = null

export const audioPrefs = () => prefs
export const audioReady = () => !!ac

export function setPref(key, value) {
  prefs[key] = value
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs))
  } catch {
    // not fatal
  }
  if (ac) {
    sfxBus.gain.value = prefs.sound ? 1 : 0
    musicBus.gain.value = prefs.music ? 0.45 : 0
  }
}

export function unlockAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume()
    return
  }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)()
    const master = ac.createGain()
    master.gain.value = 0.8
    master.connect(ac.destination)
    sfxBus = ac.createGain()
    sfxBus.gain.value = prefs.sound ? 1 : 0
    sfxBus.connect(master)
    musicBus = ac.createGain()
    musicBus.gain.value = prefs.music ? 0.45 : 0
    musicBus.connect(master)
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    setInterval(tick, 50)
    const w = wanted
    wanted = null
    playMusic(w)
  } catch {
    ac = null
  }
}

// ---------- building blocks ----------
const mtof = (m) => 440 * 2 ** ((m - 69) / 12)

function env(g, t, attack, peak, decay) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function osc(type, freq, t, dur, vol, dest, attack = 0.005) {
  const o = ac.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  const g = ac.createGain()
  env(g, t, attack, vol, dur)
  o.connect(g)
  g.connect(dest)
  o.start(t)
  o.stop(t + attack + dur + 0.05)
  return o
}

function noise(t, dur, vol, dest, type = 'bandpass', freq = 1000, q = 1) {
  const s = ac.createBufferSource()
  s.buffer = noiseBuf
  const f = ac.createBiquadFilter()
  f.type = type
  f.frequency.setValueAtTime(freq, t)
  f.Q.value = q
  const g = ac.createGain()
  env(g, t, 0.003, vol, dur)
  s.connect(f)
  f.connect(g)
  g.connect(dest)
  s.start(t, Math.random())
  s.stop(t + dur + 0.05)
  return f
}

function vibrato(param, t, dur, rate, depth) {
  const l = ac.createOscillator()
  const lg = ac.createGain()
  l.frequency.value = rate
  lg.gain.value = depth
  l.connect(lg)
  lg.connect(param)
  l.start(t)
  l.stop(t + dur)
}

function pan(value) {
  if (!ac.createStereoPanner) return sfxBus
  const p = ac.createStereoPanner()
  p.pan.value = Math.max(-1, Math.min(1, value))
  p.connect(sfxBus)
  return p
}

// ---------- sound effects ----------
export function sfx(kind, opts = {}) {
  if (!ac || !prefs.sound) return
  try {
    const t = ac.currentTime + 0.01
    const out = opts.pan !== undefined ? pan(opts.pan) : sfxBus
    SFX[kind] && SFX[kind](t, out, opts)
  } catch {
    // never let sound break the game
  }
}

const SFX = {
  stamp(t, out) {
    const o = osc('sine', 170, t, 0.18, 0.5, out)
    o.frequency.exponentialRampToValueAtTime(40, t + 0.15)
    noise(t, 0.05, 0.25, out, 'highpass', 1500)
  },
  rumble(t, out) {
    const s = ac.createBufferSource()
    s.buffer = noiseBuf
    const f = ac.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 170
    const g = ac.createGain()
    env(g, t, 0.05, 0.9, 1.3)
    s.connect(f)
    f.connect(g)
    g.connect(out)
    s.start(t)
    s.stop(t + 1.5)
  },
  // a slide-whistle squeal for the ping pong peas
  weee(t, out) {
    const o = ac.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(650, t)
    o.frequency.exponentialRampToValueAtTime(1900, t + 0.3)
    o.frequency.setValueAtTime(1900, t + 0.8)
    o.frequency.exponentialRampToValueAtTime(1500, t + 1.05)
    vibrato(o.frequency, t + 0.3, 0.8, 9, 60)
    const g = ac.createGain()
    env(g, t, 0.04, 0.12, 1.0)
    o.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + 1.1)
    noise(t, 0.9, 0.015, out, 'bandpass', 2200, 2)
  },
  // the chickpea: a sung "o-LÉÉÉÉ" and a flourish of castanets
  ole(t, out) {
    const o = ac.createOscillator()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(262, t)
    o.frequency.setValueAtTime(262, t + 0.16)
    o.frequency.exponentialRampToValueAtTime(392, t + 0.24)
    vibrato(o.frequency, t + 0.35, 0.8, 6, 9)
    const f1 = ac.createBiquadFilter()
    const f2 = ac.createBiquadFilter()
    f1.type = f2.type = 'bandpass'
    f1.Q.value = f2.Q.value = 7
    f1.frequency.setValueAtTime(520, t)
    f2.frequency.setValueAtTime(880, t)
    f1.frequency.linearRampToValueAtTime(430, t + 0.24)
    f2.frequency.linearRampToValueAtTime(2100, t + 0.24)
    const g = ac.createGain()
    env(g, t, 0.03, 0.5, 1.1)
    o.connect(f1)
    o.connect(f2)
    f1.connect(g)
    f2.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + 1.2)
    for (const dt of [1.1, 1.18, 1.24, 1.38]) noise(t + dt, 0.025, 0.25, out, 'highpass', 3000)
  },
  ding(t, out) {
    osc('sine', 1318, t, 0.8, 0.18, out)
    osc('sine', 2637, t, 0.5, 0.06, out)
  },
  jingle(t, out) {
    osc('sine', mtof(84), t, 0.25, 0.12, out)
    osc('sine', mtof(88), t + 0.09, 0.4, 0.12, out)
  },
  learn(t, out) {
    osc('triangle', mtof(76), t, 0.15, 0.15, out)
    osc('triangle', mtof(83), t + 0.08, 0.3, 0.15, out)
  },
  fanfare(t, out) {
    const f = ac.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 2200
    f.connect(out)
    ;[60, 64, 67].forEach((m, i) => osc('sawtooth', mtof(m), t + i * 0.13, 0.12, 0.1, f))
    for (const m of [72, 64, 67]) osc('sawtooth', mtof(m), t + 0.39, 0.7, 0.08, f)
  },
  win(t, out) {
    const f = ac.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 2500
    f.connect(out)
    osc('sawtooth', mtof(67), t, 0.1, 0.1, f)
    osc('sawtooth', mtof(72), t + 0.12, 0.45, 0.1, f)
  },
  // the sad trombone
  lose(t, out) {
    const o = ac.createOscillator()
    o.type = 'sawtooth'
    const f = ac.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 900
    const notes = [62, 61, 60, 59]
    notes.forEach((m, i) => o.frequency.setValueAtTime(mtof(m), t + i * 0.32))
    vibrato(o.frequency, t + 0.96, 0.6, 5, 6)
    const g = ac.createGain()
    env(g, t, 0.03, 0.14, 1.5)
    o.connect(f)
    f.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + 1.6)
  },
  // Synyta arrives: a harp glissando down, then a boing on her thread
  synyta(t, out) {
    for (let i = 0; i < 12; i++) osc('triangle', mtof(96 - i * 2), t + i * 0.035, 0.3, 0.06, out)
    const o = osc('sine', 320, t + 0.45, 0.35, 0.12, out)
    o.frequency.exponentialRampToValueAtTime(110, t + 0.75)
  },
  hook(t, out) {
    const o = osc('sine', 1800, t, 0.55, 0.12, out)
    o.frequency.exponentialRampToValueAtTime(250, t + 0.5)
    noise(t + 0.45, 0.12, 0.2, out, 'lowpass', 600)
  },
  // the satsuma's kazoo fanfare
  kazoo(t, out) {
    const f = ac.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1200
    f.Q.value = 3
    f.connect(out)
    ;[
      [67, 0, 0.12],
      [67, 0.15, 0.12],
      [72, 0.3, 0.45],
    ].forEach(([m, dt, d]) => {
      const o = osc('sawtooth', mtof(m), t + dt, d, 0.25, f)
      vibrato(o.frequency, t + dt, d + 0.05, 28, 8)
    })
  },
  lift(t, out) {
    const f = noise(t, 1.0, 0.12, out, 'bandpass', 300, 4)
    f.frequency.exponentialRampToValueAtTime(2500, t + 0.5)
    f.frequency.exponentialRampToValueAtTime(300, t + 1.0)
    SFX.ding(t + 1.0, out)
  },
  glitch(t, out) {
    for (let i = 0; i < 6; i++)
      osc('square', 200 + Math.random() * 900, t + i * 0.05, 0.04, 0.05, out)
  },
  // a theremin wobble when reality mutates
  mutation(t, out) {
    const o = ac.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(400, t)
    o.frequency.exponentialRampToValueAtTime(900, t + 0.6)
    o.frequency.exponentialRampToValueAtTime(600, t + 1.3)
    vibrato(o.frequency, t, 1.4, 6, 25)
    const g = ac.createGain()
    env(g, t, 0.15, 0.1, 1.2)
    o.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + 1.5)
  },
  complaint(t, out) {
    SFX.stamp(t, out)
    SFX.ding(t + 0.15, out)
  },
  // a damp squib: a weak fizz up, then a very small, very disappointing pop
  squib(t, out) {
    const f = noise(t, 1.4, 0.12, out, 'bandpass', 1800, 2)
    f.frequency.exponentialRampToValueAtTime(600, t + 1.3)
    const o = osc('sine', 220, t + 1.45, 0.15, 0.12, out)
    o.frequency.exponentialRampToValueAtTime(90, t + 1.6)
    noise(t + 1.45, 0.08, 0.06, out, 'lowpass', 500, 1)
  },
  // an old-fashioned double ring, twice
  ring(t, out) {
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 2; i++) {
        const t0 = t + r * 1.1 + i * 0.4
        for (let k = 0; k < 7; k++) {
          osc('square', 1180, t0 + k * 0.045, 0.025, 0.05, out)
          osc('square', 1480, t0 + k * 0.045 + 0.022, 0.025, 0.04, out)
        }
      }
    }
  },
  // the click and beep of being transferred
  transfer(t, out) {
    noise(t, 0.04, 0.3, out, 'highpass', 2000, 1)
    osc('sine', 880, t + 0.12, 0.18, 0.1, out)
    osc('sine', 660, t + 0.34, 0.25, 0.1, out)
  },
  creak(t, out) {
    const o = ac.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = 85
    vibrato(o.frequency, t, 0.9, 18, 25)
    const f = ac.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 650
    f.Q.value = 3
    const g = ac.createGain()
    env(g, t, 0.1, 0.18, 0.8)
    o.connect(f)
    f.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + 1)
  },
}

// ---------- music: original oom-pah tunes, one per scene ----------
const CH = {
  C: [48, [60, 64, 67]],
  G7: [43, [59, 62, 65]],
  F: [41, [60, 65, 69]],
  Bb: [46, [62, 65, 70]],
  Dm: [38, [62, 65, 69]],
  A7: [45, [61, 64, 67]],
  Gm: [43, [62, 67, 70]],
  Am: [45, [64, 69, 72]],
  E7: [40, [62, 64, 68]],
  G: [43, [62, 67, 71]],
  D7: [38, [60, 62, 66]],
}

const TUNES = {
  // hold music for the Helpdesk: soft and polite, and it gets worse with every transfer
  hold: {
    bpm: 96,
    bpb: 4,
    bars: ['F', 'Dm', 'Gm', 'C', 'F', 'Dm', 'Bb', 'C'],
    mel: [
      [72, 1.5],
      [69, 0.5],
      [72, 1],
      [74, 1],
      [74, 1.5],
      [70, 0.5],
      [69, 2],
      [70, 1.5],
      [67, 0.5],
      [70, 1],
      [74, 1],
      [72, 3],
      [65, 1],
      [72, 1.5],
      [69, 0.5],
      [72, 1],
      [77, 1],
      [74, 2],
      [70, 2],
      [74, 1],
      [72, 1],
      [70, 1],
      [67, 1],
      [65, 4],
    ],
  },
  // a bureaucratic march
  office: {
    bpm: 112,
    bpb: 4,
    bars: ['C', 'C', 'G7', 'C', 'F', 'C', 'G7', 'C'],
    mel: [
      [72, 1],
      [76, 1],
      [79, 1],
      [76, 1],
      [77, 0.5],
      [76, 0.5],
      [74, 1],
      [72, 2],
      [74, 1],
      [77, 1],
      [79, 1],
      [77, 1],
      [76, 0.5],
      [74, 0.5],
      [72, 1],
      [76, 2],
      [77, 1],
      [81, 1],
      [81, 1],
      [77, 1],
      [76, 1],
      [79, 1],
      [79, 1],
      [76, 1],
      [74, 1],
      [77, 0.5],
      [76, 0.5],
      [74, 1],
      [71, 1],
      [72, 2],
      [67, 1],
      [72, 1],
    ],
  },
  // a pastoral stroll under upside-down weather
  valley: {
    bpm: 96,
    bpb: 4,
    bars: ['F', 'Bb', 'F', 'C', 'F', 'Bb', 'C', 'F'],
    mel: [
      [77, 1.5],
      [76, 0.5],
      [74, 1],
      [72, 1],
      [74, 2],
      [77, 2],
      [81, 1.5],
      [79, 0.5],
      [77, 1],
      [76, 1],
      [74, 3],
      [72, 1],
      [77, 1],
      [79, 1],
      [81, 1],
      [82, 1],
      [84, 2],
      [82, 1],
      [81, 1],
      [79, 1],
      [77, 1],
      [76, 1],
      [79, 1],
      [77, 4],
    ],
  },
  // a rolling shanty for the Ocean of Administrative Forms
  ocean: {
    bpm: 104,
    bpb: 3,
    bars: ['Am', 'Am', 'G', 'G', 'Am', 'Am', 'E7', 'Am'],
    mel: [
      [69, 1],
      [72, 1],
      [76, 1],
      [74, 2],
      [72, 1],
      [71, 1],
      [74, 1],
      [79, 1],
      [78, 2],
      [74, 1],
      [76, 1],
      [72, 1],
      [69, 1],
      [72, 1.5],
      [71, 0.5],
      [69, 1],
      [68, 1],
      [71, 1],
      [76, 1],
      [69, 3],
    ],
  },
  // an alpine laendler for Mount Bureaucracy, with yodel leaps
  mount: {
    bpm: 138,
    bpb: 3,
    bars: ['G', 'D7', 'D7', 'G', 'G', 'C', 'D7', 'G'],
    mel: [
      [74, 1],
      [79, 1],
      [83, 1],
      [81, 2],
      [78, 1],
      [72, 1],
      [78, 1],
      [81, 1],
      [79, 3],
      [74, 1],
      [79, 1],
      [86, 1],
      [84, 1],
      [79, 1],
      [76, 1],
      [74, 1],
      [81, 0.5],
      [79, 0.5],
      [78, 1],
      [79, 3],
    ],
  },
  // a slightly wonky waltz for the City of Forgotten Ideas
  city: {
    bpm: 132,
    bpb: 3,
    bars: ['Dm', 'A7', 'Dm', 'Gm', 'Dm', 'A7', 'Bb', 'A7'],
    mel: [
      [74, 1],
      [77, 1],
      [81, 1],
      [80, 2],
      [76, 1],
      [77, 1],
      [74, 1],
      [69, 1],
      [70, 2],
      [74, 1],
      [74, 1],
      [77, 1],
      [81, 1],
      [82, 1],
      [81, 1],
      [79, 1],
      [77, 1],
      [74, 1],
      [70, 1],
      [69, 3],
    ],
  },
}

function build(tune) {
  const ev = []
  tune.bars.forEach((name, i) => {
    const [root, chord] = CH[name]
    const b = i * tune.bpb
    ev.push({ b, k: 'bass', m: root })
    if (tune.bpb === 4) {
      ev.push({ b: b + 2, k: 'bass', m: root + 7 })
      ev.push({ b: b + 1, k: 'pah', c: chord })
      ev.push({ b: b + 3, k: 'pah', c: chord })
    } else {
      ev.push({ b: b + 1, k: 'pah', c: chord })
      ev.push({ b: b + 2, k: 'pah', c: chord })
    }
  })
  let b = 0
  for (const [m, d] of tune.mel) {
    ev.push({ b, k: 'mel', m, d })
    b += d
  }
  ev.sort((x, y) => x.b - y.b)
  return { bpm: tune.bpm, len: tune.bars.length * tune.bpb, ev }
}
const TRACKS = Object.fromEntries(Object.entries(TUNES).map(([k, v]) => [k, build(v)]))

export function playMusic(id) {
  if (!ac) {
    wanted = id
    return
  }
  if (cur && cur.id === id) return
  cur = id && TRACKS[id] ? { id, tr: TRACKS[id], start: ac.currentTime + 0.15, idx: 0 } : null
}

function tick() {
  if (!cur || !prefs.music) {
    if (cur) cur.start = ac.currentTime + 0.15 - cur.tr.ev[cur.idx].b * (60 / cur.tr.bpm)
    return
  }
  const spb = 60 / cur.tr.bpm
  const horizon = ac.currentTime + 0.25
  for (;;) {
    const e = cur.tr.ev[cur.idx]
    const t = cur.start + e.b * spb
    if (t > horizon) break
    if (t >= ac.currentTime - 0.05) playNote(e, t, spb)
    cur.idx++
    if (cur.idx >= cur.tr.ev.length) {
      cur.idx = 0
      cur.start += cur.tr.len * spb
    }
  }
}

// How worn out the hold music is: 0 is fresh, and every transfer makes it a little worse.
let wear = 0
export function setMusicWear(n) {
  wear = Math.max(0, Math.min(8, n || 0))
}

function playNote(e, t, spb) {
  if (cur.id === 'hold' && wear) return playWorn(e, t, spb)
  if (e.k === 'bass') osc('triangle', mtof(e.m), t, spb * 0.5, 0.22, musicBus)
  else if (e.k === 'pah') for (const m of e.c) osc('square', mtof(m), t, 0.08, 0.018, musicBus)
  else {
    // glockenspiel: a fundamental plus a bell partial
    osc('sine', mtof(e.m), t, Math.min(0.7, e.d * spb), 0.08, musicBus)
    osc('sine', mtof(e.m) * 2.76, t, 0.25, 0.02, musicBus)
  }
}

// Worn hold music: notes go out of tune, the tape wobbles, some notes resign, and it buzzes.
function playWorn(e, t, spb) {
  const sour = (m) => mtof(m) * 2 ** (((Math.random() - 0.5) * wear * 22) / 1200)
  if (Math.random() < wear * 0.035) return
  if (e.k === 'bass') {
    osc(wear > 4 ? 'sawtooth' : 'triangle', sour(e.m), t, spb * 0.5, 0.2, musicBus)
  } else if (e.k === 'pah') {
    for (const m of e.c) osc('square', sour(m), t, 0.08, 0.018 + wear * 0.003, musicBus)
  } else {
    const o = osc(
      wear > 5 ? 'triangle' : 'sine',
      sour(e.m),
      t,
      Math.min(0.7, e.d * spb),
      0.08,
      musicBus,
    )
    vibrato(o.frequency, t, Math.min(0.8, e.d * spb) + 0.1, 3 + wear, wear * 3)
    if (wear < 6) osc('sine', sour(e.m) * 2.76, t, 0.25, 0.02, musicBus)
  }
}
