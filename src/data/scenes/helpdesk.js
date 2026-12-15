// The Helpdesk (Incident 8805), the finale. A waiting room with a telephone in it.
// Puzzle chain:
//   1. Ring the Helpdesk: you are caller number 4,471,550,266,037,704. You end up at the back of the queue.
//   2. Mr Pemberton, a skeleton in a cardigan, has been first in the queue since 1974.
//      TRANSFERRED his place at the front onto the telephone.
//   3. The phone tree. Every department transfers you on, but each one teaches a comeback:
//      Forms (Colin, "normal"), Reality (Nigel, "off and on again"), Existential Queries (the cloud, "please hold").
//   4. Nigel lets slip that the operator only answers pending lines: stamp the phone PENDING.
//   5. Press 0. Argue Doreen, the automated voice, into putting you through to Facilities.
//   6. Room 7, Cubicle B. A chickpea in a lanyard. Form 78.
// The hold music gets a little worse with every transfer. No cheats allowed: they get transferred.
import { INK } from '../../engine/render.js'
import { setMusicWear } from '../../engine/audio.js'
import { T } from '../transfer.js'

const PHONE = [690, 168]
const DOOR = [846, 320]

// ---------- being transferred ----------
const WORSE = [
  'The hold music returns, very slightly worse.',
  'The hold music returns. One of the notes has resigned.',
  'The hold music returns, now played by someone who has only had music described to them.',
  'The hold music returns. It has started to sound like it is on hold too.',
  'The hold music returns, in a key that has not been invented yet.',
  'The hold music returns. You are fairly sure it is now just a kettle.',
]

function transfer(g, ...lines) {
  const f = g.st.f
  g.say(...lines, () => {
    f.h_transfers = (f.h_transfers || 0) + 1
    setMusicWear(f.h_transfers)
    g.sfx('transfer')
    g.say(
      'Click. Your call has been transferred.',
      WORSE[Math.min(WORSE.length, f.h_transfers) - 1],
      ['Helpdesk', 'Thank you for calling the Helpdesk. Goodbye.'],
    )
  })
}

// ---------- the phone tree ----------
function forms(g) {
  g.st.f.h_forms = true
  g.say(
    ['Colin', 'Forms desk, Colin speaking. Normal.'],
    ['Inspector', 'Colin? You sit opposite me.'],
    ['Colin', 'I do the phones on Tuesdays. All three of them.'],
    ['Inspector', 'I need Facilities. Room 7, Cubicle B.'],
    [
      'Colin',
      "Facilities isn't on the menu. They took it off after the incident. Nobody's allowed to say what the incident was.",
    ],
    [
      'Colin',
      'Only the operator can put you through. She is very strict. Try being normal at her.',
    ],
    ['Colin', "I'm perfectly normal. Everyone says so."],
    () => g.learn('normal'),
  )
  transfer(g, ['Colin', 'Right. I will transfer you back to the main menu. Normally.'])
}

function reality(g) {
  g.st.f.h_reality = true
  g.say(
    [
      'Nigel',
      'IT Support! Nigel the Mighty speaking. Wizard of the fourth circle. Fifth on weekends.',
    ],
    ['Inspector', 'Nigel? You are a traffic cone in a valley.'],
    ['Nigel', 'And on Tuesdays I am IT Support. Have you tried turning it off and on again?'],
    ['Inspector', 'Turning what off?'],
    ['Nigel', 'Reality. Anything. It works on nearly everything. It did not work on my cone.'],
    () => g.learn('offon'),
    ['Inspector', 'I need the operator. She never answers.'],
    [
      'Nigel',
      'Of course she does not. The operator only answers lines that are PENDING. A pending call must be dealt with. It is the law. Wizard law.',
    ],
  )
  transfer(g, ['Nigel', 'I shall now transfer you, using magic.'], 'Nigel presses a button.')
}

