// DOM tool tray, pocket and action line.

const VERBS = [
  ['inspect', 'Inspect (clipboard)'],
  ['take', 'Take'],
  ['talk', 'Talk'],
  ['tea', 'Tea'],
]

function btn(cls, label, pressed, fn) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = cls
  b.textContent = label
  b.setAttribute('aria-pressed', pressed ? 'true' : 'false')
  b.onclick = fn
  return b
}

export function renderTools(el, { st, verb, sel }, onPick) {
  el.querySelectorAll('button').forEach((b) => b.remove())
  for (const [v, l] of VERBS) {
    const label = v === 'tea' ? `Tea (${st.tea ? 'full' : 'empty'})` : l
    el.appendChild(btn('v', label, verb === v && !sel, () => onPick(v)))
  }
  for (const s of st.stamps) {
    el.appendChild(btn('st', s, verb === 'stamp:' + s && !sel, () => onPick('stamp:' + s)))
  }
}

export function renderPocket(el, { st, sel, name }, onPick) {
  el.querySelectorAll('button').forEach((b) => b.remove())
  for (const id of st.inv) el.appendChild(btn('it', name(id), sel === id, () => onPick(id)))
}

export function verbLabel(verb, sel, name) {
  if (sel) return `Use ${name(sel)} with`
  if (verb.startsWith('stamp:')) return `Stamp ${verb.slice(6)} on`
  return { inspect: 'Inspect', take: 'Take', talk: 'Talk to', tea: 'Pour tea for' }[verb]
}

export function renderAction(el, label, target) {
  el.innerHTML = ''
  el.append(label + ' ')
  const b = document.createElement('b')
  b.textContent = target
  el.appendChild(b)
}
