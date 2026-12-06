// The City of Forgotten Ideas (Incident 5502). Every abandoned idea ends up here.
// Puzzle: get the TRANSFERRED stamp from Professor Sandwich (bribery backfires, blackmail works),
// then move properties between unfinished inventions:
//   the lightbulb's glow -> the solar-powered cave
//   the square bananas' flavour -> the edible socks
//   the mannequin's reversible elbows -> the door that opens only from the inside
import { INK } from '../../engine/render.js'

const PROPS = { glow: 'the glow', flavour: 'the banana flavour', reverse: 'the reversibility' }
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function setHold(g, p) {
  g.st.f.c_hold = p || null
  g.st.stampNotes = g.st.stampNotes || {}
  if (p) g.st.stampNotes.TRANSFERRED = 'holding ' + PROPS[p].replace('the ', '')
  else delete g.st.stampNotes.TRANSFERRED
}

// Builds a TRANSFERRED stamp handler. A stamp holds one property at a time.
// gives: the property this object can give up. accepts: properties it will take (return false to refuse).
function T({ gives, lift, back, empty, accepts = {}, refuse = {} }) {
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

const PROF = {
  intro: [
    [
      'Professor Sandwich',
      'Ah! A visitor! Professor Sandwich, genius inventor. Also a sandwich. Neither explains the other.',
    ],
  ],
  options: [
    {
      text: 'What is this place?',
      lines: [
        [
          'Professor Sandwich',
          'The City of Forgotten Ideas, dear boy. Every idea anyone ever abandoned ends up here. Square bananas. Edible socks. Reversible elbows. A solar-powered cave. Nobody finishes anything.',
        ],
      ],
    },
    {
      text: "What's wrong with the door?",
      lines: [
        [
          'Professor Sandwich',
          'The Door of Unfinished Thoughts. It wants two thoughts finished before it will even consider opening. And it only opens from the inside. Bureaucratic little door.',
        ],
      ],
    },
    {
      text: 'Can I borrow a stamp?',
      when: (g) => !g.st.stamps.includes('TRANSFERRED'),
      lines: (g) => {
        g.st.f.c_met = true
        return [
          [
            'Professor Sandwich',
            'You mean my TRANSFERRED stamp? My finest invention. It lifts a property off one thing and puts it on another. Never finished the paperwork, so here it lives.',
          ],
          ['Professor Sandwich', 'And no. You may not have it.'],
        ]
      },
    },
    {
      text: 'Is that a hat?',
      lines: [
        [
          'Professor Sandwich',
          'It is my TOP SLICE, Inspector, and I will thank you not to stare at it.',
        ],
        'The top slice wobbles nervously.',
      ],
    },
    { text: 'Goodbye.', end: true, lines: [['Professor Sandwich', 'Toodle-oo! Mind the socks.']] },
  ],
}

function bribe(g, what) {
  g.st.f.c_met = true
  g.st.f.c_bribe = (g.st.f.c_bribe || 0) + 1
  if (g.st.f.c_bribe === 1) {
    return g.say(
      ['Professor Sandwich', `${what}? A bribe! How civilised. That covers my consideration fee.`],
      [
        'Professor Sandwich',
        "The stamp itself is extra. I'd need something much bigger. Something the size of a regret.",
      ],
      ['Inspector', 'This is going nowhere. I need leverage, not generosity.'],
    )
  }
  g.say(
    [
      'Professor Sandwich',
      'Lovely. That covers the fee for considering the fee. The stamp is still extra.',
    ],
    ['Inspector', 'Bribery is clearly a bottomless sandwich. I need dirt on him.'],
  )
}

// Self-Doubt sits on the newspapers. Out-argue it with comebacks overheard in the City.
const DOUBT = {
  who: 'Self-Doubt',
  intro: [
    ['Self-Doubt', "Oh. You want a newspaper? Are you sure? Really sure? Let's talk about it."],
  ],
  jabs: [
    {
      line: "What if it's the wrong newspaper? What if ALL newspapers are wrong?",
      answer: 'noWrong',
      hit: "No wrong ideas? But that's... that's annoyingly positive.",
    },
    {
      line: "Everyone will laugh at you. You're a stick of celery in a hat.",
      answer: 'beanie',
      hit: 'It... it is a very nice beanie. Ugh.',
    },
    {
      line: "You'll never finish anything. Nobody here ever does.",
      answer: 'inside',
      hit: 'Round the INSIDE? Nobody ever goes round the inside!',
    },
  ],
  mock: [
    "Is that it? I've had more confidence from a damp biscuit.",
    'Hmm. Are you sure that is what you meant to say?',
    "Even you don't believe that.",
  ],
  win: (g) => {
    g.st.f.c_doubt = true
    g.say(
      'Self-Doubt shrinks to the size of a pea, mutters "fine", and drifts off to bother someone else.',
      () => {
        g.give('newspaper')
        g.say("You take a copy of Yesterday's News. The front page has a photograph on it.")
      },
    )
  },
  lose: (g, score, total) => {
    g.say(`Self-Doubt wins the argument, ${total - score} to ${score}. It looks slightly bigger.`, [
      'Inspector',
      'I need better comebacks. People round here keep saying useful things. I should listen.',
    ])
  },
}
const DOUBT_MISSES = {
  latin: "Carpe... diem? That's not an argument, that's a fish.",
  normal: "Normal? You're a VEGETABLE.",
  diva: "Stealing a spider's lines? Bold. Wrong, but bold.",
  triplicate: 'Three copies of a bad answer is still a bad answer.',
}
DOUBT.jabs.forEach((j) => {
  j.miss = DOUBT_MISSES
})

function solve(g) {
  g.st.f.c_solved = true
  g.sfx('creak')
  g.say(
    'The reversibility leaps off your stamp onto the door. The door turns itself inside out, so the inside is now facing you, and it swings open.',
    ['Door', "Oh. Well. That's never happened before."],
    'Inside, every unfinished thought in the City finishes at once, with a noise like a sigh of relief.',
    ['Professor Sandwich', 'Good heavens. Somebody finished something.'],
    'A small thought drifts out of the doorway and settles in your pocket dimension.',
    () => {
      g.give('memory')
      g.say(
        ['Inspector', "Half a memory of Form 7B. Something to do with... plumbing? No. It's gone."],
        () => g.end(),
      )
    },
  )
}

// floating unfinished thoughts (scenery, not saved)
const THOUGHTS = [
  'What if...',
  'Note to self:',
  'A hat, but for...',
  'Imagine if...',
  'Remind me to...',
  'Edible... no.',
  'Like a bicycle, but sad',
  'Ooh! Wait. No.',
]
const floaters = THOUGHTS.map((t, i) => ({
  t,
  x: 60 + i * 115,
  y: 120 + ((i * 53) % 220),
  v: 0.008 + (i % 3) * 0.004,
}))

function drawProf(d, g) {
  const { ctx } = d
  const has = g.st.stamps.includes('TRANSFERRED')
  ctx.save()
  ctx.translate(290, 448)
  ctx.scale(1.45, 1.45)
  // legs
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-14, -22)
  ctx.lineTo(-16, 0)
  ctx.moveTo(14, -22)
  ctx.lineTo(16, 0)
  ctx.stroke()
  d.cut(d.E(-19, 0, 8, 3.5), INK, 2)
  d.cut(d.E(19, 0, 8, 3.5), INK, 2)
  // arms, one holding the stamp until it's yours
  d.piv(-42, -50, -0.6 + d.wob(2, 0.1), () => {
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-14, 18)
    ctx.stroke()
  })
  d.piv(42, -50, 0.5 + d.wob(2, 0.12, 1), () => {
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(14, 16)
    ctx.stroke()
    if (!has) {
      d.cut(d.R(8, 14, 14, 8), '#7a4a1e', 1.5)
      d.cut(d.R(5, 22, 20, 6), '#d6202a', 1.5)
    }
  })
  // bottom slice
  d.cut(d.R(-42, -40, 84, 18), '#e8c27a')
  ctx.strokeStyle = '#b5813f'
  ctx.lineWidth = 3
  ctx.strokeRect(-40, -38, 80, 14)
  // fillings: lettuce, tomato, cheese
  d.cut(
    () => {
      ctx.beginPath()
      ctx.moveTo(-46, -40)
      for (let x = -46; x <= 46; x += 8) ctx.quadraticCurveTo(x + 4, -48, x + 8, -40)
      ctx.lineTo(46, -46)
      ctx.lineTo(-46, -46)
      ctx.closePath()
    },
    '#6fcf4a',
    2,
  )
  d.cut(d.R(-40, -60, 80, 14), '#e5443a', 2)
  d.cut(d.P(-44, -74, 44, -74, 40, -60, 20, -60, 14, -52, 8, -60, -40, -60), '#ffd23f', 2)
  // face on the filling, with spectacles
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(-10, -66, 6, 0, Math.PI * 2)
  ctx.moveTo(16, -66)
  ctx.arc(10, -66, 6, 0, Math.PI * 2)
  ctx.moveTo(-4, -66)
  ctx.lineTo(4, -66)
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.fillRect(-11, -67, 3, 3)
  ctx.fillRect(9, -67, 3, 3)
  ctx.beginPath()
  ctx.moveTo(-6, -54)
  ctx.quadraticCurveTo(0, -51, 6, -54)
  ctx.stroke()
  // the top slice, worn like a hat at a suspicious angle
  d.piv(0, -82, -0.12 + d.wob(1.8, 0.05), () => {
    d.cut(d.R(-44, -10, 88, 18), '#e8c27a')
    ctx.strokeStyle = '#b5813f'
    ctx.lineWidth = 3
    ctx.strokeRect(-42, -8, 84, 14)
  })
  ctx.restore()
}

