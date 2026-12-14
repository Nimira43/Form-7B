// Mount Bureaucracy (Incident 7704). A mountain of filing cabinets.
// Puzzle chain:
//   1. Gwendolyn, Head of Human Resources (a dragon): permits are circular. Only Royal Assent
//      and a reference from a previous employer will break the loop.
//   2. The Queen of Pigeons, on holiday, speaks only in interpretive dance. Dance it back: Royal Assent.
//   3. Colin, back at the office, writes a perfectly normal reference.
//   4. With both, HR issues a Climbing Permit.
//   5. The elevator only travels sideways: TRANSFERRED the this-way-up-ness from an upside-down crate.
//   6. Ride to the summit, where the master index lists Form 7B: FACILITIES, ROOM 7, CUBICLE B.
import { INK } from '../../engine/render.js'
import { drawPlayer } from '../../engine/player.js'
import { T } from '../transfer.js'

const SUMMIT = [826, 96]
const CABIN_SIDE = [650, 286]
const CABIN_BASE = [664, 392]

// ---------- the dance ----------
const MOVES = {
  flap: 'Flap your arms',
  bob: 'Bob your head',
  strut: 'Strut sideways',
  spin: 'Spin round',
  coo: 'Coo',
}
const MOVE_IDS = Object.keys(MOVES)
const SHOUT = { flap: 'FLAP!', bob: 'BOB!', strut: 'STRUT!', spin: 'SPIN!', coo: 'COO!' }

function startDance(g, round) {
  const n = round === 0 ? 3 : 4
  const seq = []
  while (seq.length < n) {
    const m = MOVE_IDS[Math.floor(Math.random() * MOVE_IDS.length)]
    if (m !== seq[seq.length - 1]) seq.push(m)
  }
  g.anim.dance = { seq, round, t0: performance.now(), step: round === 0 ? 1000 : 800 }
  g.anim.lastDance = seq
  g.anim.block = true
}

function askStep(g, seq, i, round) {
  g.choices(
    MOVE_IDS.map((m) => [
      `${i + 1}. ${MOVES[m]}`,
      () => {
        if (m !== seq[i]) {
          g.sfx('lose')
          return g.say('You perform it with total commitment. It is the wrong move.', [
            'Lord Bartholomew',
            'Her Majesty is not amused. You may try again once she has finished being not amused.',
          ])
        }
        if (i + 1 < seq.length) return askStep(g, seq, i + 1, round)
        g.sfx('win')
        if (round === 0) {
          return g.say(
            'The Queen of Pigeons tilts her head. Then she stands, and begins again. Faster. With an extra move.',
            () => startDance(g, 1),
          )
        }
        g.st.f.m_danced = true
        g.say(
          'The Queen of Pigeons is visibly moved. She dances something short and gracious.',
          [
            'Lord Bartholomew',
            'Her Majesty grants you Royal Assent. She also says your strutting is "adequate for a vegetable".',
          ],
          'A courtier pigeon leaves a small, official deposit on your beanie.',
          ['Lord Bartholomew', "For luck. It's how Her Majesty signs things in Birmingham."],
          () => g.give('assent'),
        )
      },
    ]),
  )
}

const QUEEN_TALK = (g) => {
  if (g.st.f.m_danced) {
    return g.say('The Queen of Pigeons performs a short dance.', [
      'Lord Bartholomew',
      'Her Majesty says the weather here is nearly as good as on the window ledges of Birmingham City Council. Nearly.',
    ])
  }
  g.say(
    ['Lord Bartholomew', 'Silence! Her Majesty the Queen of Pigeons will now speak.'],
    [
      'Lord Bartholomew',
      'She speaks only in interpretive dance. To petition her, you must dance it back. Exactly. In order.',
    ],
    () => startDance(g, 0),
  )
}

