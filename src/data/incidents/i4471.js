// Incident 4471: the Valley of Incorrect Weather.
// Holds Synyta's hints, the fourth-wall moment and cheat, and the endings.

export default {
  id: '4471',
  title: 'Incident 4471',
  next: 'A new report is waiting in your in-tray: the City of Forgotten Ideas.',

  done: (g) => !!g.st.f.solved,

  // The next step the player actually needs, in Synyta's voice.
  hint(g) {
    const st = g.st
    const f = st.f
    const inValley = st.scene === 'valley'
    const back = inValley ? 'Trot back to the office first. ' : ''
    if (!f.report) {
      return "The in-tray, sweetie. On your desk. It says URGENT three times. Pick Take and click it. I can't believe I'm explaining hands."
    }
    if (!st.stamps.includes('DENIED')) {
      if (!f.form12) {
        return `${back}You need a stamp that says no. The Stamp-O-Matic wants Form 12, and Form 12 is in the filing cabinet. Take it. Riveting.`
      }
      if (!f.f12ok) {
        return 'Pick your APPROVED stamp and click Form 12 in your pocket. Approve your own application. Corruption. I adore it.'
      }
      return `${back}Select Form 12 in your pocket, then click the Stamp-O-Matic. Hand it over like a grown-up vegetable.`
    }
    if (!f.calm && !st.tea) {
      return inValley
        ? 'Your teapot is empty, genius. Back to the office and fill it at the urn on the filing cabinet. Sideways lift. Off you trot.'
        : "Pick Tea and click the urn on top of the filing cabinet. Clouds don't calm themselves, darling."
    }
    if (!inValley) {
      return 'The lift. Big purple thing. Goes sideways. Get in it before I lose the will to live.'
    }
    if (!f.denied) {
      return 'Pick the DENIED stamp and stamp the RAIN. The drops, sweetie, not the cloud. The cloud has done nothing wrong apart from that tie.'
    }
    if (!f.calm) {
      return 'The cloud is sulking. Pick Tea and click the cloud. Middle management runs on tea and resentment.'
    }
    return "Read the sign. DOWN, pointing up. A liar. Pick DENIED and stamp the sign. I'd tear it down myself, but my nails."
  },

  // Talking to yourself breaks the fourth wall, and lets slip how to cheat.
  fourthWall(g) {
    if (g.st.f.fourth) {
      return g.say([
        'Inspector',
        "Still here? I've told you the secret. I'm not saying it twice. The Committee might be listening.",
      ])
    }
    g.say(
      ['Inspector', 'Talking to myself? Hang on.'],
      'The Inspector turns slowly and looks straight out of the screen.',
      ['Inspector', 'You. Yes, you. With the mouse.'],
      [
        'Inspector',
        "I can see you clicking. You think I can't, but I can. Every click. It tickles.",
      ],
      [
        'Inspector',
        "Between us: an incident is only real while the paperwork says so. If someone were to APPROVE the incident report itself... well. That would be cheating. I'm only saying.",
      ],
      () => {
        g.st.f.fourth = true
      },
    )
  },

  // Stamping the incident report APPROVED.
  cheat(g) {
    const f = g.st.f
    if (f.solved) return g.look("It's already resolved. Approving it again would just be gloating.")
    if (!f.fourth) {
      return g.look(
        'Approve my own incident report? That would be outrageous. Someone would have to suggest it first.',
      )
    }
    g.say(
      'The Inspector glances out of the screen, at you.',
      ['Inspector', "Don't tell the Committee."],
      'You stamp Incident Report 4471 APPROVED.',
      'Reality, outmanoeuvred by paperwork, gives up. Somewhere the rain turns round, and a signpost corrects itself out of sheer embarrassment.',
      () => {
        Object.assign(f, { denied: true, calm: true, sign: true, solved: true, cheated: true })
        g.anim.signSpin = performance.now()
        g.give('form7a')
        g.say('Form 7A arrives by fish. The fish looks disappointed in you.', () => g.end('cheat'))
      },
    )
  },

  endings: {
    normal: {
      stamp: 'RESOLVED',
      title: 'Incident 4471 closed',
      text: 'The rain falls down. The cloud is calm. The signpost is ashamed of its past. Form 7A is in your pocket, but the Holy Form 7B is still out there somewhere.',
    },
    cheat: {
      stamp: 'RESOLVED (TECHNICALLY)',
      title: 'Incident 4471 closed. Technically.',
      text: 'You approved the incident report itself. Reality, outmanoeuvred by paperwork, complied. The Committee of Floating Eyebrows is furrowing at you, personally.',
    },
  },
}
