// Incident 5502: the City of Forgotten Ideas.
// Holds Synyta's hints, the fourth-wall moment and cheat, and the endings.

const NEED = { cave: 'glow', socks: 'flavour', door: 'reverse' }
const WHERE = {
  glow: 'the lightbulb',
  flavour: 'the bananas',
  reverse: 'the mannequin',
  up: 'the crate on the mountain',
}

export default {
  id: '5502',
  title: 'Incident 5502',
  next: 'A new report is waiting in your in-tray: the Ocean of Administrative Forms.',

  done: (g) => !!g.st.f.c_solved,

  hint(g) {
    const st = g.st
    const f = st.f
    if (!f.c_report) return "There's a new report in your in-tray, sweetie. URGENT, again. Take it."
    if (st.scene !== 'city') {
      return 'The City of Forgotten Ideas. Get in the lift and pick it. Sideways, darling. Always sideways.'
    }
    if (!st.stamps.includes('TRANSFERRED')) {
      if (!f.c_met) {
        return "That sandwich in the spectacles has a stamp you need. Talk to him and ask nicely. It won't work, but ask."
      }
      if (!g.has('newspaper')) {
        if (!f.c_doubt) {
          const r = g.st.retorts || []
          const missing = [
            !r.includes('noWrong') && 'the lightbulb',
            !r.includes('inside') && 'the door',
            !r.includes('beanie') && 'that sad old inspector in the skip',
          ].filter(Boolean)
          if (missing.length) {
            return `You need dirt on him, and the dirt is in Yesterday's News. But Self-Doubt is squatting on the newspapers and you'll have to out-argue it. Get comebacks first: talk to ${missing.join(', ')}.`
          }
          return "You've got your comebacks. Take a newspaper and argue with Self-Doubt. Match each jab to the line that answers it. It's not hard. For most people."
        }
        return "Bribes won't work on him; he just wants more. You need dirt. Take a copy of Yesterday's News and read the front page."
      }
      return "Select Yesterday's News in your pocket and use it on the Professor. Blackmail. My favourite kind of paperwork."
    }
    const step = !f.c_cave ? 'cave' : !f.c_socks ? 'socks' : 'door'
    const need = NEED[step]
    if (f.c_hold && f.c_hold !== need) {
      return `Your stamp is holding the wrong thing, genius. Stamp TRANSFERRED back on ${WHERE[f.c_hold]} to return it, then try again.`
    }
    if (step === 'cave') {
      return f.c_hold
        ? "You're holding the glow. Pick TRANSFERRED and stamp the cave. Honestly."
        : 'Pick TRANSFERRED and stamp the big lightbulb to lift its glow, then stamp the cave to put it there. A cave that brings its own sun. Even you can picture it.'
    }
    if (step === 'socks') {
      return f.c_hold
        ? "You're holding the banana flavour. Stamp the socks with it. Try not to gag."
        : 'The socks taste of feet. The square bananas taste of banana. TRANSFERRED the flavour from the bananas to the socks. Basic catering.'
    }
    return f.c_hold
      ? "You're holding the reversibility, darling. Stamp the door. Inside out. Do keep up."
      : "The door opens only from the inside. Lift the reversibility off the mannequin's elbows with TRANSFERRED, then stamp the door."
  },

  fourthWall(g) {
    if (g.st.f.c_fourth) {
      return g.say([
        'Inspector',
        "I've told you about the skip. I'm not saying it twice. The developer reads these.",
      ])
    }
    g.say(
      'The Inspector turns and looks straight out of the screen again.',
      ['Inspector', 'You. Still with the mouse, I see.'],
      [
        'Inspector',
        "See that skip? It's where this game throws its own forgotten ideas. There's an old version of me in there. With a hat. Very smart.",
      ],
      [
        'Inspector',
        'And a box of hints the developer took out. Reading those would be cheating. Terrible, wonderful cheating.',
      ],
      () => {
        g.st.f.c_fourth = true
      },
    )
  },

  // Reading the deleted hints box in the skip.
  cheat(g) {
    const st = g.st
    const f = st.f
    if (f.c_solved) return g.look("I've finished here. Reading the spoilers now would just be sad.")
    if (!f.c_fourth) {
      return g.look(
        "A box marked STUCK? HINTS (SPOILERS). It was thrown away for a reason. I shouldn't. Unless someone told me to.",
      )
    }
    g.say(
      'You open the box marked STUCK? HINTS (SPOILERS) and read the first card.',
      '"Deny the rain. Calm the sulking cloud with tea. Deny the signpost\'s position."',
      ['Inspector', 'Wrong incident.'],
      'You turn the card over. The City of Forgotten Ideas, realising it has been spoiled, finishes every thought at once out of sheer embarrassment.',
      () => {
        Object.assign(f, {
          c_cave: true,
          c_socks: true,
          c_solved: true,
          c_cheated: true,
          c_hold: null,
        })
        if (st.stampNotes) delete st.stampNotes.TRANSFERRED
        if (!st.stamps.includes('TRANSFERRED')) st.stamps.push('TRANSFERRED')
        g.give('memory')
        g.say(['Inspector', 'Half a memory of Form 7B. Plumbing? No. Gone. Serves me right.'], () =>
          g.end('cheat'),
        )
      },
    )
  },

  endings: {
    normal: {
      stamp: 'THOUGHT THROUGH',
      title: 'Incident 5502 closed',
      text: 'The cave brings its own sun, the socks taste of banana, and the door is permanently inside out. Somebody in the City of Forgotten Ideas finally finished something. You have half a memory of Form 7B, and it smells faintly of plumbing.',
    },
    cheat: {
      stamp: 'SPOILED',
      title: 'Incident 5502 closed. Spoiled.',
      text: 'You read the deleted hints. The City of Forgotten Ideas finished every thought at once out of embarrassment. The old inspector in the skip saw you do it, and he will never forget.',
    },
  },
}
