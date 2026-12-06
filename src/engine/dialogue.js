// Message queue. Each entry is one of:
//   'text'            narration, spoken by the Clipboard (message box only)
//   ['Speaker', 'text'] a line said by someone (also drawn above their head)
//   () => {}          a function run when the queue reaches it
//
// Trees: { intro: [...lines], options: [{ text, lines, end?, when?(g) }] }

export function createDialogue(els, opts = {}) {
  let Q = []
  let cur = null
  let open = false

  function show(x) {
    const who = typeof x === 'string' ? 'Clipboard' : x[0]
    const raw = typeof x === 'string' ? x : x[1]
    const text = opts.transform ? opts.transform(raw, who) : raw
    els.who.textContent = who
    els.line.textContent = text
    els.more.textContent = 'Click or press Space to continue'
    cur = { who, text }
  }

  function next() {
    cur = null
    while (Q.length) {
      const x = Q.shift()
      if (typeof x === 'function') {
        x()
        if (cur || open) return
        continue
      }
      show(x)
      return
    }
    els.more.textContent = ''
  }

  function say(...xs) {
    Q.push(...xs)
    if (!cur && !open) next()
  }

  function choices(list) {
    open = true
    els.more.textContent = ''
    els.choices.innerHTML = ''
    list.forEach(([label, fn]) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.onclick = (e) => {
        e.stopPropagation()
        open = false
        els.choices.innerHTML = ''
        fn()
      }
      els.choices.appendChild(b)
    })
  }

  function tree(def, g) {
    const menu = () =>
      choices(
        def.options
          .filter((o) => !o.when || o.when(g))
          .map((o) => [
            o.text,
            () => {
              const lines = typeof o.lines === 'function' ? o.lines(g) : o.lines
              say(...lines, () => {
                if (!o.end) menu()
              })
            },
          ]),
      )
    say(...(def.intro || []), menu)
  }

  function reset() {
    Q = []
    cur = null
    open = false
    els.choices.innerHTML = ''
    els.who.textContent = ''
    els.line.textContent = ''
    els.more.textContent = ''
  }

  els.msg.addEventListener('click', () => {
    if (cur) next()
  })

  return {
    say,
    next,
    choices,
    tree,
    reset,
    get cur() {
      return cur
    },
    get open() {
      return open
    },
    get busy() {
      return !!cur || open
    },
  }
}