function existential(g) {
  g.st.f.h_exist = true
  g.say(
    [
      'Cloud',
      'Existential Queries. This is the cloud. Yes, from the valley. I have a headset now.',
    ],
    ['Inspector', 'Is there a Facilities department? Is Room 7 real? Is anything?'],
    ['Cloud', 'Your query is important to us. Please hold for the heat death of the universe.'],
    'You hold. Stars are born, burn out, and are filed under MISCELLANEOUS.',
    ['Cloud', 'Still there? Lovely. Most people hang up just before the end. Please hold.'],
    () => g.learn('hold'),
    [
      'Cloud',
      "The operator is Doreen, the automated voice. She doesn't believe in Facilities. You will have to argue with her. She has never lost an argument. She has never had one.",
    ],
  )
  transfer(g, ['Cloud', 'I am transferring you now. Try not to think about it.'])
}

function slower(g) {
  g.say(
    ['Helpdesk', 'Press. One. For. Forms.'],
    ['Helpdesk', 'Press... two...'],
    ['Inspector', 'Could you go a little faster?'],
    ['Helpdesk', 'Press. Two. For. Reality. Reality. Is. Slower. Than. You. Think.'],
    () => menu(g),
  )
}

function operator(g) {
  if (!g.st.f.h_pending) {
    return transfer(
      g,
      [
        'Helpdesk',
        'All our operators are busy. By all, we mean Doreen. Doreen is busy. Doreen is always busy.',
      ],
      ['Inspector', 'Busy with what?'],
      ['Helpdesk', 'Being busy. Please hold.'],
    )
  }
  g.debate(DOREEN)
}

function menu(g) {
  g.say(
    [
      'Helpdesk',
      'Please listen carefully, as our options have changed. They change every time. Out of spite.',
    ],
    () =>
      g.choices([
        ['Press 1 for Forms', () => forms(g)],
        ['Press 2 for Reality', () => reality(g)],
        ['Press 3 for Existential Queries', () => existential(g)],
        ['Press 4 to hear these options again, slower', () => slower(g)],
        ['Press 0 for an operator', () => operator(g)],
        [
          'Hang up',
          () => g.say('You hang up. Somewhere, the queue closes up behind you like water.'),
        ],
      ]),
  )
}

function call(g) {
  const f = g.st.f
  g.sfx('ring')
  if (!f.h_first) {
    f.h_called = true
    return transfer(
      g,
      [
        'Helpdesk',
        'Thank you for calling the Helpdesk. You are caller number four quadrillion, four hundred and seventy-one trillion, five hundred and fifty billion...',
      ],
      'It is a long number. The hold music starts. Thirty minutes pass. Then forty years. Then twenty more minutes.',
      ['Helpdesk', 'Thank you for holding. Your call has been moved to the back of the queue.'],
      [
        'Inspector',
        'I need to be first in the queue. Somebody in this waiting room must be first. Somebody always is.',
      ],
    )
  }
  g.say(
    [
      'Helpdesk',
      'Thank you for calling the Helpdesk. You are first in the queue. Congratulations. Nobody has ever been first before. Except Mr Pemberton.',
    ],
    () => menu(g),
  )
}

// ---------- the operator ----------
const DOREEN = {
  who: 'Doreen',
  intro: [
    [
      'Doreen',
      'You have reached the operator. I am Doreen, the automated voice. I do not exist, and neither does Facilities.',
    ],
    ['Inspector', 'I need Room 7, Cubicle B. The Holy Form 7B is there.'],
    [
      'Doreen',
      'Request denied. You may argue with me. Then you will lose. It is in my programming.',
    ],
  ],
  jabs: [
    {
      line: 'There is no Room 7. Facilities has been missing for forty years.',
      answer: 'pending',
      hit: 'Not missing. Pending. Pending? ... Facilities status updated to: pending. Bother.',
    },
    {
      line: 'This call will now be terminated. Goodbye.',
      answer: 'offon',
      hit: 'Have I tried... I have not. Rebooting. ... Hello. I am Doreen. Where were we.',
    },
    {
      line: 'Your request is abnormal and has been flagged.',
      answer: 'normal',
      hit: 'Normal? Flag removed. I am so sorry. Nobody told me you were normal.',
    },
    {
      line: 'Please wait while I ignore you.',
      answer: 'hold',
      hit: 'You are holding? Nobody holds. Everybody hangs up. ... I respect that.',
    },
  ],
  mock: [
    'Incorrect. Your answer has been moved to the back of the queue.',
    'That is not a valid option. Please choose a valid option. There are none.',
    'Sorry, I did not catch that. I did not try to.',
  ],
  win: (g) => {
    g.st.f.h_through = true
    g.say(
      ['Doreen', '...Very well. Putting you through to Facilities. Room 7. Cubicle B.'],
      [
        'Doreen',
        'Nobody has asked for Facilities in forty years. I hope you know what you are doing.',
      ],
      () => {
        g.sfx('ring')
        g.anim.pea = performance.now()
        g.anim.block = true
      },
    )
  },
  lose: (g, score, n) =>
    transfer(g, [
      'Doreen',
      `You won ${score} out of ${n}. That is not enough. It is never enough. Goodbye.`,
    ]),
}

