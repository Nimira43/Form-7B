// The TRANSFERRED stamp, shared by every scene. The stamp holds one property at a time;
// stamp a source to lift its property, then a target to put it there.

export const PROPS = {
  glow: 'the glow',
  flavour: 'the banana flavour',
  reverse: 'the reversibility',
  up: 'the this-way-up-ness',
  queue: 'the first place in the queue',
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export function setHold(g, p) {
  g.st.f.c_hold = p || null
  g.st.stampNotes = g.st.stampNotes || {}
  if (p) g.st.stampNotes.TRANSFERRED = 'holding ' + PROPS[p].replace('the ', '')
  else delete g.st.stampNotes.TRANSFERRED
}

// Builds a TRANSFERRED stamp handler. A stamp holds one property at a time.
// gives: the property this object can give up. accepts: properties it will take (return false to refuse).
export function T({ gives, lift, back, empty, accepts = {}, refuse = {} }) {
  return (g) => {
    const f = g.st.f
    const h = f.c_hold
    if (gives && h === gives) {
      setHold(g, null)
      f['c_' + gives] = undefined
      return g.say(back)
    }
    if (h && accepts[h]) {
      if (accepts[h](g) !== false) {
        setHold(g, null)
        f['c_' + h] = 'used'
      }
      return
    }
    if (h) {
      return g.say(
        refuse[h] ||
          `You try to transfer ${PROPS[h]} onto it. It won't take. ${cap(PROPS[h])} stays on your stamp.`,
      )
    }
    if (gives) {
      if (f['c_' + gives] === 'used') return g.look(empty)
      f['c_' + gives] = 'held'
      setHold(g, gives)
      return g.say(lift)
    }
    g.look("My stamp isn't holding anything. I need to lift a property off something first.")
  }
}
