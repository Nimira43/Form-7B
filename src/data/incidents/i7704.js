// Incident 7704: Mount Bureaucracy.
// Synyta's hints, the fourth wall (climbing the sidebar to the title), and the endings.
import { finishCheat } from '../scenes/mount.js'

export default {
  id: '7704',
  title: 'Incident 7704',
  next: 'Next in the in-tray: the Helpdesk (coming soon).',

  done: (g) => !!g.st.f.m_solved,

  hint(g) {
    const st = g.st
    const f = st.f
    if (!f.m_report) return 'Another report in your in-tray. It has its own permit. Take it.'
    const needColin = f.m_met && !f.m_refGiven && !g.has('reference')
    if (st.scene !== 'mount' && !(needColin && st.scene === 'office')) {
      return needColin
        ? 'HR wants a reference from your previous employer. That is the Department, darling. Go and ask Colin. He will write you something horribly normal.'
        : 'Mount Bureaucracy. The lift. It will go sideways for ages. Bring a snack.'
    }
    if (!f.m_met)
      return "Talk to the dragon at the HR desk. Yes, a dragon. Yes, HR. Don't make it weird."
    if (!f.m_assentGiven) {
      if (!f.m_danced) {
        return "Royal Assent comes from the Queen of Pigeons, the one in the deckchair. Talk to her and she'll dance. Watch, remember, and dance it back in order. Pigeons manage it. So, theoretically, can you."
      }
      return 'Give the Royal Assent to the dragon. Select it in your pocket and use it on her. Mind your eyebrows.'
    }
    if (!f.m_refGiven) {
      if (!g.has('reference')) {
        return 'HR wants a reference from your previous employer. That is the Department, darling. Go back and ask Colin. He will write you something horribly normal.'
      }
      return "Give Colin's reference to the dragon. She will find it suspicious. Everyone does."
    }
    if (!f.m_upright) {
      if (f.c_hold === 'up')
        return "You're holding the this-way-up-ness. Stamp the elevator with it. Up, darling. The opposite of down."
      if (f.c_hold)
        return 'Your stamp is holding something from another incident. Put it back where you found it first.'
      return 'That elevator only goes sideways, and that crate knows which way is up and refuses to use it. Pick TRANSFERRED, stamp the crate, then stamp the elevator.'
    }
    return 'Get in the elevator, sweetie. Take it, talk to it, whatever you do with elevators. Up you go.'
  },

  fourthWall(g) {
    const f = g.st.f
    if (f.m_fourth) {
      return g.say([
        'Inspector',
        'The title. Top of the sidebar. Click it and I climb. No permits, no dragons.',
      ])
    }
    g.say(
      'The Inspector turns and looks straight out of the screen.',
      [
        'Inspector',
        'Mountains are for people with permits. But have you seen the sidebar? It is taller than this mountain.',
      ],
      [
        'Inspector',
        'It has ledges. Those tool buttons. And at the very top, a summit: the title. Form 7B.',
      ],
      [
        'Inspector',
        "Click the title and I'll climb it. No permits required. Cheating, obviously. Vertical cheating.",
      ],
      () => {
        f.m_fourth = true
      },
    )
  },

  // Clicking the title on the mountain, once suggested, climbs the sidebar.
  titleCheat(g) {
    const f = g.st.f
    if (g.st.scene !== 'mount' || !f.m_fourth || f.m_solved) return false
    g.say(['Inspector', 'The summit! Hold my clipboard.'], () =>
      g.climbSidebar(() => finishCheat(g)),
    )
    return true
  },

  cheat(g) {
    g.look('Mountains. Sidebars. One of them has no dragons. Click the title.')
  },

  endings: {
    normal: {
      stamp: 'SUMMITTED',
      title: 'Incident 7704 closed',
      text: 'The permits went round and round until they went up. At the summit, the master index lists Form 7B under FACILITIES, ROOM 7, CUBICLE B. The Inspector has a terrible suspicion.',
    },
    cheat: {
      stamp: 'CLIMBED THE SIDEBAR',
      title: 'Incident 7704 closed. Vertically.',
      text: 'You climbed the sidebar instead of the mountain. No permits required. The dragon has filed a complaint, the Queen of Pigeons has danced one, and Form 7B is filed under FACILITIES, ROOM 7, CUBICLE B.',
    },
  },
}