export default {
  id: 'city',
  name: 'City of Forgotten Ideas',
  walk: [
    [20, 446],
    [940, 446],
    [952, 532],
    [8, 532],
  ],
  depth: [440, 530, 0.9, 1.05],
  web: 'tl',
  music: 'city',
  cameoSpot: [480, 486],
  entries: { start: [120, 482], office: [120, 482] },
  eyes: [
    [384, 262],
    [408, 262],
    [655, 300],
    [679, 300],
    [838, 330],
    [862, 330],
  ],

  onEnter(g) {
    if (g.st.f.c_been) return
    g.st.f.c_been = true
    g.say(
      'The lift travels sideways for a while, forgets where it was going, then remembers. The City of Forgotten Ideas.',
      [
        'Inspector',
        "Square bananas. Edible socks. A cave with a solar panel. And a door covered in thought bubbles. Nobody's finished anything here.",
      ],
    )
  },

  objects: [
    {
      id: 'liftC',
      name: 'Lift back to the office',
      the: 'the lift',
      exit: 'office',
      r: [30, 250, 74, 178],
      at: [86, 458],
      on: {
        inspect: 'The Department lift, parked in a city of abandoned ideas. It fits right in.',
      },
    },
    {
      id: 'newsstand',
      name: "Yesterday's News stand",
      the: 'the newsstand',
      r: [118, 282, 104, 148],
      at: [170, 458],
      on: {
        inspect: "Yesterday's News. Free, because nobody remembers what it said.",
        talk: "The newsstand has nothing new to say. That's rather its point.",
        take: (g) => {
          if (g.has('newspaper'))
            return g.look('I already have one. Reading two copies would be remembering.')
          if (g.st.stamps.includes('TRANSFERRED'))
            return g.look("I don't need yesterday's news any more. Nobody does.")
          if (!g.st.f.c_doubt) return g.debate(DOUBT)
          g.give('newspaper')
          g.say("You take a copy of Yesterday's News. The front page has a photograph on it.")
        },
      },
    },
    {
      id: 'doubt',
      name: 'Self-Doubt',
      voice: 'Self-Doubt',
      speak: [170, 250],
      color: '#c9c9d6',
      vis: (g) => !g.st.f.c_doubt && !g.st.stamps.includes('TRANSFERRED'),
      r: [138, 270, 64, 56],
      at: [170, 458],
      on: {
        inspect:
          "Self-Doubt. A small grey cloud of uncertainty sitting on the newspapers. It keeps asking if I'm sure.",
        talk: (g) => g.debate(DOUBT),
        take: (g) => g.debate(DOUBT),
        tea: (g) => g.say(['Self-Doubt', "Tea? Is it the right tea? What if it isn't?"]),
        stamp: {
          DENIED: (g) =>
            g.say('You stamp Self-Doubt DENIED.', [
              'Self-Doubt',
              "Are you sure you're allowed to do that?",
            ]),
          APPROVED: (g) => g.say(['Self-Doubt', "Approved? Me? Oh no. Now I'm doubting that too."]),
        },
      },
    },
    {
      id: 'bulb',
      name: 'Lightbulb Moment',
      the: 'the lightbulb',
      voice: 'Lightbulb',
      speak: [396, 170],
      color: '#fff38a',
      r: [355, 195, 82, 215],
      at: [396, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_glow
              ? 'A lightbulb, dim. It has given its glow away and seems at peace with it.'
              : 'A Lightbulb Moment. It had a brilliant idea once, then forgot what it was. Still glowing about it.',
          ),
        talk: (g) => {
          g.sfx('ding')
          g.say(
            ['Lightbulb', g.st.f.c_glow ? '...ding?' : 'Ding! ...No. Gone again.'],
            ['Lightbulb', 'Never mind. There are no wrong ideas. Only forgotten ones.'],
            () => g.learn('noWrong'),
          )
        },
        take: "It's attached to the moment. You can't take a moment.",
        stamp: {
          TRANSFERRED: T({
            gives: 'glow',
            lift: 'You stamp the lightbulb TRANSFERRED. Its glow peels off like a sticker and clings to your stamp.',
            back: 'You give the glow back. The lightbulb lights up again, relieved.',
            empty: 'Its glow is in the cave now. Taking it back would be unkind to a cave.',
            refuse: {
              flavour:
                'A banana-flavoured lightbulb. A bright idea, but not this one. The flavour stays on your stamp.',
            },
          }),
        },
      },
    },
    {
      id: 'cave',
      name: 'Solar-powered cave',
      the: 'the cave',
      r: [445, 265, 152, 165],
      at: [520, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_cave
              ? 'A solar-powered cave that brings its own sun. Finished. Brilliant.'
              : 'A solar-powered cave. Sunlight never gets inside, so it has never worked. The worst idea here, and that includes the socks.',
          ),
        take: 'Pocketing a cave is how you end up in a smaller pocket.',
        stamp: {
          TRANSFERRED: T({
            accepts: {
              glow: (g) => {
                g.st.f.c_cave = true
                g.say(
                  'The glow slides off your stamp and into the cave. The cave lights up from inside, absolutely delighted.',
                  ['Inspector', 'A solar-powered cave that brings its own sun. Thought finished.'],
                  'One of the thought bubbles above the door lights up.',
                )
              },
            },
            refuse: {
              flavour: 'Caves draw the line at fruit. The flavour stays on your stamp.',
              reverse:
                'The cave considers becoming a hill instead, and declines. The reversibility stays on your stamp.',
            },
          }),
        },
      },
    },
    {
      id: 'door',
      name: 'Door of Unfinished Thoughts',
      the: 'the door',
      voice: 'Door',
      speak: [666, 120],
      color: '#d9ccff',
      r: [612, 140, 112, 288],
      at: [666, 460],
      on: {
        inspect: (g) => {
          const f = g.st.f
          if (f.c_solved)
            return g.look('The door is inside out and wide open. It still seems surprised.')
          const n = (f.c_cave ? 1 : 0) + (f.c_socks ? 1 : 0)
          g.look(
            `The Door of Unfinished Thoughts. ${n} of its 2 thought bubbles are lit. The sign says: OPENS ONLY FROM THE INSIDE.`,
          )
        },
        talk: (g) =>
          g.say(
            [
              'Door',
              g.st.f.c_solved
                ? "I'm open. Inside out, but open. Don't make a thing of it."
                : g.st.f.c_cave && g.st.f.c_socks
                  ? 'Two thoughts finished! Lovely. Now come round the inside. Nobody ever comes round the inside.'
                  : 'Finish two thoughts and I will consider it. Then come round the inside. Nobody ever comes round the inside.',
            ],
            ['Inspector', "Then I'll come round the inside."],
            ['Door', 'Ha! Good luck with that.'],
            () => g.learn('inside'),
          ),
        take: "It's a door. If I take it, where would it open?",
        stamp: {
          TRANSFERRED: T({
            accepts: {
              reverse: (g) => {
                if (!(g.st.f.c_cave && g.st.f.c_socks)) {
                  g.say(
                    'The door turns itself inside out, notices its thought bubbles are still empty, and turns back, embarrassed.',
                    'The reversibility is still on your stamp.',
                  )
                  return false
                }
                solve(g)
              },
            },
            refuse: {
              glow: 'The door glows for a moment, shows off a bit, then hands the glow back. It still only opens from the inside.',
              flavour:
                'A banana-flavoured door. The door is not amused. The flavour stays on your stamp.',
            },
          }),
        },
      },
    },
    {
      id: 'banana',
      name: 'Square bananas',
      r: [728, 355, 84, 78],
      at: [770, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_flavour
              ? 'Square bananas with no flavour at all. They still stack beautifully.'
              : 'Square bananas. They stack beautifully and taste wonderful. Nobody has ever managed to peel one.',
          ),
        take: "A square banana won't fit in my pocket dimension. Corners.",
        stamp: {
          TRANSFERRED: T({
            gives: 'flavour',
            lift: 'You stamp the bananas TRANSFERRED. Their flavour lifts off with a faint smell of banana, and sits on your stamp.',
            back: 'You give the bananas their flavour back. They look smug.',
            empty: "The socks have their flavour now. The bananas don't miss it. Much.",
            refuse: {
              glow: "Glow-in-the-dark square bananas. You'll be famous, but not today. The glow stays on your stamp.",
            },
          }),
        },
      },
    },
    {
      id: 'socks',
      name: 'Edible socks',
      the: 'the socks',
      r: [740, 200, 195, 80],
      at: [835, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_socks
              ? 'Banana-flavoured edible socks. Finished. Disgusting. But finished.'
              : 'Edible socks. A brilliant idea, ruined by tasting exactly like socks.',
          ),
        take: (g) =>
          g.look(
            g.st.f.c_socks
              ? "They're part of a finished thought now. I won't spoil it by eating one."
              : "I'm not taking a sock that tastes of feet. I have standards. Low ones, but standards.",
          ),
        stamp: {
          TRANSFERRED: T({
            accepts: {
              flavour: (g) => {
                g.st.f.c_socks = true
                g.say(
                  'The banana flavour drips off your stamp onto the socks. They now taste of banana.',
                  ['Inspector', 'Socks you can eat, if you absolutely must. Thought finished.'],
                  'The second thought bubble above the door lights up.',
                )
              },
            },
            refuse: {
              glow: 'Glowing socks. Easy to find in the dark, but they still taste of feet. The glow stays on your stamp.',
              reverse:
                'Reversible socks? Socks are always reversible. The reversibility stays on your stamp.',
            },
          }),
        },
      },
    },
    {
      id: 'mannequin',
      name: 'Reversible elbows',
      the: 'the mannequin',
      r: [818, 290, 64, 150],
      at: [848, 462],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_reverse
              ? 'A mannequin whose elbows now only bend the normal way. It seems relieved.'
              : 'A mannequin demonstrating reversible elbows. It can scratch its own back, and nothing else.',
          ),
        take: 'It would follow me home. With those elbows.',
        stamp: {
          TRANSFERRED: T({
            gives: 'reverse',
            lift: 'You stamp the mannequin TRANSFERRED. The reversibility drains out of its elbows and onto your stamp. Its arms flop the normal way.',
            back: 'You give the mannequin its reversibility back. Its elbows bend the wrong way again, happily.',
            empty:
              'Its reversibility went into the door. It has normal elbows now and is trying to get used to them.',
          }),
        },
      },
    },
    {
      id: 'skip',
      name: 'Skip of forgotten ideas',
      the: 'the skip',
      r: [878, 368, 82, 74],
      at: [905, 460],
      on: {
        inspect:
          "A skip full of this game's own forgotten ideas. An old bowler-hatted inspector, a box marked STUCK? HINTS (SPOILERS), and what looks like an earlier draft of the sky.",
        take: "It's a skip. It is the opposite of something you take.",
      },
    },
    {
      id: 'oldInspector',
      name: 'Old inspector (first draft)',
      the: 'the old inspector',
      voice: 'Old Inspector',
      speak: [912, 270],
      color: '#cfd8e6',
      r: [890, 296, 46, 74],
      at: [905, 460],
      on: {
        inspect:
          'The Inspector from the first draft. Bowler hat, grey suit, red tie. He looks at me the way a horse looks at a car.',
        talk: (g) =>
          g.say(
            ['Old Inspector', 'They replaced me with a vegetable.'],
            ['Inspector', 'A very good vegetable.'],
            ['Old Inspector', 'I had a suit. And legs that were legs.'],
            ['Inspector', "I've got a beanie."],
            ['Old Inspector', '...It is a nice beanie.'],
            ['Inspector', 'Ah, but it is a very nice beanie.'],
            () => g.learn('beanie'),
          ),
        take: "He'd hate it in my pocket. He's used to having a whole game to himself.",
        tea: (g) =>
          g.say([
            'Old Inspector',
            'Tea. From the union teapot. They kept the teapot and binned me.',
          ]),
      },
    },
    {
      id: 'hints',
      name: 'Box of hints (spoilers)',
      the: 'the box of hints',
      r: [924, 336, 36, 32],
      at: [915, 460],
      on: {
        inspect: (g) => g.incident().cheat(g),
        take: (g) => g.incident().cheat(g),
      },
    },
    {
      id: 'prof',
      name: 'Professor Sandwich',
      the: 'Professor Sandwich',
      voice: 'Professor Sandwich',
      speak: [290, 270],
      color: '#ffe0a3',
      r: [228, 290, 124, 160],
      at: [350, 464],
      on: {
        inspect:
          'Professor Sandwich. A genius inventor who is also a sandwich. His top slice sits at a suspicious angle, like a hat.',
        talk: (g) => g.tree(PROF),
        tea: (g) => bribe(g, 'Tea'),
        take: (g) => g.say(['Professor Sandwich', 'I am not a packed lunch, Inspector.']),
        stamp: {
          APPROVED: (g) => g.say(['Professor Sandwich', 'Approved! At last, peer review.']),
          DENIED: (g) =>
            g.say(['Professor Sandwich', "Denied? I'm a sandwich, not a planning application."]),
          TRANSFERRED: (g) =>
            g.say([
              'Professor Sandwich',
              g.st.f.c_hold
                ? "Don't you dare put anything on me. I'm a sandwich, not a noticeboard."
                : "Don't you dare transfer my filling!",
            ]),
        },
        item: {
          kilo: (g) => bribe(g, 'A confused kilogram'),
          moustache: (g) => bribe(g, 'An emergency moustache'),
          sheep: (g) => bribe(g, 'A small sheep'),
          newspaper: (g) => {
            g.drop('newspaper')
            g.addStamp('TRANSFERRED')
            g.st.f.c_met = true
            g.say(
              [
                'Inspector',
                'Yesterday\'s News, Professor. Front page: "PROFESSOR SANDWICH: OPEN ABOUT NOTHING." With a photograph of you. Without your top slice.',
              ],
              ['Professor Sandwich', "Where did you get that?! Nobody remembers yesterday's news!"],
              ['Inspector', "I do. It's my job."],
              [
                'Professor Sandwich',
                "Fine! Take the stamp! Just don't tell the Delicatessen Society.",
              ],
              'He snatches the newspaper and eats it. Evidence destroyed. Stamp acquired.',
              'You got the TRANSFERRED stamp. Stamp something to lift a property off it, then stamp something else to put it there.',
            )
          },
        },
      },
    },
  ],

  draw(d, now, g, dt) {
    const { ctx } = d
    const f = g.st.f
    const grad = ctx.createLinearGradient(0, 0, 0, 430)
    grad.addColorStop(0, '#6a4cff')
    grad.addColorStop(0.55, '#ff8fc0')
    grad.addColorStop(1, '#ffd29e')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 540)

    // half-finished buildings: coloured on one side, pencil sketch on the other
    const blds = [
      [130, 120, 90, '#ff6b6b'],
      [250, 70, 80, '#4ecdc4'],
      [360, 140, 110, '#ffe66d'],
      [520, 90, 70, '#a06cd5'],
      [620, 150, 100, '#6bcf7f'],
      [760, 60, 90, '#ff9f43'],
    ]
    for (const [x, top, w, col] of blds) {
      d.cut(d.R(x, top, w / 2, 430 - top), col)
      ctx.save()
      ctx.setLineDash([7, 6])
      ctx.strokeStyle = 'rgba(255,255,255,.9)'
      ctx.lineWidth = 2
      ctx.strokeRect(x + w / 2, top, w / 2, 430 - top)
      for (let y = top + 20; y < 400; y += 34) ctx.strokeRect(x + w / 2 + 8, y, w / 2 - 16, 16)
      ctx.restore()
      ctx.fillStyle = 'rgba(255,255,255,.55)'
      for (let y = top + 20; y < 400; y += 34) ctx.fillRect(x + 8, y, w / 2 - 16, 16)
    }
    d.txt('?', 805, 40, 40, '#ffffff', 'Abril Fatface')

    // floating unfinished thoughts
    ctx.font = "12px 'Special Elite', serif"
    for (const t of floaters) {
      t.y -= dt * t.v
      if (t.y < -20) {
        t.y = 360
        t.x = 40 + Math.random() * 860
      }
      const w = ctx.measureText(t.t).width + 16
      d.cut(d.E(t.x, t.y, w / 2, 11), 'rgba(255,255,255,.92)', 1.5)
      d.txt(t.t, t.x, t.y + 1, 12, INK)
    }

    // banner
    d.cut(d.R(300, 18, 360, 34), '#fff3c4', 2)
    d.txt('CITY OF FORGOTTEN IDEAS · POP: WE FORGET', 480, 36, 15, '#c21d2a', 'Abril Fatface')

    // cobbles
    d.cut(d.R(-5, 428, 970, 120), '#b08a6e')
    ctx.strokeStyle = 'rgba(80,50,30,.35)'
    ctx.lineWidth = 2
    for (let y = 440; y < 540; y += 22) {
      for (let x = (y / 22) % 2 ? 0 : 24; x < 960; x += 48) {
        ctx.beginPath()
        ctx.ellipse(x, y, 20, 8, 0, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    // lift door
    d.cut(d.R(40, 258, 66, 168), '#5a4a8a')
    d.cut(d.R(50, 274, 46, 152), '#c9b8ff')
    d.txt('DEPT.', 73, 266, 11, '#ffd23f')

    // newsstand
    d.cut(d.R(124, 330, 92, 100), '#2f8f5b')
    for (let i = 0; i < 5; i++)
      d.cut(d.R(118 + i * 21, 300, 21, 30), i % 2 ? '#ffffff' : '#d6202a', 2)
    d.txt("YESTERDAY'S", 170, 350, 12, '#fff3c4', 'Abril Fatface')
    d.txt('NEWS', 170, 366, 12, '#fff3c4', 'Abril Fatface')
    if (!f.c_doubt && !g.st.stamps.includes('TRANSFERRED')) {
      d.piv(170, 300, d.wob(2.5, 0.08), () => {
        d.cut(
          d.B([
            [-16, 4, 14],
            [0, -6, 17],
            [16, 4, 13],
          ]),
          '#a7a7b8',
        )
        d.eye(-6, -2, 4.5)
        d.eye(7, -2, 4.5)
        ctx.strokeStyle = INK
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(-12, -12)
        ctx.lineTo(-3, -9)
        ctx.moveTo(13, -12)
        ctx.lineTo(4, -9)
        ctx.moveTo(-5, 11)
        ctx.quadraticCurveTo(0, 7, 5, 11)
        ctx.stroke()
        d.txt('?', 22, -20, 16, '#ffffff', 'Abril Fatface')
      })
    }
    d.piv(170, 400, d.wob(4, 0.12), () => {
      d.cut(d.R(-26, -14, 52, 30), '#f2efe6', 2)
      ctx.fillStyle = '#888'
      for (let i = 0; i < 4; i++) ctx.fillRect(-20, -8 + i * 6, 40, 2)
    })

    // Lightbulb Moment
    const lit = !f.c_glow
    d.cut(d.R(372, 340, 48, 70), '#8a8f99')
    d.cut(d.R(381, 300, 30, 40), '#b8bcc4', 2)
    if (lit) {
      ctx.strokeStyle = '#fff38a'
      ctx.lineWidth = 4
      const spin = Math.floor(now / 200) * 0.2
      for (let i = 0; i < 10; i++) {
        const a = spin + (i * Math.PI) / 5
        ctx.beginPath()
        ctx.moveTo(396 + Math.cos(a) * 46, 262 + Math.sin(a) * 46)
        ctx.lineTo(396 + Math.cos(a) * 62, 262 + Math.sin(a) * 62)
        ctx.stroke()
      }
    }
    d.cut(d.E(396, 262, 36, 40), lit ? '#fff38a' : '#cfcab4')
    ctx.strokeStyle = 'rgba(160,120,0,.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(388, 298)
    ctx.lineTo(392, 270)
    ctx.lineTo(400, 278)
    ctx.lineTo(404, 298)
    ctx.stroke()
    d.eye(384, 252, 6)
    d.eye(408, 252, 6)

    // solar-powered cave
    d.cut(d.P(448, 430, 470, 330, 520, 286, 575, 318, 598, 430), '#8b7d6b')
    d.piv(522, 290, -0.15, () => {
      d.cut(d.R(-30, -14, 60, 18), '#2a5bd7', 2)
      ctx.strokeStyle = 'rgba(255,255,255,.6)'
      ctx.lineWidth = 1
      for (let i = -20; i <= 20; i += 10) {
        ctx.beginPath()
        ctx.moveTo(i, -14)
        ctx.lineTo(i, 4)
        ctx.stroke()
      }
    })
    if (f.c_cave) {
      ctx.fillStyle = 'rgba(255,220,90,.35)'
      ctx.beginPath()
      ctx.moveTo(500, 430)
      ctx.lineTo(450, 470)
      ctx.lineTo(600, 470)
      ctx.lineTo(548, 430)
      ctx.fill()
    }
    d.cut(
      () => {
        ctx.beginPath()
        ctx.ellipse(524, 430, 30, 52, 0, Math.PI, 0)
        ctx.closePath()
      },
      f.c_cave ? '#ffd25a' : '#1b1410',
      2,
    )

    // the Door of Unfinished Thoughts
    d.cut(() => {
      ctx.beginPath()
      ctx.moveTo(620, 428)
      ctx.lineTo(620, 250)
      ctx.quadraticCurveTo(666, 196, 712, 250)
      ctx.lineTo(712, 428)
      ctx.closePath()
    }, '#5a3a8a')
    if (f.c_solved) {
      const sw = Math.floor(now / 120) % 6
      const cols = ['#ff6b6b', '#ffe66d', '#6bcf7f', '#4ecdc4', '#a06cd5', '#ff9f43']
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = cols[(i + sw) % 6]
        ctx.beginPath()
        ctx.ellipse(666, 350, 36 - i * 6, 66 - i * 11, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      d.cut(d.P(712, 428, 712, 254, 748, 268, 748, 418), '#9b6ad6', 2)
    } else {
      d.cut(
        () => {
          ctx.beginPath()
          ctx.moveTo(630, 424)
          ctx.lineTo(630, 256)
          ctx.quadraticCurveTo(666, 212, 702, 256)
          ctx.lineTo(702, 424)
          ctx.closePath()
        },
        '#9b6ad6',
        2,
      )
      d.cut(d.R(638, 330, 56, 30), '#fff3c4', 1.5)
      d.txt('OPENS ONLY', 666, 340, 9, INK)
      d.txt('FROM INSIDE', 666, 351, 9, INK)
    }
    // its two thought bubbles
    const bubble = (bx, on, label) => {
      ctx.save()
      if (!on) ctx.setLineDash([5, 4])
      d.cut(d.E(bx, 168, 26, 18), on ? '#fff38a' : 'rgba(255,255,255,.35)', 2)
      ctx.restore()
      d.cut(
        d.E(bx + (bx < 666 ? 10 : -10), 196, 5, 4),
        on ? '#fff38a' : 'rgba(255,255,255,.35)',
        1.5,
      )
      if (on) d.txt(label, bx, 169, 10, INK)
    }
    bubble(638, f.c_cave, 'CAVE')
    bubble(694, f.c_socks, 'SOCKS')

    // square bananas in a crate
    d.cut(d.R(732, 384, 76, 46), '#a8743f')
    ctx.strokeStyle = 'rgba(60,30,10,.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(732, 400)
    ctx.lineTo(808, 400)
    ctx.moveTo(732, 416)
    ctx.lineTo(808, 416)
    ctx.stroke()
    const bcol = f.c_flavour ? '#efe6b0' : '#ffe14d'
    for (const [bx, by] of [
      [738, 366],
      [758, 366],
      [778, 366],
      [748, 348],
      [768, 348],
    ]) {
      d.cut(d.R(bx, by, 18, 18), bcol, 2)
      ctx.fillStyle = '#5a3d10'
      ctx.fillRect(bx + 7, by - 3, 4, 4)
    }

    // washing line of edible socks
    ctx.strokeStyle = '#6b4a2b'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(745, 196)
    ctx.lineTo(745, 344)
    ctx.moveTo(934, 196)
    ctx.lineTo(934, 360)
    ctx.stroke()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(745, 206)
    ctx.quadraticCurveTo(840, 232, 934, 206)
    ctx.stroke()
    const scol = f.c_socks
      ? ['#ffe14d', '#ffd23f', '#fff38a', '#ffe14d', '#ffd23f']
      : ['#ff6b6b', '#4ecdc4', '#a06cd5', '#6bcf7f', '#ff9f43']
    for (let i = 0; i < 5; i++) {
      const sx = 770 + i * 34
      const sy = 214 + Math.sin((i / 4) * Math.PI) * 10
      d.piv(sx, sy, d.wob(2.5, 0.08, i), () => {
        d.cut(d.P(-6, 0, 6, 0, 6, 30, 14, 36, 14, 44, -6, 44), scol[i], 2)
      })
    }

    // mannequin with reversible elbows
    const rev = !f.c_reverse
    ctx.strokeStyle = '#6b4a2b'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(850, 380)
    ctx.lineTo(850, 438)
    ctx.moveTo(834, 440)
    ctx.lineTo(866, 440)
    ctx.stroke()
    for (const k of [-1, 1]) {
      d.piv(850 + k * 20, 320, k * 0.5, () => {
        ctx.strokeStyle = '#e3c9a6'
        ctx.lineWidth = 7
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(k * 6, 26)
        const bend = rev ? -k * 1.1 : k * 0.6
        ctx.lineTo(k * 6 + Math.sin(bend + Math.sin(d.T * 3) * 0.2) * 22, 26 + Math.cos(bend) * 22)
        ctx.stroke()
      })
    }
    d.cut(d.P(832, 314, 868, 314, 872, 352, 862, 384, 838, 384, 828, 352), '#f0dcc0')
    d.cut(d.E(850, 300, 11, 13), '#f0dcc0')

    // the skip of forgotten ideas, with the old inspector and the old hints box
    ctx.save()
    ctx.translate(912, 360)
    ctx.scale(0.62, 0.62)
    d.cut(d.P(-22, -62, 22, -62, 18, -128, -18, -128), '#565b6b')
    d.cut(d.P(-4, -118, 4, -118, 6, -86, 0, -77, -6, -86), '#d6202a', 2)
    d.cut(d.E(0, -146, 17, 20), '#f2c9a0')
    ctx.fillStyle = INK
    ctx.fillRect(4, -152, 4, 4)
    ctx.fillRect(-8, -152, 4, 4)
    ctx.fillRect(-5, -136, 10, 2)
    d.cut(
      () => {
        ctx.beginPath()
        ctx.ellipse(0, -163, 16, 16, 0, Math.PI, 0)
        ctx.closePath()
      },
      INK,
      2,
    )
    d.cut(d.E(0, -162, 25, 5), INK, 2)
    ctx.restore()
    d.piv(942, 352, 0.2, () => {
      d.cut(d.R(-16, -14, 32, 26), '#c8a06a', 2)
      d.txt('HINTS', 0, -2, 9, INK)
    })
    d.cut(d.P(878, 380, 962, 380, 958, 442, 884, 442), '#ffcc00')
    ctx.strokeStyle = 'rgba(0,0,0,.25)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(882, 396)
    ctx.lineTo(960, 396)
    ctx.stroke()
  },

  sprites(d, now, g) {
    return [{ y: 448, draw: () => drawProf(d, g) }]
  },
}
