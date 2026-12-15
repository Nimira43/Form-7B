// Incident 8805: the Helpdesk. The finale.
// Synyta doesn't understand the Helpdesk either, and says so, but she still hints.
// No fourth-wall cheat: any attempt gets transferred, and you're back in the queue.

const departments = (f) => [f.h_forms, f.h_reality, f.h_exist].filter(Boolean).length

function transferCheat(g) {
  const f = g.st.f
  f.h_cheats = (f.h_cheats || 0) + 1
  g.sfx('transfer')
  g.say(
    ['Helpdesk', 'Your cheat is important to us. Your cheat has been transferred.'],
    ['Helpdesk', 'Please hold.'],
    [
      'Inspector',
      f.h_cheats > 1
        ? 'Again. Even my cheats are in a queue. They have their own little tickets.'
        : "I've been put on hold. By my own cheat.",
    ],
  )
}

export default {
  id: '8805',
  title: 'Incident 8805',
  next: 'Next in the in-tray: Form 78. Please hold. THE END.',

  done: (g) => !!g.st.f.h_solved,

  hint(g) {
    const st = g.st
    const f = st.f
    if (!f.h_report)
      return 'Your in-tray, darling. One more report. Take it. Even you can manage an in-tray.'
    if (st.scene !== 'helpdesk')
      return 'The lift goes to the Helpdesk now. Heaven help it. Heaven help you.'
    if (!f.h_called)
      return "Darling, even I don't understand the Helpdesk. Nobody does. Just pick up the telephone in that booth and suffer like everybody else."
    if (!f.h_first) {
      if (f.c_hold === 'queue')
        return "Even I don't understand the Helpdesk, but I understand this: you're holding Mr Pemberton's place in the queue. Stamp the telephone with it."
      return "I don't understand the Helpdesk, sweetie, but I understand queues. Mr Pemberton, the skeleton, has been first since 1974. TRANSFERRED his place onto the telephone. He won't mind. He's past minding."
    }
    if (departments(f) < 3)
      return "Even I don't understand the Helpdesk. Ring every department: Forms, Reality, Existential Queries. Listen to them. Their silly little catchphrases are exactly what the operator can't stand."
    if (!f.h_pending)
      return 'The operator only answers pending lines. Nigel said so, and he was right for once. Stamp the telephone PENDING. Honestly.'
    return "Press 0 and argue with Doreen. Use what the departments taught you: normal, off and on again, please hold, and your old friend pending. Which goes where? I'm a diva, darling, not a switchboard."
  },

  fourthWall(g) {
    g.say(
      'The Inspector turns and looks straight out of the screen.',
      [
        'Inspector',
        'Right. The last incident. There must be a cheat. The New Game button, the title, the sidebar—',
      ],
      transferCheat.bind(null, g),
    )
  },

  cheat(g) {
    transferCheat(g)
  },

  endings: {
    normal: {
      stamp: 'FORM 78 REQUIRED',
      title: 'Incident 8805 closed. So is the case.',
      text: 'The Holy Form 7B was found at last, in Facilities, Room 7, Cubicle B. It is a toilet risk assessment. What you need is Form 78. Nobody knows where Form 78 is. The Committee has already opened Incident 8806. Thank you for playing Form 7B.',
    },
  },
}