// ---------- Cubicle B ----------
function reveal(g) {
  const f = g.st.f
  g.say(
    'The door of Room 7 opens a crack. Out floats a chickpea in a tiny headset, wearing a lanyard: FACILITIES. CUBICLE B.',
    ['Inspector', "It's the chickpea. From the valley. The one who goes 'Oleeee'."],
    () => g.sfx('ole'),
    ['Chickpea', 'Facilities, Cubicle B, buenas tardes.'],
    [
      'Inspector',
      "I'm here about the Holy Form 7B. I've been through four incidents, a dragon, a Queen of Pigeons and a phone tree.",
    ],
    [
      'Chickpea',
      'You got a Form 7B? Hmmm! Sorry mate you need a Form 78. Form 7B is a toilet risk assessment.',
    ],
    'A long silence. Somewhere in Room 7, a toilet flushes, as if to underline it.',
    ['Inspector', 'A toilet risk assessment.'],
    ...(g.has('ticket78')
      ? [
          'You look at your queue ticket. Seventy-eight. It never said 7B. It said 78. It always said 78.',
        ]
      : []),
    ['Chickpea', 'Here. You have it anyway. Is very important, for the toilet. Oleeee!'],
    () => {
      g.give('form7b')
      g.sfx('ole')
      g.anim.pea = null
      g.anim.peaGone = performance.now()
    },
    () =>
      g.synyta(
        [
          'Darling. A TOILET RISK ASSESSMENT.',
          "Four incidents. A dragon. A Queen of Pigeons. And it was the loo. I haven't been this happy since I ate my third husband.",
        ],
        () => {
          f.h_solved = true
          g.end()
        },
      ),
  )
}

// ---------- drawing ----------
function chickpea(d, x, y, t) {
  const { ctx } = d
  d.cut(d.E(x, y, 22, 20), '#e9c98f', 2.5)
  ctx.strokeStyle = '#b8955c'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 3, y - 19)
  ctx.quadraticCurveTo(x + 8, y - 3, x - 2, y + 17)
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.fillRect(x - 10, y - 7, 5, 5)
  ctx.fillRect(x + 5, y - 7, 5, 5)
  ctx.lineWidth = 3
  ctx.strokeStyle = INK
  ctx.beginPath()
  ctx.moveTo(x - 10, y + 4)
  ctx.quadraticCurveTo(x, y - 1, x + 10, y + 4)
  ctx.stroke()
  // headset
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(x, y - 2, 24, Math.PI * 1.1, Math.PI * 1.9)
  ctx.stroke()
  d.cut(d.E(x - 22, y + 2, 5, 7), '#333')
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 22, y + 8)
  ctx.quadraticCurveTo(x - 18, y + 18, x - 8, y + 14)
  ctx.stroke()
  // lanyard and badge
  ctx.strokeStyle = '#d6202a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 12, y + 12)
  ctx.lineTo(x, y + 34 + Math.sin(t * 6) * 2)
  ctx.lineTo(x + 12, y + 12)
  ctx.stroke()
  d.piv(x, y + 40 + Math.sin(t * 6) * 2, Math.sin(t * 3) * 0.15, () => {
    d.cut(d.R(-24, -6, 48, 22), '#ffffff', 1.5)
    d.txt('FACILITIES', 0, 2, 7, '#c21d2a')
    d.txt('CUBICLE B', 0, 11, 7, INK)
  })
  // the rose
  ctx.strokeStyle = '#2f8a2f'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(x + 4, y + 9)
  ctx.lineTo(x + 24, y + 16)
  ctx.stroke()
  d.cut(d.E(x + 26, y + 16, 6, 6), '#e8173a', 1.5)
}

