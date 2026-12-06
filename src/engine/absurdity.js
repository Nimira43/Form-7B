// The Absurdity Engine: every so often reality mutates for a while.
// Mutations are cosmetic. The game reads `mut` to decide how to draw.

export const MUTS = [
  { id: 'hue', t: 'Colours have escaped their assigned objects.' },
  { id: 'flip', t: 'Gravity has developed stage fright.' },
  { id: 'backwards', t: 'Everyone now speaks backwards.' },
  { id: 'eyes', t: 'Everything has become suspicious.' },
  { id: 'moon', t: 'The Moon has withdrawn its resignation and is following you.' },
]

const FIRST = 30000
const LASTS = 25000
const GAP = () => 40000 + Math.random() * 25000

export function createAbsurdity({ banner, text, button, onChange }) {
  let mut = null
  let last = null
  let endAt = 0
  let nextAt = performance.now() + FIRST

  function start(now) {
    let m = MUTS[Math.floor(Math.random() * MUTS.length)]
    while (m.id === last) m = MUTS[Math.floor(Math.random() * MUTS.length)]
    mut = last = m.id
    endAt = now + LASTS
    text.textContent = m.t
    banner.hidden = false
    onChange(mut, false)
  }

  function stop(complaint) {
    if (!mut) return
    mut = null
    banner.hidden = true
    nextAt = performance.now() + GAP()
    onChange(null, complaint)
  }

  button.addEventListener('click', () => stop(true))

  return {
    get mut() {
      return mut
    },
    update(now, paused) {
      if (paused) return
      if (!mut && now > nextAt) start(now)
      else if (mut && now > endAt) stop(false)
    },
    stop,
    reset() {
      stop(false)
      nextAt = performance.now() + FIRST
    },
  }
}
