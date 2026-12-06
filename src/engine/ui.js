// DOM tool tray, pocket, Synyta's patience counter and action line.

const VERBS = [
  ['inspect', 'Inspect (clipboard)'],
  ['take', 'Take'],
  ['talk', 'Talk'],
  ['tea', 'Tea'],
]

const WEB_SVG =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 2v36M2 20h36M7 7l26 26M33 7L7 33"/><path d="M20 14l4.2 1.8L26 20l-1.8 4.2L20 26l-4.2-1.8L14 20l1.8-4.2z"/><path d="M20 8l8.5 3.5L32 20l-3.5 8.5L20 32l-8.5-3.5L8 20l3.5-8.5z"/><path d="M20 3l12 5 5 12-5 12-12 5-12-5-5-12 5-12z"/></g></svg>'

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
    const note = st.stampNotes && st.stampNotes[s]
    const label = note ? `${s} (${note})` : s
    el.appendChild(btn('st', label, verb === 'stamp:' + s && !sel, () => onPick('stamp:' + s)))
  }
}

export function renderPocket(el, { st, sel, name }, onPick) {
  el.querySelectorAll('button').forEach((b) => b.remove())
  for (const id of st.inv) el.appendChild(btn('it', name(id), sel === id, () => onPick(id)))
}

export function renderPatience(el, left, total) {
  const webs = Array.from(
    { length: total },
    (_, i) => `<span class="web${i < left ? '' : ' used'}">${WEB_SVG}</span>`,
  ).join('')
  el.innerHTML = `<span class="lbl">Synyta's patience</span>
    <div class="webs" role="img" aria-label="${left} of ${total} visits left">${webs}</div>
    <p class="tip">${left ? 'She lives in a corner cobweb. Click it if you dare.' : 'She is no longer taking calls this incident.'}</p>`
}

export function renderRetorts(el, ids, RETORTS) {
  const learned = ids.filter((id) => RETORTS[id])
  el.innerHTML = '<span class="lbl">Comebacks (for arguments)</span>'
  if (!learned.length) {
    const p = document.createElement('p')
    p.className = 'tip'
    p.textContent = 'None yet. People keep saying useful things. Listen.'
    el.appendChild(p)
    return
  }
  const ul = document.createElement('ul')
  ul.className = 'retorts'
  for (const id of learned) {
    const li = document.createElement('li')
    li.textContent = `"${RETORTS[id]}"`
    ul.appendChild(li)
  }
  el.appendChild(ul)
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