// ---------- HR ----------
const GWEN = {
  intro: [['Gwendolyn', "Human Resources. I'm Gwendolyn. I'm a dragon. Don't make it weird."]],
  options: [
    {
      text: 'I need to climb the mountain.',
      lines: (g) => {
        g.st.f.m_met = true
        return [
          [
            'Gwendolyn',
            "You'll need a Climbing Permit. To apply for a Climbing Permit, you need a Permit to Apply.",
          ],
          ['Gwendolyn', 'And to get a Permit to Apply, you need a Climbing Permit.'],
          ['Inspector', "That's circular."],
          [
            'Gwendolyn',
            "It's a mountain, dear. Everything here goes round and round until it goes up.",
          ],
        ]
      },
    },
    {
      text: 'Is there any way round it?',
      when: (g) => g.st.f.m_met && !g.has('climbpermit') && !g.st.f.m_permit,
      lines: [
        [
          'Gwendolyn',
          'Royal Assent overrides everything. But the Queen only speaks in dance, and she is on holiday.',
        ],
        [
          'Gwendolyn',
          "Also I'll need a reference from a previous employer. I'm HR. I always want a reference.",
        ],
      ],
    },
    {
      text: 'Why is a dragon in charge of HR?',
      lines: [
        ['Gwendolyn', 'Who else would you trust to fire people?'],
        'A small puff of smoke escapes her nostrils. She seems pleased with that one.',
      ],
    },
    {
      text: 'Goodbye.',
      end: true,
      lines: [['Gwendolyn', 'Mind how you go. Mind the forms. They are flammable. So am I.']],
    },
  ],
}

function issuePermit(g) {
  const f = g.st.f
  if (!(f.m_assentGiven && f.m_refGiven)) return
  f.m_permit = true
  g.say(
    ['Gwendolyn', 'Royal Assent AND a reference. Well. I suppose that breaks the circle.'],
    'She stamps a form, breathes on it gently to dry the ink, and hands it over, slightly singed.',
    () => g.give('climbpermit'),
  )
}

// ---------- the summit ----------
function solve(g) {
  g.st.f.m_solved = true
  g.say(
    'The elevator creaks up the mountain of filing cabinets and stops at the very top. A small hut: the Summit Permit Office.',
    ['Summit Goat', 'Climbing Permit? Lovely. Stamped VOID. You are already at the top.'],
    ['Inspector', "While I'm here. The Holy Form 7B. Where is it filed?"],
    ['Summit Goat', 'Master index. Everything is in the master index. Let me see. Form 7B...'],
    ['Summit Goat', 'Filed under FACILITIES. Location: ROOM 7. CUBICLE B.'],
    ['Inspector', 'Room 7... Cubicle B. Form 7B. Oh. Oh no.'],
    () => {
      g.give('slip')
      g.end()
    },
  )
}

export function finishCheat(g) {
  const st = g.st
  const f = st.f
  g.say(
    'The Inspector climbs the sidebar, ledge by ledge, button by button, all the way up to the title. No permits. No dragons. Just buttons.',
    'At the top, a note has been left for whoever got here: the master index entry for Form 7B.',
    () => {
      Object.assign(f, {
        m_met: true,
        m_danced: true,
        m_assentGiven: true,
        m_refGiven: true,
        m_permit: true,
        m_upright: true,
        m_solved: true,
        m_cheated: true,
      })
      g.give('slip')
      g.say(['Inspector', 'FACILITIES. ROOM 7. CUBICLE B. Hm. I should never have looked.'], () => {
        g.endClimb()
        g.end('cheat')
      })
    },
  )
}

function ride(g) {
  const f = g.st.f
  if (!f.m_upright) {
    return g.say(['Elevator', 'THIS ELEVATOR TRAVELS SIDEWAYS ONLY. THE SUMMIT IS UP. GOOD DAY.'])
  }
  if (!g.has('climbpermit'))
    return g.say(
      ['Elevator', 'GOING UP. PERMIT, PLEASE.'],
      ['Inspector', "I'll need that Climbing Permit."],
    )
  g.say(['Elevator', 'GOING UP. PERMIT ACCEPTED. MIND THE CABINETS.'], () => {
    g.drop('climbpermit')
    g.anim.ascend = performance.now()
    g.anim.block = true
    g.anim.hidePlayer = true
  })
}

