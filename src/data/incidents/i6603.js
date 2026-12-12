// Incident 6603: the Ocean of Administrative Forms.
// Synyta's hints, the fourth wall (the New Game button as a boat), and the endings.

export default {
  id: '6603',
  title: 'Incident 6603',
  next: 'A new report is waiting in your in-tray: Mount Bureaucracy.',

  done: (g) => !!g.st.f.o_solved,

  hint(g) {
    const st = g.st
    const f = st.f
    if (!f.o_report) return 'A damp new report in your in-tray, sweetie. Take it. Then a towel.'
    if (st.scene !== 'ocean')
      return 'The Ocean of Administrative Forms. The lift. Sideways. Bring a bucket.'
    if (!st.stamps.includes('PENDING')) {
      if (!f.o_asked)
        return "That pelican in the postman's cap has a parcel with your name on it. Talk to him."
      return "A watched parcel never arrives, darling. Walk away from the pelican, right down the other end of the pier, and leave him alone. Don't click him. Don't even look at him. Admire the sea."
    }
    if (!f.o_licensed) {
      const r = st.retorts || []
      const missing = [
        !r.includes('post') && 'the pelican',
        !r.includes('triplicate') && 'the Staplesaurus',
      ].filter(Boolean)
      if (missing.length) {
        return `The carrots won't light the lighthouse until Taxation licenses them, so you'll have to out-argue Taxation. Get your comebacks first. Talk to ${missing.join(' and ')}.`
      }
      return 'Argue with Taxation, the big grey pile by the lighthouse. Match each jab to a comeback. You have done this before. Badly, but you have done it.'
    }
    if (!f.o_formPending) {
      return "See that form-shaped gap where the beam lands? That's the form that doesn't exist. Stamp it PENDING. Then it exists. Sort of. Like your career."
    }
    if (!f.o_boat) {
      return 'The paper boat says REJECTED and it believes it. Reject the rejection: stamp it DENIED. Two negatives make a boat. Basic grammar, darling.'
    }
    if (!f.o_paused) {
      return 'That giant stapler will staple you to the pier. Stamp it PENDING and it freezes, pending further action. Like every complaint I have ever made.'
    }
    return 'Get in the boat. Take it, talk to it, whatever you do with boats. Sail. Honestly.'
  },

  fourthWall(g) {
    const f = g.st.f
    if (f.o_fourth) {
      return g.say([
        'Inspector',
        "The New Game button. In the sidebar. Click it while we're here. I'm not saying it again. The Committee reads lips.",
      ])
    }
    g.say(
      'The Inspector turns and looks straight out of the screen.',
      [
        'Inspector',
        'You. Mouse person. Look at the sidebar. See that big button that says New game?',
      ],
      ['Inspector', "It's flat, it's sturdy, and nobody ever presses it. I bet it floats."],
      [
        'Inspector',
        "If you clicked it now, while we're here, I could borrow it. That would be cheating. Wonderful, buoyant cheating.",
      ],
      () => {
        f.o_fourth = true
      },
    )
  },

  // Clicking New game in the Ocean, once the Inspector has suggested it, borrows the button.
  newGameCheat(g) {
    const f = g.st.f
    if (g.st.scene !== 'ocean' || !f.o_fourth || f.o_solved) return false
    g.anim.block = true
    g.say(['Inspector', "Oh, you clicked it! Hold on, I'm coming out."], () =>
      g.borrowNewGame(() => {
        g.anim.buttonBoat = performance.now()
      }),
    )
    return true
  },

  cheat(g) {
    g.look('The New Game button. In the sidebar. That is how we cheat here.')
  },

  endings: {
    normal: {
      stamp: 'FOUND (PENDING)',
      title: 'Incident 6603 closed. Pending.',
      text: "The carrots are licensed, the Staplesaurus is on hold, and the form that doesn't exist turned out to be the index card for Form 7B. Category: FACILITIES. Nobody at the Department will say any more than that.",
    },
    cheat: {
      stamp: 'BUTTON BORROWED',
      title: 'Incident 6603 closed. Technically new.',
      text: 'You sailed the New Game button across the Ocean of Administrative Forms. Everything it touched became new again, so the incident never happened. The button has been returned to the sidebar, damp.',
    },
  },
}
