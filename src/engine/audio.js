// Tiny synthesised sound effects. Must be triggered from a user gesture.
let ac = null

export function sfx(kind) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)()
    const t = ac.currentTime
    const g = ac.createGain()
    g.connect(ac.destination)
    if (kind === 'stamp') {
      const o = ac.createOscillator()
      o.frequency.setValueAtTime(170, t)
      o.frequency.exponentialRampToValueAtTime(40, t + 0.15)
      g.gain.setValueAtTime(0.5, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      o.connect(g)
      o.start(t)
      o.stop(t + 0.22)
    } else if (kind === 'rumble') {
      const len = ac.sampleRate * 1.3
      const b = ac.createBuffer(1, len, ac.sampleRate)
      const data = b.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
      const s = ac.createBufferSource()
      const f = ac.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = 170
      s.buffer = b
      s.connect(f)
      f.connect(g)
      g.gain.value = 0.9
      s.start(t)
    }
  } catch {
    // sound is optional
  }
}
