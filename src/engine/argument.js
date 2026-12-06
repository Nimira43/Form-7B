// The Argument System: debates instead of combat, in the spirit of insult swordfighting.
// An opponent throws jabs; you answer each with a comeback you've overheard somewhere.
// Win every round to win the argument. Lose, and you can try again with better comebacks.
//
// A debate: {
//   who: 'Self-Doubt', intro: [...lines],
//   jabs: [{ line, answer: 'retortId', hit, miss?: { retortId: 'reply' } }],
//   mock: ['generic replies to a wrong comeback'],
//   win(g), lose(g, score)
// }

const shuffle = (a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const pick = (a) => a[Math.floor(Math.random() * a.length)]

// Comebacks everyone has, which never win anything.
export const ALWAYS = ['um', 'rubber', 'mum']

export function debate(g, def, RETORTS) {
  const jabs = shuffle(def.jabs)
  let i = 0
  let score = 0

  const known = () => [...new Set([...(g.st.retorts || []), ...ALWAYS])]

  function round() {
    if (i >= jabs.length) return finish()
    const j = jabs[i]
    g.say([def.who, j.line], () =>
      g.choices(shuffle(known()).map((id) => [`"${RETORTS[id]}"`, () => answer(j, id)])),
    )
  }

  function answer(j, id) {
    g.say(['Inspector', RETORTS[id]], () => {
      if (id === j.answer) {
        score++
        g.sfx('win')
        g.say([def.who, j.hit])
      } else {
        g.sfx('lose')
        g.say([def.who, (j.miss && j.miss[id]) || pick(def.mock)])
      }
      i++
      g.say(round)
    })
  }

  function finish() {
    if (score === jabs.length) def.win(g)
    else def.lose(g, score, jabs.length)
  }

  g.say(...def.intro, round)
}