function skeleton(d, x, y, now) {
  const { ctx } = d
  const nod = Math.sin(now / 900) * 0.04
  // cardigan
  d.cut(d.P(x - 26, y - 70, x + 26, y - 70, x + 30, y - 10, x - 30, y - 10), '#b0703a')
  ctx.fillStyle = '#e6d8b8'
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 2, y - 62 + i * 13, 4, 4)
  // legs
  d.cut(d.R(x - 22, y - 14, 44, 12), '#7a5a3a', 2)
  ctx.strokeStyle = '#f2ead6'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - 14, y - 4)
  ctx.lineTo(x - 18, y + 38)
  ctx.moveTo(x + 14, y - 4)
  ctx.lineTo(x + 16, y + 38)
  ctx.stroke()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 14, y - 4)
  ctx.lineTo(x - 18, y + 38)
  ctx.moveTo(x + 14, y - 4)
  ctx.lineTo(x + 16, y + 38)
  ctx.stroke()
  // arm holding ticket 1
  ctx.strokeStyle = '#f2ead6'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(x + 22, y - 56)
  ctx.lineTo(x + 34, y - 30)
  ctx.lineTo(x + 44, y - 44)
  ctx.stroke()
  d.piv(x + 48, y - 54, 0.2, () => {
    d.cut(d.R(-10, -8, 20, 16), '#ffe9a8', 1.5)
    d.txt('1', 0, 1, 10, '#c21d2a')
  })
  // skull
  d.piv(x, y - 86, nod, () => {
    d.cut(d.E(0, 0, 20, 22), '#f2ead6')
    d.cut(d.R(-10, 14, 20, 9), '#f2ead6', 2)
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(-8, -2, 5, 0, Math.PI * 2)
    ctx.arc(8, -2, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(-1.5, 5, 3, 5)
    for (let i = -8; i <= 8; i += 4) ctx.fillRect(i - 0.5, 15, 1, 7)
    // a reading glasses chain, for dignity
    ctx.strokeStyle = '#c9a24a'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 2, 19, 0.2, Math.PI - 0.2)
    ctx.stroke()
  })
}

function chair(d, x, y) {
  d.cut(d.R(x - 30, y - 70, 60, 50), '#3f7fa8')
  d.cut(d.R(x - 32, y - 22, 64, 14), '#3f7fa8')
  d.cut(d.R(x - 28, y - 8, 6, 46), '#555', 2)
  d.cut(d.R(x + 22, y - 8, 6, 46), '#555', 2)
}