// ---------- drawing helpers ----------
function pigeon(d, x, y, s, opts = {}) {
  const { ctx } = d
  d.piv(x, y, opts.rot || 0, () => {
    ctx.save()
    ctx.scale(s * (opts.face || 1), s)
    const wing = opts.wing || 0
    d.cut(d.E(0, -26, 24, 20), '#9aa3b5')
    d.piv(-6, -32, -0.4 - wing, () => d.cut(d.E(-12, 0, 16, 8), '#7f889a', 2))
    d.cut(d.E(4, -14, opts.puff ? 22 : 16, opts.puff ? 16 : 12), '#b88fc9', 2)
    d.cut(d.E(16, -48 + (opts.bob || 0), 10, 10), '#9aa3b5', 2)
    d.cut(
      d.P(24, -50 + (opts.bob || 0), 34, -47 + (opts.bob || 0), 24, -44 + (opts.bob || 0)),
      '#ffb347',
      1.5,
    )
    ctx.fillStyle = '#ff6b2b'
    ctx.beginPath()
    ctx.arc(19, -50 + (opts.bob || 0), 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#d65a5a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-4, -8)
    ctx.lineTo(-6, 0)
    ctx.moveTo(6, -8)
    ctx.lineTo(8, 0)
    ctx.stroke()
    if (opts.crown)
      d.cut(
        d.P(
          9,
          -58 + (opts.bob || 0),
          9,
          -66 + (opts.bob || 0),
          13,
          -61 + (opts.bob || 0),
          17,
          -68 + (opts.bob || 0),
          21,
          -61 + (opts.bob || 0),
          25,
          -66 + (opts.bob || 0),
          25,
          -58 + (opts.bob || 0),
        ),
        '#ffd23f',
        1.5,
      )
    if (opts.shades) d.cut(d.R(12, -53 + (opts.bob || 0), 14, 5), INK, 1)
    if (opts.monocle) {
      ctx.strokeStyle = '#d6b84a'
      ctx.beginPath()
      ctx.arc(20, -50, 5, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  })
}

export default {
  id: 'mount',
  name: 'Mount Bureaucracy',
  walk: [
    [20, 446],
    [940, 446],
    [952, 532],
    [8, 532],
  ],
  depth: [440, 530, 0.9, 1.05],
  web: 'tl',
  music: 'mount',
  cameoSpot: [520, 488],
  entries: { start: [120, 482], office: [120, 482] },
  eyes: [
    [372, 300],
    [396, 300],
    [560, 360],
    [580, 360],
    [820, 120],
    [840, 120],
  ],

  onEnter(g) {
    if (g.st.f.m_been) return
    g.st.f.m_been = true
    g.say(
      'The lift goes sideways for a very long time and opens at the foot of Mount Bureaucracy: a mountain of filing cabinets, snow-capped with unread memos.',
      [
        'Inspector',
        'A summit, a dragon at a desk, and pigeons on holiday. And a sign saying PERMIT REQUIRED TO APPLY FOR PERMIT.',
      ],
    )
  },

  tick(g, now) {
    const a = g.anim
    if (a.dance) {
      const dn = a.dance
      if (now - dn.t0 > dn.seq.length * dn.step + 500) {
        a.dance = null
        a.block = false
        g.say(['Lord Bartholomew', 'Now dance it back. Move by move.'], () =>
          askStep(g, dn.seq, 0, dn.round),
        )
      }
    }
    if (a.ascend && now - a.ascend > 3600) {
      a.ascend = null
      a.block = false
      a.hidePlayer = false
      solve(g)
    }
  },

  objects: [
    {
      id: 'mountain',
      name: 'Mount Bureaucracy',
      the: 'the mountain',
      r: [420, 60, 540, 330],
      at: [700, 458],
      on: {
        inspect:
          'A mountain of filing cabinets, capped with unread memos. Every drawer is labelled MISCELLANEOUS.',
        take: 'You open one drawer. It contains another mountain, slightly smaller. You close it.',
        talk: 'You shout up the mountain. It files your shout under MISCELLANEOUS.',
      },
    },
    {
      id: 'liftM',
      name: 'Lift back to the office',
      the: 'the lift',
      exit: 'office',
      r: [26, 262, 72, 180],
      at: [80, 458],
      on: {
        inspect:
          'The Department lift, parked at the foot of a mountain. It looks up nervously. It only knows sideways.',
      },
    },
    {
      id: 'sign',
      name: 'Sign',
      r: [510, 300, 110, 70],
      at: [560, 458],
      on: {
        inspect: 'PERMIT REQUIRED TO APPLY FOR PERMIT. Underneath, in smaller letters: SEE ABOVE.',
        stamp: {
          DENIED: 'You deny the sign. The sign has seen worse. It was put up by HR.',
          PENDING: 'The sign is now pending. It still says the same thing, but more slowly.',
        },
      },
    },
    {
      id: 'crate',
      name: 'Crate (THIS WAY UP)',
      the: 'the crate',
      r: [560, 382, 72, 54],
      at: [596, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_up
              ? 'A crate with no way up any more. It is lying down, relieved.'
              : 'A crate labelled THIS WAY UP, sitting upside down. It knows exactly which way is up. It just does not care.',
          ),
        take: "It's heavy, and it is full of other people's up.",
        stamp: {
          TRANSFERRED: T({
            gives: 'up',
            lift: 'You stamp the crate TRANSFERRED. Its this-way-up-ness peels off, arrows and all, and clings to your stamp.',
            back: 'You give the crate back its this-way-up-ness. It goes on ignoring it.',
            empty: 'The elevator has its up now. The crate has made peace with lying down.',
          }),
        },
      },
    },
    {
      id: 'elevator',
      name: 'Sideways elevator',
      the: 'the elevator',
      voice: 'Elevator',
      speak: [650, 220],
      color: '#ffe14d',
      vis: (g) => !g.anim.ascend,
      r: [604, 236, 104, 190],
      at: [664, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.m_upright
              ? 'The elevator, now travelling up. It looks dizzy. It has never been anywhere vertical before.'
              : 'A cable car with a sign: THIS LIFT TRAVELS SIDEWAYS ONLY. The summit is, regrettably, up.',
          ),
        take: ride,
        talk: ride,
        stamp: {
          TRANSFERRED: T({
            accepts: {
              up: (g) => {
                g.st.f.m_upright = true
                g.sfx('creak')
                g.say(
                  'The this-way-up-ness slides off your stamp onto the elevator. The cable twangs, swings round, and points straight up the mountain.',
                  ['Elevator', 'THIS ELEVATOR NOW TRAVELS UP. SIDEWAYS IS FURIOUS.'],
                )
              },
            },
          }),
          PENDING: (g) => g.say(['Elevator', 'SERVICE PENDING. IT ALREADY WAS.']),
          DENIED: (g) => g.say(['Elevator', 'DENIAL NOTED. STILL SIDEWAYS.']),
        },
      },
    },
    {
      id: 'gwen',
      name: 'Gwendolyn, Head of Human Resources',
      the: 'Gwendolyn',
      voice: 'Gwendolyn',
      speak: [396, 236],
      color: '#9ef0a8',
      r: [320, 250, 150, 190],
      at: [400, 462],
      on: {
        inspect:
          'Gwendolyn, Head of Human Resources. A dragon behind a desk marked HUMAN RESOURCES. Her in-tray is slightly on fire.',
        talk: (g) => g.tree(GWEN),
        take: (g) => g.say(['Gwendolyn', 'Touch the desk and you are fired. Literally.']),
        tea: (g) =>
          g.say(
            ['Gwendolyn', 'Ooh. Hold on.'],
            'She breathes on the tea. It is now very hot tea.',
            ['Gwendolyn', 'Lovely.'],
          ),
        stamp: {
          APPROVED: (g) =>
            g.say(
              ['Gwendolyn', "You can't approve HR, dear. HR approves you."],
              'A small warning puff of fire.',
            ),
          DENIED: (g) =>
            g.say('Gwendolyn breathes on the stamp mark until it is ash.', [
              'Gwendolyn',
              'Try that again and I will file you.',
            ]),
          PENDING: (g) => g.say(['Gwendolyn', 'Pending? Dear, I invented pending.']),
          TRANSFERRED: (g) =>
            g.say([
              'Gwendolyn',
              'The last person who transferred anything onto me is now a small pile of ash. Filed correctly, though.',
            ]),
        },
        item: {
          assent: (g) => {
            g.drop('assent')
            g.st.f.m_assentGiven = true
            g.say([
              'Gwendolyn',
              "Royal Assent. With a pigeon's seal. Well, that is the Permit to Apply sorted.",
            ])
            if (!g.st.f.m_refGiven)
              g.say(['Gwendolyn', 'Now. Your reference from a previous employer, please.'])
            issuePermit(g)
          },
          reference: (g) => {
            g.drop('reference')
            g.st.f.m_refGiven = true
            g.say('Gwendolyn reads the reference.', [
              'Gwendolyn',
              '"Perfectly normal. Signed, Colin (also normal)." That is the most suspicious reference I have ever read. Accepted.',
            ])
            if (!g.st.f.m_assentGiven)
              g.say(['Gwendolyn', 'But nothing moves without Royal Assent, dear.'])
            issuePermit(g)
          },
          report7704: (g) =>
            g.say([
              'Gwendolyn',
              'That is a report, not a permit. Different flammability entirely.',
            ]),
        },
      },
    },
    {
      id: 'queen',
      name: 'The Queen of Pigeons',
      the: 'the Queen',
      r: [110, 330, 120, 112],
      at: [310, 466],
      on: {
        inspect:
          'The Queen of Pigeons, on holiday. Crown, sunglasses, deckchair. She rules an empire of judgemental birds and communicates only by interpretive dance.',
        talk: QUEEN_TALK,
        take: (g) =>
          g.say(
            'Two courtier pigeons step between you and the Queen and look at you with enormous disappointment.',
          ),
        tea: (g) =>
          g.say('The Queen dances briefly.', [
            'Lord Bartholomew',
            'Her Majesty takes her tea with crumbs.',
          ]),
        stamp: {
          APPROVED: (g) =>
            g.say('The Queen performs a small dance of tolerance.', [
              'Lord Bartholomew',
              'Her Majesty does not require your approval. She requires crumbs.',
            ]),
          DENIED: (g) =>
            g.say(
              'The Queen performs a dance of such contempt that a nearby cabinet drawer closes by itself.',
            ),
        },
      },
    },
    {
      id: 'bartholomew',
      name: 'Lord Bartholomew',
      voice: 'Lord Bartholomew',
      speak: [262, 300],
      color: '#d9c7ff',
      r: [238, 360, 50, 82],
      at: [262, 462],
      on: {
        inspect:
          "Lord Bartholomew, the Queen's courtier and interpreter. A pigeon with a monocle. He has the air of someone who has explained interpretive dance to a great many fools.",
        talk: (g) =>
          g.say(
            [
              'Lord Bartholomew',
              'Her Majesty is on holiday. Mount Bureaucracy is her favourite destination, after the Birmingham City Council office.',
            ],
            [
              'Lord Bartholomew',
              'The window ledges there are superb. And the people underneath them, very... receptive.',
            ],
          ),
      },
    },
  ],

  draw(d, now, g) {
    const { ctx } = d
    const f = g.st.f
    const a = g.anim

    const grad = ctx.createLinearGradient(0, 0, 0, 430)
    grad.addColorStop(0, '#5fb4ff')
    grad.addColorStop(1, '#dff3ff')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 540)

    // distant peaks
    d.cut(d.P(0, 420, 120, 250, 240, 360, 360, 220, 470, 420), '#9fb8d8')
    d.cut(d.P(100, 260, 120, 250, 140, 262, 128, 270), '#ffffff', 2)
    d.cut(d.P(340, 236, 360, 220, 380, 236, 364, 244), '#ffffff', 2)

    // Mount Bureaucracy: stacked filing cabinets
    const rows = 9
    for (let r = 0; r < rows; r++) {
      const y = 400 - r * 34
      const half = 260 - r * 26
      const cols = Math.max(1, Math.floor((half * 2) / 54))
      const w = (half * 2) / cols
      for (let c = 0; c < cols; c++) {
        const x = SUMMIT[0] - half + c * w
        const shade = (r + c) % 3
        d.cut(
          d.R(x, y, w - 2, 34),
          shade === 0 ? '#7d8a8f' : shade === 1 ? '#8e9b8a' : '#9a8f87',
          2,
        )
        ctx.fillStyle = 'rgba(27,20,16,.45)'
        ctx.fillRect(x + w / 2 - 8, y + 14, 16, 4)
      }
    }
    // snow cap of unread memos
    d.cut(
      d.P(SUMMIT[0] - 70, 128, SUMMIT[0] + 70, 128, SUMMIT[0] + 40, 104, SUMMIT[0] - 40, 104),
      '#ffffff',
      2,
    )
    // the Summit Permit Office
    d.cut(d.R(SUMMIT[0] - 26, 62, 52, 42), '#c96a3b')
    d.cut(d.P(SUMMIT[0] - 34, 64, SUMMIT[0] + 34, 64, SUMMIT[0], 40), '#8a3b22')
    d.cut(d.R(SUMMIT[0] - 10, 80, 20, 24), '#3b2a1a', 2)
    d.txt('SUMMIT PERMITS', SUMMIT[0], 56, 8, '#fff3c4')

    // alpine meadow
    d.cut(d.P(-10, 424, 970, 418, 970, 560, -10, 560), '#8fd47a')
    ctx.fillStyle = '#ffffff'
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % 960, 440 + ((i * 53) % 90), 3, 3)

    // the elevator: cable and cabin
    const upright = f.m_upright
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    if (upright) {
      ctx.moveTo(CABIN_BASE[0], CABIN_BASE[1] + 40)
      ctx.lineTo(SUMMIT[0], 104)
    } else {
      ctx.moveTo(480, CABIN_SIDE[1] - 46)
      ctx.lineTo(960, CABIN_SIDE[1] - 46)
    }
    ctx.stroke()
    let cab = upright ? CABIN_BASE : [CABIN_SIDE[0] + Math.sin(now / 900) * 30, CABIN_SIDE[1]]
    if (a.ascend) {
      const k = Math.min(1, (now - a.ascend) / 3400)
      cab = [
        CABIN_BASE[0] + (SUMMIT[0] - CABIN_BASE[0]) * k,
        CABIN_BASE[1] + (124 - CABIN_BASE[1]) * k,
      ]
    }
    ctx.beginPath()
    ctx.moveTo(cab[0], cab[1] - 46)
    ctx.lineTo(cab[0], cab[1] - 30)
    ctx.stroke()
    d.cut(d.R(cab[0] - 34, cab[1] - 30, 68, 56), '#d6202a')
    d.cut(d.R(cab[0] - 26, cab[1] - 22, 52, 24), '#c9ecff', 2)
    d.txt(upright ? 'UP' : 'SIDEWAYS', cab[0], cab[1] + 14, 9, '#fff3c4')
    if (a.ascend) drawPlayer(d, { x: cab[0], y: cab[1] + 2, path: [], face: 1 }, 0.3)

    // the sign
    ctx.strokeStyle = '#6b4320'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(565, 366)
    ctx.lineTo(565, 424)
    ctx.stroke()
    d.cut(d.R(510, 300, 110, 66), '#fff3c4')
    d.txt('PERMIT REQUIRED', 565, 318, 10, '#c21d2a', 'Abril Fatface')
    d.txt('TO APPLY', 565, 333, 10, '#c21d2a', 'Abril Fatface')
    d.txt('FOR PERMIT', 565, 348, 10, '#c21d2a', 'Abril Fatface')

    // the crate
    d.piv(596, 410, f.c_up ? -1.57 : 0, () => {
      d.cut(d.R(-34, -26, 68, 52), '#c49255')
      ctx.strokeStyle = 'rgba(80,40,10,.5)'
      ctx.lineWidth = 2
      ctx.strokeRect(-30, -22, 60, 44)
      if (!f.c_up) {
        d.txt('THIS WAY UP', 0, -12, 8, INK)
        ctx.fillStyle = INK
        for (const x of [-14, 14]) {
          ctx.beginPath()
          ctx.moveTo(x - 6, 0)
          ctx.lineTo(x + 6, 0)
          ctx.lineTo(x, 12)
          ctx.closePath()
          ctx.fill()
        }
      }
    })

    // Gwendolyn at her HR desk
    const puff = Math.floor(now / 700) % 4 === 0
    d.piv(396, 330, d.wob(1.2, 0.03), () => {
      d.cut(d.E(0, 10, 44, 40), '#3fae5a')
      d.cut(d.P(-34, -10, -50, -44, -20, -20), '#2f8a44', 2)
      d.cut(d.P(34, -10, 50, -44, 20, -20), '#2f8a44', 2)
      d.cut(d.E(0, -46, 30, 24), '#3fae5a')
      d.cut(d.E(22, -40, 18, 12), '#57c46e', 2)
      d.eye(-8, -54, 6)
      d.eye(10, -54, 6)
      ctx.strokeStyle = '#ffd23f'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(-8, -54, 9, 0, Math.PI * 2)
      ctx.arc(10, -54, 9, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = INK
      ctx.fillRect(30, -42, 3, 3)
      if (puff) {
        d.cut(d.E(52, -46, 10, 7), '#ff8a1e', 1.5)
        d.cut(d.E(64, -52, 6, 5), '#ffd23f', 1.5)
      }
    })
    d.cut(d.R(330, 360, 132, 64), '#8a5a2b')
    d.cut(d.R(344, 372, 104, 18), '#fff3c4', 2)
    d.txt('HUMAN RESOURCES', 396, 381, 10, '#c21d2a', 'Abril Fatface')
    d.cut(d.P(428, 358, 456, 358, 452, 346, 432, 346), '#c9c9d6', 2)
    if (puff) d.cut(d.E(442, 340, 6, 8), '#ff8a1e', 1.5)

    // the Queen of Pigeons in her deckchair, and Lord Bartholomew
    ctx.strokeStyle = '#6b4320'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(126, 440)
    ctx.lineTo(206, 380)
    ctx.moveTo(206, 440)
    ctx.lineTo(150, 392)
    ctx.stroke()
    d.cut(d.P(140, 400, 206, 372, 222, 416, 156, 440), '#ff6b9d')
    for (let i = 0; i < 3; i++)
      d.cut(
        d.P(
          146 + i * 22,
          398 - i * 9,
          160 + i * 22,
          392 - i * 9,
          176 + i * 22,
          434 - i * 9,
          162 + i * 22,
          438 - i * 9,
        ),
        '#ffffff',
        1,
      )
    let qopts = { crown: true, shades: true }
    let qx = 178
    let qy = 412
    let label = null
    if (a.dance) {
      const dn = a.dance
      const idx = Math.floor((now - dn.t0) / dn.step)
      const m = dn.seq[idx]
      const ph = ((now - dn.t0) % dn.step) / dn.step
      if (m) {
        label = `${idx + 1}. ${SHOUT[m]}`
        qy = 400
        if (m === 'flap') qopts.wing = Math.abs(Math.sin(ph * Math.PI * 4)) * 1.4
        if (m === 'bob') qopts.bob = Math.abs(Math.sin(ph * Math.PI * 4)) * 10
        if (m === 'strut') qx += Math.sin(ph * Math.PI * 2) * 26
        if (m === 'spin') qopts.rot = ph * Math.PI * 2
        if (m === 'coo') qopts.puff = true
      }
    }
    pigeon(d, qx, qy, 1.3, qopts)
    if (label) {
      ctx.save()
      ctx.font = "30px 'Abril Fatface', serif"
      ctx.textAlign = 'center'
      ctx.lineWidth = 6
      ctx.strokeStyle = INK
      ctx.strokeText(label, 180, 236)
      ctx.fillStyle = '#ffd23f'
      ctx.fillText(label, 180, 236)
      ctx.restore()
      if (label.includes('COO')) d.txt('♪', 220, 320, 22, INK)
    }
    pigeon(d, 262, 440, 0.9, { monocle: true, face: -1 })

    // lift door
    d.cut(d.R(30, 266, 64, 170), '#5a4a8a')
    d.cut(d.R(40, 280, 44, 156), '#c9b8ff')
    d.txt('DEPT.', 62, 273, 11, '#ffd23f')
  },
}