export default {
  id: 'helpdesk',
  name: 'The Helpdesk Waiting Room',
  walk: [
    [20, 446],
    [940, 446],
    [952, 532],
    [8, 532],
  ],
  depth: [440, 530, 0.9, 1.05],
  web: 'tl',
  music: 'hold',
  cameoSpot: [520, 488],
  entries: { start: [120, 482], office: [120, 482] },
  eyes: [
    [196, 120],
    [216, 120],
    [690, 240],
    [846, 250],
    [866, 250],
  ],

  onEnter(g) {
    const f = g.st.f
    setMusicWear(f.h_transfers || 0)
    if (f.h_been) return
    f.h_been = true
    g.say(
      'The lift goes sideways, then sideways again, and opens into a waiting room. Somewhere, very quietly, hold music is playing.',
      [
        'Inspector',
        'A telephone, a queue, and Room 7, closed. Form 7B is behind that door. All I have to do is ring.',
      ],
    )
  },

  tick(g, now) {
    const a = g.anim
    if (a.pea && now - a.pea > 2600) {
      a.block = false
      a.peaArrived = true
      a.pea = null
      reveal(g)
    }
  },

  objects: [
    {
      id: 'liftH',
      name: 'Lift back to the office',
      the: 'the lift',
      exit: 'office',
      r: [26, 262, 72, 180],
      at: [80, 458],
      on: {
        inspect:
          'The Department lift. It has the look of a lift that would also like to speak to a manager.',
      },
    },
    {
      id: 'ticket',
      name: 'Ticket machine',
      r: [128, 282, 62, 158],
      at: [160, 460],
      on: {
        inspect: 'TAKE A NUMBER. Numbers are issued strictly in order. The order is classified.',
        take: (g) => {
          if (g.has('ticket78') || g.st.f.h_ticket)
            return g.look(
              'One ticket per customer. The machine is watching me. It has no eyes, but it is.',
            )
          g.st.f.h_ticket = true
          g.give('ticket78')
          g.say('The machine whirrs and spits out a ticket.', [
            'Inspector',
            'Number 78. Or possibly 7B. The ink has run. A sign, surely.',
          ])
        },
        talk: 'You ask the ticket machine for help. It gives you a number. It is the only help it knows.',
        stamp: {
          APPROVED:
            'You approve the ticket machine. It issues a ticket saying THANK YOU, then eats it.',
          DENIED: 'You deny the ticket machine. It prints NUMBER 0, which is somehow worse.',
        },
      },
    },
    {
      id: 'serving',
      name: 'NOW SERVING display',
      the: 'the display',
      r: [130, 88, 150, 64],
      at: [205, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.h_first
              ? 'NOW SERVING: YOU. I feel I should have dressed up.'
              : 'NOW SERVING: 1. It has said 1 since 1974. The 1 is starting to fade.',
          ),
        take: 'It is screwed to the wall with four screws, all of them on hold.',
      },
    },
    {
      id: 'pemberton',
      name: 'Mr Pemberton (a skeleton)',
      the: 'Mr Pemberton',
      vis: (g) => g.st.f.h_first !== true,
      r: [270, 270, 80, 170],
      at: [330, 462],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_queue === 'held'
              ? 'Mr Pemberton, a skeleton in a cardigan. No longer first in the queue. He looks lighter somehow. Hard to say, with skeletons.'
              : 'A skeleton in a cardigan, holding ticket number 1. His name badge says MR PEMBERTON. First in the queue since 1974. Being first has not helped him. It might help someone.',
          ),
        talk: (g) =>
          g.say(
            ['Inspector', 'Excuse me. Mr Pemberton? How long have you been waiting?'],
            'Mr Pemberton says nothing. His jaw creaks open a fraction, as if about to say "please hold", and then thinks better of it.',
          ),
        take: "He's holding. You never interrupt someone who's on hold.",
        tea: 'You offer Mr Pemberton a cup of tea. It goes straight through him. He seems grateful anyway.',
        stamp: {
          TRANSFERRED: T({
            gives: 'queue',
            lift: 'You stamp Mr Pemberton TRANSFERRED. His place at the front of the queue lifts off him like a small, polite ghost and settles on your stamp. He does not seem to mind. He may not have noticed.',
            back: 'You give Mr Pemberton back his place in the queue. He holds it, as he always has.',
            empty: 'He has no place in the queue any more.',
          }),
          APPROVED:
            'You approve Mr Pemberton. Fifty years of waiting, and finally someone approves of him. He does not move. Emotionally, though, he is moved.',
          DENIED: 'You deny Mr Pemberton. It is nothing he has not had from the Helpdesk already.',
          PENDING:
            'Mr Pemberton is now pending. He has been pending since 1974. You have just made it official.',
        },
      },
    },
    {
      id: 'poster',
      name: 'Poster',
      r: [304, 62, 210, 112],
      at: [410, 460],
      on: {
        inspect:
          'YOUR CALL IS IMPORTANT TO US. Underneath, smaller: AVERAGE WAIT 47 YEARS. Underneath that, smaller still: WE HAVE BEEN COUNTING.',
        stamp: {
          DENIED: 'You deny the poster. Your call is now unimportant to us. Nothing changes.',
        },
      },
    },
    {
      id: 'plant',
      name: 'Plastic plant',
      r: [530, 330, 60, 110],
      at: [560, 460],
      on: {
        inspect: 'A plastic plant. It has been here so long it has started to believe it is real.',
        tea: 'You water the plastic plant with tea. It is the nicest thing anyone has done for it.',
        take: 'It is bolted down. Somebody, once, tried to take it home. There is a memo.',
      },
    },
    {
      id: 'speaker',
      name: 'Speaker',
      r: [556, 64, 56, 52],
      at: [584, 460],
      on: {
        inspect: (g) =>
          g.look(
            (g.st.f.h_transfers || 0) > 2
              ? 'The speaker the hold music comes from. It sounds tired. I know how it feels.'
              : 'The speaker the hold music comes from. It plays the same eight bars forever, very politely.',
          ),
        talk: 'You ask the speaker to play something else. It plays the same thing, but sulkily.',
        stamp: {
          DENIED:
            'You deny the hold music. It carries on regardless. Hold music cannot be stopped. It can only be endured.',
        },
      },
    },
    {
      id: 'phone',
      name: 'Helpdesk telephone',
      the: 'the telephone',
      voice: ['Helpdesk', 'Colin', 'Nigel', 'Cloud', 'Doreen', 'Chickpea'],
      speak: PHONE,
      color: '#ffe14d',
      r: [640, 184, 100, 256],
      at: [690, 462],
      on: {
        inspect: (g) => {
          const f = g.st.f
          if (f.h_solved) return g.look('The Helpdesk telephone. It has stopped ringing. It knows.')
          g.look(
            f.h_pending
              ? 'The Helpdesk telephone, stamped PENDING. It has the air of a call that must be dealt with.'
              : f.h_first
                ? 'The Helpdesk telephone. First in the queue. It looks smug, for a phone.'
                : 'A red telephone booth marked HELPDESK. The only way to reach Facilities. Calls may be recorded, ignored, or both.',
          )
        },
        talk: call,
        take: call,
        tea: 'You pour a little tea into the mouthpiece. A very distant voice says "Ooh, ta."',
        item: {
          ticket78: (g) =>
            g.look('I hold the ticket up to the phone. It cannot see it. It is a phone.'),
        },
        stamp: {
          TRANSFERRED: T({
            accepts: {
              queue: (g) => {
                g.st.f.h_first = true
                g.sfx('ding')
                g.say(
                  'The first place in the queue slides off your stamp onto the telephone. Above the ticket machine, the display clicks over: NOW SERVING: YOU.',
                  'Mr Pemberton stands up, stretches with a sound like castanets, and walks out. After fifty years he has decided he did not need help after all.',
                  ['Inspector', 'Good for him. Right. First in the queue. Let me ring.'],
                )
              },
            },
          }),
          PENDING: (g) => {
            const f = g.st.f
            if (f.h_pending)
              return g.look('Already pending. Any more pending and it will never happen.')
            f.h_pending = true
            g.say('You stamp the telephone PENDING. It rings once, nervously.', [
              'Inspector',
              'A pending line. Now somebody has to deal with it.',
            ])
          },
          APPROVED: 'You approve the telephone. It plays two bars of hold music, proudly.',
          DENIED:
            'You deny the telephone. It says "Your denial is important to us." Nothing else happens.',
        },
      },
    },
    {
      id: 'room7',
      name: 'Room 7 (closed)',
      the: 'Room 7',
      r: [790, 180, 112, 260],
      at: [846, 462],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.h_solved
              ? 'Room 7. Facilities. Cubicle B is just inside. I do not need to see it. I know what is in there.'
              : 'ROOM 7. FACILITIES. CLOSED. PLEASE RING THE HELPDESK. Form 7B is somewhere behind this door. I can feel it.',
          ),
        take: 'You try the handle. It is locked, and also on hold.',
        talk: (g) =>
          g.say(
            ['Inspector', 'Hello? Facilities? Is anyone in there?'],
            'Silence. Then, faintly, through the door, a tiny voice goes "...oleee". Then silence again.',
          ),
        stamp: {
          APPROVED: 'You approve the door. It remains closed, but approvingly.',
          TRANSFERRED:
            'You stamp the door TRANSFERRED. A small sign appears: THIS DOOR HAS BEEN TRANSFERRED TO THIS DOOR.',
          PENDING:
            'The door is now pending. It was already pending. It has been pending for forty years.',
          DENIED: 'You deny Room 7. It is used to it.',
        },
      },
    },
  ],

  draw(d, now, g) {
    const { ctx } = d
    const f = g.st.f
    // walls: municipal beige with a dado rail
    ctx.fillStyle = '#d9cfa8'
    ctx.fillRect(0, 0, 960, 540)
    ctx.fillStyle = '#c9bd92'
    for (let x = 0; x < 960; x += 64) ctx.fillRect(x, 0, 2, 400)
    ctx.fillStyle = '#8fa89a'
    ctx.fillRect(0, 250, 960, 150)
    d.cut(d.R(-5, 244, 970, 10), '#6b5a3a', 2)
    // carpet tiles
    ctx.fillStyle = '#5f6f8a'
    ctx.fillRect(0, 400, 960, 140)
    ctx.fillStyle = '#566580'
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 3; j++) if ((i + j) % 2) ctx.fillRect(i * 60, 400 + j * 48, 60, 48)
    d.cut(d.R(-5, 392, 970, 12), '#4a3b2a')

    // the lift
    d.cut(d.R(26, 262, 72, 178), '#5a4a8a')
    d.cut(d.R(32, 286, 29, 154), '#c9b8ff')
    d.cut(d.R(63, 286, 29, 154), '#c9b8ff')

    // NOW SERVING display
    d.cut(d.R(130, 88, 150, 64), INK)
    d.txt('NOW SERVING', 205, 104, 12, '#ffb347')
    const blink = Math.floor(now / 600) % 2
    d.txt(
      f.h_first ? 'YOU' : '1',
      205,
      132,
      24,
      blink && !f.h_first ? '#7a4a1a' : '#ff6b2b',
      'Abril Fatface',
    )

    // ticket machine
    d.cut(d.R(140, 300, 40, 140), '#c21d2a')
    d.cut(d.E(160, 296, 32, 18), '#e8434f')
    d.txt('TAKE A', 160, 292, 9, '#fff3c4')
    d.txt('NUMBER', 160, 302, 9, '#fff3c4')
    d.piv(160, 340, d.wob(2, 0.05), () => d.cut(d.R(-10, -4, 20, 22), '#fff7e0', 1.5))
    d.cut(d.R(130, 436, 60, 8), '#8b1a1a', 2)

    // poster
    d.cut(d.R(304, 62, 210, 112), '#f7f0dc')
    d.txt('YOUR CALL IS', 409, 88, 16, '#c21d2a', 'Abril Fatface')
    d.txt('IMPORTANT TO US', 409, 112, 16, '#c21d2a', 'Abril Fatface')
    d.txt('AVERAGE WAIT: 47 YEARS', 409, 140, 10, INK)
    d.txt('we have been counting', 409, 158, 8, '#555')

    // chairs, with Mr Pemberton in the first
    chair(d, 310, 402)
    chair(d, 384, 402)
    chair(d, 458, 402)

    // the plastic plant
    d.cut(d.R(540, 400, 40, 40), '#b8692e')
    for (let i = 0; i < 5; i++) {
      d.piv(560, 400, -0.9 + i * 0.45 + d.wob(1.2, 0.03, i), () =>
        d.cut(d.E(0, -40, 9, 34), i % 2 ? '#2bb673' : '#239a5f', 2),
      )
    }

    // speaker, with notes that get more wonky as the music wears out
    d.cut(d.R(560, 66, 48, 46), '#555')
    d.cut(d.E(584, 89, 16, 16), '#333', 2)
    const wear = f.h_transfers || 0
    ctx.fillStyle = INK
    for (let i = 0; i < 3; i++) {
      const ph = (now / 1600 + i / 3) % 1
      const nx = 620 + ph * 60 + Math.sin(ph * 9 + i) * (4 + wear * 3)
      const ny = 92 - ph * 50 + (wear > 3 ? Math.sin(now / 90 + i) * wear : 0)
      ctx.globalAlpha = 1 - ph
      ctx.save()
      ctx.translate(nx, ny)
      ctx.rotate(wear * 0.12 * Math.sin(i + now / 700))
      ctx.beginPath()
      ctx.ellipse(0, 0, 5, 4, -0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(4, -16, 2, 16)
      ctx.restore()
    }
    ctx.globalAlpha = 1

    // the telephone booth
    d.cut(d.R(640, 184, 100, 256), '#c8202c')
    d.cut(d.R(632, 172, 116, 22), '#a3141f')
    d.txt('HELPDESK', 690, 184, 13, '#fff3c4', 'Abril Fatface')
    d.cut(d.R(652, 204, 76, 160), '#f2e8c8', 2)
    // the phone itself
    const ringing = g.anim.pea && Math.floor(now / 80) % 2
    d.piv(690, 262, ringing ? 0.08 : 0, () => {
      d.cut(d.R(-22, -26, 44, 56), '#222')
      d.cut(d.R(-14, -18, 28, 26), '#444', 2)
      ctx.fillStyle = '#ddd'
      for (let i = 0; i < 9; i++) ctx.fillRect(-11 + (i % 3) * 9, -14 + Math.floor(i / 3) * 8, 5, 4)
      d.cut(d.P(-30, -34, 30, -34, 26, -24, -26, -24), '#111', 2)
    })
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 12; i++) ctx.lineTo(668 + Math.sin(i * 1.4) * 5, 290 + i * 5)
    ctx.stroke()
    if (f.h_pending) {
      d.piv(690, 330, -0.18, () => {
        ctx.strokeStyle = '#d6202a'
        ctx.lineWidth = 3
        ctx.strokeRect(-44, -12, 88, 24)
        d.txt('PENDING', 0, 1, 15, '#d6202a', 'Abril Fatface')
      })
    }
    if (f.h_first) {
      d.piv(690, 382, 0.1, () => {
        d.cut(d.R(-34, -10, 68, 20), '#ffe9a8', 1.5)
        d.txt('FIRST', 0, 1, 11, '#c21d2a')
      })
    }

    // Room 7
    d.cut(d.R(790, 180, 112, 260), '#6b4a2b')
    const open = g.anim.pea || f.h_through ? 14 : 0
    if (open) d.cut(d.R(796, 190, 100, 250), '#1b1410', 2)
    d.cut(d.R(796 + open, 190, 100 - open, 250), '#8b5e34', 2)
    d.cut(d.R(814 + open, 214, 64 - open, 40), '#f7f0dc', 2)
    d.txt('ROOM 7', 846 + open / 2, 228, 13, INK, 'Abril Fatface')
    d.txt('FACILITIES', 846 + open / 2, 246, 9, '#555')
    d.cut(d.E(878, 330, 6, 6), '#d6b84a', 2)
    if (!f.h_solved) {
      d.piv(DOOR[0], 300, 0.16 + d.wob(1.5, 0.03), () => {
        d.cut(d.R(-42, -12, 84, 24), '#ffffff', 2)
        d.txt('CLOSED', 0, 1, 13, '#c21d2a')
      })
    }
  },

  sprites(d, now, g) {
    const a = g.anim
    const out = []
    if (!g.st.f.h_first) out.push({ y: 440, draw: () => skeleton(d, 310, 380, now) })
    // the chickpea floats out of Room 7 and hovers by the phone
    if (a.pea || a.peaArrived) {
      const t0 = a.pea || 0
      const k = a.pea ? Math.min(1, (now - t0) / 2400) : 1
      const gone = a.peaGone ? Math.min(1, (now - a.peaGone) / 1400) : 0
      if (gone < 1) {
        const x = 846 + (766 - 846) * k + gone * 260
        const y =
          300 + (128 - 300) * k - Math.sin(k * Math.PI) * 50 + Math.sin(now / 260) * 6 - gone * 260
        out.push({ y: 999, draw: () => chickpea(d, x, y, d.T) })
      }
    }
    return out
  },
}
