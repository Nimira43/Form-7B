// The Department of Impossible Administration: your desk, the hub.
import { INK } from '../../engine/render.js'

// Colin's small talk changes as the game goes on. He stays normal throughout.
const COLIN = {
  start: [
    ["Hello. I'm Colin. Just a normal bloke.", 'Three colleagues quietly back away.'],
    [
      'Had a sandwich for lunch. A normal one. Not Professor Sandwich, obviously.',
      'Nobody believes him.',
    ],
    ['Weekend? Oh, normal. Went to the shops. Came back.', 'A security guard writes this down.'],
  ],
  after4471: [
    [
      'I heard you fixed the weather. I had normal weather all week. Coincidence.',
      'Two people take notes.',
    ],
    [
      'A fish dropped some paperwork on my desk. I filed it. Normally.',
      'The fish is in the bin. It looks betrayed.',
    ],
    [
      "I've taken up a hobby. Standing still. It's very normal.",
      'He demonstrates. It is unsettlingly convincing.',
    ],
  ],
  after5502: [
    [
      "I've never had an idea in my life. Normal people don't.",
      'Somebody nods, approvingly and with fear.',
    ],
    [
      "Someone left half a memory in the kitchen. I didn't touch it. I'm normal.",
      'Nobody has asked him to explain.',
    ],
    [
      'Is it true there are socks you can eat? Asking for a normal friend.',
      'There is no normal friend.',
    ],
  ],
  after7704: [
    [
      'I wrote someone a reference last week. It said they were normal. I may have exaggerated.',
      'The office falls silent. Colin, exaggerating.',
    ],
    [
      "A pigeon looked at me in a judgemental way. I didn't react. Normally.",
      'The pigeon reported him anyway.',
    ],
    ['Has anyone seen the key to Room 7? No reason. Normal question.', 'Somebody shudders.'],
  ],
  after8805: [
    [
      "I've had a look at that Form 78. Normal form. Nothing to see. I've filed it under F.",
      'The whole office turns, very slowly, to look at the filing cabinet.',
    ],
    [
      'Did my Tuesday on the phones. Somebody wanted Facilities. Can you imagine.',
      'He has no idea it was you. Or he does, and is being normal about it.',
    ],
    [
      "I've done a risk assessment of the toilet. Normal toilet. Risk: normal.",
      'He has stapled it to the door. Nobody dares to take it down.',
    ],
  ],
  after6603: [
    [
      'Went to the seaside at the weekend. Normal sea. Water and everything.',
      'Three people gasp at the idea of a sea made of water.',
    ],
    [
      'A pelican tried to deliver me a parcel. I watched it the whole time. It never came. Normal.',
      'Someone slowly slides a leaflet about patience across his desk.',
    ],
    [
      "I don't eat carrots any more. They might be licensed.",
      'For once, everyone agrees with Colin.',
    ],
  ],
}
const colinSet = (f) =>
  f.h_solved
    ? COLIN.after8805
    : f.m_solved
      ? COLIN.after7704
      : f.o_solved
        ? COLIN.after6603
        : f.c_solved
          ? COLIN.after5502
          : f.solved
            ? COLIN.after4471
            : COLIN.start

const cheated = (f) => !!(f.cheated || f.c_cheated || f.o_cheated || f.m_cheated)

// The Committee speaks from its poster when you come back from a closed incident.
const COMMITTEE = {
  4471: {
    normal: [
      ['The Committee', 'THE COMMITTEE ACKNOWLEDGES THE RESOLUTION OF INCIDENT 4471.'],
      [
        'The Committee',
        'THE COMMITTEE IS NOT IMPRESSED. THE COMMITTEE IS NEVER IMPRESSED. CARRY ON.',
      ],
      'The eyebrows on the poster lift by one millimetre. It is the highest honour the Department can bestow.',
    ],
    cheat: [
      ['The Committee', 'THE COMMITTEE IS AWARE OF AN IRREGULARITY CONCERNING INCIDENT 4471.'],
      [
        'The Committee',
        'SOMEBODY APPROVED AN INCIDENT REPORT. THE COMMITTEE IS NOT NAMING NAMES. IT WAS YOU.',
      ],
      'The eyebrows furrow so hard they very nearly become one eyebrow.',
    ],
  },
  5502: {
    normal: [
      [
        'The Committee',
        'INCIDENT 5502 IS CLOSED. THE CITY OF FORGOTTEN IDEAS REPORTS THAT SOMETHING WAS FINISHED.',
      ],
      ['The Committee', 'THE COMMITTEE FINDS THIS DEEPLY SUSPICIOUS.'],
      ['The Committee', 'REMINDER: THE HOLY FORM 7B REMAINS AT LARGE.'],
    ],
    cheat: [
      [
        'The Committee',
        'THE COMMITTEE HAS RECEIVED A COMPLAINT FROM A FIRST-DRAFT INSPECTOR IN A SKIP.',
      ],
      ['The Committee', 'THE COMMITTEE WILL BE KEEPING ONE EYEBROW ON YOU.'],
      ['The Committee', 'REMINDER: THE HOLY FORM 7B REMAINS AT LARGE. HONESTLY.'],
    ],
  },
  7704: {
    normal: [
      [
        'The Committee',
        'INCIDENT 7704 IS CLOSED. THE SUMMIT HAS BEEN REACHED. ALL PERMITS HAVE BEEN CANCELLED. RETROSPECTIVELY.',
      ],
      [
        'The Committee',
        'REGARDING ROOM 7, CUBICLE B: THE COMMITTEE IS NO LONGER TAKING QUESTIONS IN PERSON.',
      ],
      ['The Committee', 'THE COMMITTEE MAY NOW BE REACHED BY TELEPHONE ONLY. VIA THE HELPDESK.'],
    ],
    cheat: [
      ['The Committee', 'THE SIDEBAR IS NOT A MOUNTAIN. SEVERAL BUTTONS HAVE HAD TO BE REPLACED.'],
      [
        'The Committee',
        'THE HUMAN RESOURCES DRAGON HAS FILED A COMPLAINT. THE QUEEN OF PIGEONS HAS DANCED ONE.',
      ],
      ['The Committee', 'THE COMMITTEE MAY NOW BE REACHED BY TELEPHONE ONLY. VIA THE HELPDESK.'],
    ],
  },
  8805: {
    normal: [
      [
        'The Committee',
        'INCIDENT 8805 IS CLOSED. THE HOLY FORM 7B HAS BEEN LOCATED. IT IS A TOILET RISK ASSESSMENT.',
      ],
      [
        'The Committee',
        'THE COMMITTEE KNEW THIS ALL ALONG. THE COMMITTEE WAS WAITING FOR YOU TO NOTICE.',
      ],
      [
        'The Committee',
        'THE COMMITTEE NOW REQUIRES FORM 78. THE COMMITTEE IS PUTTING YOU ON HOLD.',
      ],
      'The eyebrows on the poster lift by two whole millimetres. Nobody in the Department has ever seen that before.',
    ],
  },
  6603: {
    normal: [
      [
        'The Committee',
        'INCIDENT 6603 IS CLOSED. THE FORM THAT DOES NOT EXIST HAS BEEN LOCATED, PENDING.',
      ],
      [
        'The Committee',
        'THE COMMITTEE HAS ALSO RECEIVED A LICENCE APPLICATION FROM SOME CARROTS. THE COMMITTEE IS UNEASY.',
      ],
      [
        'The Committee',
        'THE INDEX CARD SAYS FACILITIES. THE COMMITTEE DOES NOT WISH TO DISCUSS FACILITIES.',
      ],
    ],
    cheat: [
      ['The Committee', 'THE NEW GAME BUTTON HAS BEEN RETURNED TO THE SIDEBAR. DAMP.'],
      ['The Committee', 'THE COMMITTEE WILL BE INVOICING YOU FOR THE DRYING.'],
      [
        'The Committee',
        'THE INDEX CARD SAYS FACILITIES. THE COMMITTEE DOES NOT WISH TO DISCUSS FACILITIES.',
      ],
    ],
  },
}

function memos(f) {
  const m = []
  if (f.solved) {
    m.push(
      f.cheated
        ? 'MEMO: Somebody APPROVED an incident report. Whoever it was: we know it was you.'
        : 'MEMO: Well done on Incident 4471. Do not let it go to your head. Your head is a beanie.',
    )
  }
  if (f.c_solved) {
    m.push(
      f.c_cheated
        ? 'MEMO: The box of hints is to remain in the skip. This means you.'
        : 'LOST: half a memory. If found, please forget.',
    )
  }
  if (f.m_solved) {
    m.push(
      f.m_cheated
        ? 'MEMO: Do not climb the sidebar. It is load-bearing.'
        : 'MEMO: Room 7 is closed until further notice. Do not ask why. Do not ask about Cubicle B.',
    )
  }
  if (f.h_solved) {
    m.push('NOTICE: Form 7B is a toilet risk assessment. Please stop asking Facilities about it.')
  }
  if (f.o_solved) {
    m.push(
      f.o_cheated
        ? 'MEMO: The New Game button is NOT a boat. Please stop sailing it.'
        : 'NOTICE: The carrots in the lighthouse are now licensed. Do not eat colleagues.',
    )
  }
  return m
}

export default {
  id: 'office',
  name: 'Department of Impossible Administration',
  walk: [
    [20, 442],
    [940, 442],
    [952, 532],
    [8, 532],
  ],
  depth: [430, 530, 0.92, 1.08],
  web: 'tr',
  music: 'office',
  cameoSpot: [560, 482],
  entries: {
    start: [440, 488],
    valley: [897, 470],
    city: [897, 470],
    ocean: [897, 470],
    mount: [897, 470],
    helpdesk: [897, 470],
  },
  onEnter(g) {
    const f = g.st.f
    if (f.solved && !f.ack4471) {
      f.ack4471 = true
      g.say(...COMMITTEE[4471][f.cheated ? 'cheat' : 'normal'])
    }
    if (f.c_solved && !f.ack5502) {
      f.ack5502 = true
      g.say(...COMMITTEE[5502][f.c_cheated ? 'cheat' : 'normal'])
    }
    if (f.o_solved && !f.ack6603) {
      f.ack6603 = true
      g.say(...COMMITTEE[6603][f.o_cheated ? 'cheat' : 'normal'])
    }
    if (f.m_solved && !f.ack7704) {
      f.ack7704 = true
      g.say(...COMMITTEE[7704][f.m_cheated ? 'cheat' : 'normal'])
    }
    if (f.h_solved && !f.ack8805) {
      f.ack8805 = true
      g.say(...COMMITTEE[8805].normal)
    }
  },
  eyes: [
    [628, 330],
    [652, 330],
    [765, 410],
    [395, 370],
    [419, 370],
  ],

  objects: [
    {
      id: 'cal',
      name: 'Calendar',
      r: [30, 40, 80, 100],
      at: [70, 458],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.c_solved
              ? 'Two Tuesdays and a Wednesday. Wednesday came out of hiding when the City finished something. Payroll is cautiously optimistic.'
              : 'Three Tuesdays at once. Payroll is furious. Wednesday has gone into hiding.',
          ),
        take: 'Removing a Tuesday needs a permit. And there are three of them.',
      },
    },
    {
      id: 'colin',
      name: 'Colin',
      the: 'Colin',
      voice: 'Colin',
      speak: [135, 150],
      color: '#b8f5c0',
      r: [80, 172, 112, 82],
      at: [150, 458],
      on: {
        inspect: 'Colin. A perfectly normal human. Everyone watches him with deep suspicion.',
        talk: (g) => {
          const f = g.st.f
          if (f.m_met && !f.m_refGiven && !g.has('reference')) {
            return g.say(
              [
                'Inspector',
                'Colin, HR on Mount Bureaucracy want a reference from my previous employer.',
              ],
              ['Colin', 'A reference? For you? Of course. One normal reference, coming up.'],
              'Colin writes: "To whom it may concern. The Inspector is perfectly normal. Signed, Colin (also normal)."',
              () => g.give('reference'),
            )
          }
          const set = colinSet(g.st.f)
          g.st.f.colin = ((g.st.f.colin || 0) + 1) % set.length
          const L = set[g.st.f.colin]
          g.say(['Colin', L[0]], L[1], ['Colin', "I'm perfectly normal. Everyone says so."], () =>
            g.learn('normal'),
          )
        },
        tea: (g) =>
          g.say(
            ['Colin', 'No thanks. Had a normal cup earlier. Normal temperature.'],
            'Someone across the office notes this down.',
          ),
        take: (g) =>
          g.say(['Colin', "Please don't. I'm normal. Normal people don't get pocketed."]),
        item: {
          moustache: (g) =>
            g.say(
              'Colin puts on the emergency moustache. The office relaxes slightly. He looks much less normal now.',
              ['Colin', 'Can I keep it?'],
              ['Inspector', 'Department property.'],
            ),
        },
      },
    },
    {
      id: 'notice',
      name: 'Noticeboard',
      r: [250, 70, 70, 90],
      at: [285, 458],
      on: {
        inspect: (g) => {
          const m = memos(g.st.f)
          g.look(
            'A resignation letter. "Dear all, I quit. Lighting up nights for nothing. Regards, the Moon."',
          )
          if (m.length) g.say(...m.map((x) => `Pinned beside it: ${x}`))
        },
        take: "It's evidence. Of what, nobody knows.",
      },
    },
    {
      id: 'poster',
      name: 'Committee poster',
      voice: 'The Committee',
      speak: [440, 44],
      color: '#ffd23f',
      r: [360, 60, 160, 130],
      at: [440, 458],
      on: {
        inspect:
          'THE COMMITTEE OF FLOATING EYEBROWS IS WATCHING. They approve all changes to reality. They are permanently furrowed.',
        talk: (g) => {
          const f = g.st.f
          if (cheated(f)) return g.say('The eyebrows furrow at you, specifically. They remember.')
          if (f.c_solved)
            return g.say('The eyebrows rise a full millimetre. A Departmental record.')
          g.say(
            'The eyebrows rise very slightly. That is the most approval you will get this year.',
          )
        },
        stamp: {
          APPROVED:
            "You approve the Committee. The eyebrows lower in disgust. Nobody approves the Committee. That's their job.",
        },
      },
    },
    {
      id: 'desk',
      name: 'Your desk',
      the: 'your desk',
      r: [270, 320, 290, 110],
      at: [420, 458],
      on: {
        inspect: (g) =>
          g.look(
            g.has('form7a')
              ? 'My desk. JUNIOR REALITY INSPECTOR. Form 7A is framed on the wall above it. Not Form 7B. Never Form 7B.'
              : 'My desk. JUNIOR REALITY INSPECTOR. The drawers hold three paperclips and a sense of foreboding.',
          ),
      },
    },
    {
      id: 'tray',
      name: 'In-tray',
      r: [296, 284, 92, 40],
      at: [342, 458],
      on: {
        inspect: (g) => {
          const f = g.st.f
          if (!f.report) {
            return g.look(
              'My in-tray. One incident report, marked URGENT, VERY URGENT and ALSO URGENT.',
            )
          }
          if (f.h_solved && !f.h_form78) {
            return g.look('My in-tray. One form, marked URGENT. It is a Form 78. Of course it is.')
          }
          if (f.h_form78) return g.look('Empty. No Form 79. Yet.')
          if (f.m_solved && !f.h_report) {
            return g.look(
              'Incident 8805. It says only: PLEASE HOLD. There is a telephone number at the bottom. It is very long.',
            )
          }
          if (f.o_solved && !f.m_report) {
            return g.look(
              'Incident 7704. Marked URGENT, and stapled to a smaller form marked PERMIT TO BE URGENT.',
            )
          }
          if (f.c_solved && !f.o_report) {
            return g.look(
              'Incident 6603. Marked URGENT, and also WET. The paper is damp and smells of the sea.',
            )
          }
          if (f.solved && !f.c_report) {
            return g.look(
              'Another one. Incident 5502, marked URGENT, VERY URGENT, ALSO URGENT and SEE PREVIOUS.',
            )
          }
          g.look('My in-tray. Empty, like a Tuesday. Any of them.')
        },
        take: (g) => {
          const f = g.st.f
          if (!f.report) {
            f.report = true
            g.give('report')
            return g.say(
              'You take Incident Report 4471: "Valley of Incorrect Weather. Rain falling upward."',
              ['Inspector', 'Someone has to sort it out. Me, specifically.'],
              'The lift goes sideways to anywhere. It may want to see the report.',
            )
          }
          if (f.solved && !f.c_report) {
            f.c_report = true
            g.st.incident = '5502'
            g.give('report5502')
            return g.say(
              'You take Incident Report 5502: "City of Forgotten Ideas. Unfinished thoughts piling up in the streets. The Door of Unfinished Thoughts is jammed. Please finish something."',
              ['Inspector', 'Finish something. In this Department. Ha.'],
            )
          }
          if (f.c_solved && !f.o_report) {
            f.o_report = true
            g.st.incident = '6603'
            g.give('report6603')
            return g.say(
              'You take Incident Report 6603: "Ocean of Administrative Forms. A form that does not exist has been reported missing. Please find it."',
              ['Inspector', "Find a form that doesn't exist. Right. Bring a towel."],
            )
          }
          if (f.o_solved && !f.m_report) {
            f.m_report = true
            g.st.incident = '7704'
            g.give('report7704')
            return g.say(
              'You take Incident Report 7704: "Mount Bureaucracy. The Summit Permit Office is closed until someone submits a Summit Permit, which can only be obtained at the Summit. Please climb it."',
              ['Inspector', 'Circular. Lovely. Bring crampons.'],
            )
          }
          if (f.m_solved && !f.h_report) {
            f.h_report = true
            g.st.incident = '8805'
            g.give('report8805')
            return g.say(
              'You take Incident Report 8805: "The Helpdesk. Room 7 is closed. Facilities may be contacted by telephone only, via the Helpdesk. Calls may be recorded, ignored, or both."',
              [
                'Inspector',
                'Room 7. Cubicle B. This is it. The Holy Form 7B. I just have to ring a helpdesk.',
              ],
              ['Inspector', 'How hard can that be?'],
              'Somewhere in the building, hold music begins to play, softly, as if it has been waiting for this.',
            )
          }
          if (f.h_solved && !f.h_form78) {
            f.h_form78 = true
            g.give('form78')
            return g.say('You pick up Form 78.', () => g.curtain())
          }
          g.look('Empty. I checked underneath. Also empty.')
        },
      },
    },
    {
      id: 'cabinet',
      name: 'Filing cabinet',
      r: [590, 250, 90, 190],
      at: [630, 458],
      on: {
        inspect:
          'Forms are filed under F, under their numbers, and under "Forms, numbered, filed under F".',
        take: (g) => {
          if (g.st.f.form12)
            return g.look('The rest is all Form 12-B: Application to Apply. I leave it.')
          g.st.f.form12 = true
          g.give('form12')
          g.say('You find Form 12: Application for a Stamp. It was filed under "Probably Fine".')
        },
      },
    },
    {
      id: 'urn',
      name: 'Tea urn',
      teaSource: true,
      r: [600, 168, 72, 84],
      at: [640, 458],
      on: {
        inspect: 'The union-issued tea urn. Permanently stewing. Strong enough to calm weather.',
        tea: (g) => {
          if (g.st.tea) return g.look('Teapot is already full. Union rules: one pot at a time.')
          g.st.tea = true
          g.say("You fill the union-issued emergency teapot. It's hot enough to negotiate with.")
        },
        take: "Union property. Touch it and there'll be a strike.",
      },
    },
    {
      id: 'machine',
      name: 'Stamp-O-Matic',
      the: 'the Stamp-O-Matic',
      voice: 'Stamp-O-Matic',
      speak: [765, 200],
      color: '#ffe14d',
      r: [705, 222, 120, 218],
      at: [765, 458],
      on: {
        inspect:
          'The Stamp-O-Matic. It dispenses stamps. It has one eye, and the eye has opinions.',
        talk: (g) =>
          g.say([
            'Stamp-O-Matic',
            g.st.stamps.includes('PENDING')
              ? 'YOU HAVE ALL AVAILABLE STAMPS. YOUR NEXT STAMP IS... PENDING.'
              : g.st.stamps.includes('TRANSFERRED')
                ? 'THE NEXT STAMP IS IN THE POST. ASK A PELICAN. DO NOT WATCH THE PELICAN.'
                : g.st.stamps.includes('DENIED')
                  ? 'THE NEXT STAMP IS IN THE CITY OF FORGOTTEN IDEAS. I FORGET WHO HAS IT.'
                  : 'STAMPS ISSUED ONLY ON RECEIPT OF FORM 12, DULY APPROVED. HAVE A STAMPTASTIC DAY.',
          ]),
        take: (g) =>
          g.say([
            'Stamp-O-Matic',
            'I AM NOT A STAMP. I AM A STAMP PROVIDER. THE DISTINCTION IS LEGAL.',
          ]),
        stamp: {
          APPROVED: (g) =>
            g.say(['Stamp-O-Matic', 'MACHINE APPROVED. THANK YOU. I WILL TELL MY MOTHER.']),
          DENIED: (g) =>
            g.say(['Stamp-O-Matic', 'DENYING THE DISPENSER OF DENIAL IS A PARADOX. PLEASE STOP.']),
        },
        item: {
          form12: (g) => {
            if (!g.st.f.f12ok) {
              return g.say([
                'Stamp-O-Matic',
                'FORM 12 NOT APPROVED. APPLICATIONS MUST BE APPROVED. BY SOMEONE. ANYONE.',
              ])
            }
            g.drop('form12')
            g.addStamp('DENIED')
            g.say(
              [
                'Stamp-O-Matic',
                'FORM 12 ACCEPTED. ISSUING ONE (1) DENIED STAMP. USE WISELY. OR WIDELY. THE MANUAL IS UNCLEAR.',
              ],
              "You got the DENIED stamp. It's heavier than APPROVED. Saying no always is.",
            )
          },
        },
      },
    },
    {
      id: 'lift',
      name: 'Lift (goes sideways)',
      the: 'the lift',
      voice: 'Lift',
      speak: [897, 130],
      color: '#d9ccff',
      exit: 'valley',
      r: [850, 150, 95, 290],
      at: [897, 456],
      go: (g) => {
        const dests = []
        if (g.has('report')) dests.push(['Valley of Incorrect Weather', () => g.travel('valley')])
        if (g.has('report5502')) dests.push(['City of Forgotten Ideas', () => g.travel('city')])
        if (g.has('report6603'))
          dests.push(['Ocean of Administrative Forms', () => g.travel('ocean')])
        if (g.has('report7704')) dests.push(['Mount Bureaucracy', () => g.travel('mount')])
        if (g.has('report8805')) dests.push(['The Helpdesk', () => g.travel('helpdesk')])
        if (!dests.length) {
          return g.say([
            'Lift',
            'DESTINATION? ... NO INCIDENT REPORT, NO DESTINATION. SIDEWAYS IS A PRIVILEGE.',
          ])
        }
        if (dests.length === 1) return dests[0][1]()
        g.say(['Lift', 'DESTINATION? PLEASE STATE YOUR SIDEWAYS.'], () =>
          g.choices([
            ...dests,
            ['Stay here', () => g.say(['Lift', 'VERY WELL. GOING NOWHERE. SIDEWAYS.'])],
          ]),
        )
      },
      on: {
        inspect:
          'The Department lift. It only travels sideways. Nobody knows where the stairs went.',
      },
    },
  ],

  draw(d, now, g) {
    const { ctx } = d
    const f = g.st.f
    ctx.fillStyle = '#f4b52c'
    ctx.fillRect(0, 0, 960, 540)
    ctx.fillStyle = '#e8961c'
    for (let x = 0; x < 960; x += 48) ctx.fillRect(x, 0, 20, 400)
    ctx.fillStyle = '#14837a'
    ctx.fillRect(0, 400, 960, 140)
    ctx.fillStyle = '#d6337f'
    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < 4; j++) if ((i + j) % 2) ctx.fillRect(i * 48, 400 + j * 35, 48, 35)
    }
    d.cut(d.R(-5, 392, 970, 12), '#7a3b12')

    // calendar
    d.piv(70, 40, d.wob(1.3, 0.05), () => {
      d.cut(d.R(-40, 0, 80, 100), '#fff7e0')
      const days = g.st.f.c_solved
        ? ['TUESDAY', 'TUESDAY', 'WEDNESDAY']
        : ['TUESDAY', 'TUESDAY', 'TUESDAY']
      days.forEach((day, i) =>
        d.txt(
          day,
          0,
          26 + i * 24,
          day === 'WEDNESDAY' ? 11 : 13,
          day === 'WEDNESDAY' ? '#14837a' : '#c21d2a',
        ),
      )
    })

    // Colin, peering over his partition
    const cb = Math.round(Math.sin(d.T * 1.7)) * 3
    d.cut(d.R(92, 238 + cb, 86, 30), '#6f7782')
    d.cut(d.E(135, 210 + cb, 29, 33), '#f2c9a0')
    d.cut(d.P(106, 200 + cb, 112, 180 + cb, 160, 178 + cb, 166, 200 + cb), '#6b4a2b')
    ctx.fillStyle = INK
    ctx.fillRect(122, 210 + cb, 5, 5)
    ctx.fillRect(143, 210 + cb, 5, 5)
    ctx.fillRect(126, 228 + cb, 18, 3)
    d.cut(d.R(30, 255, 200, 145), '#9aa3ad')
    d.txt('C. SMITH · NORMAL', 130, 285, 13, '#2c3138')

    // noticeboard
    d.cut(d.R(250, 70, 70, 90), '#b77a3d')
    d.piv(285, 115, d.wob(2, 0.06), () => {
      d.cut(d.R(-22, -30, 44, 58), '#ffffff', 2)
      d.txt('I QUIT', 0, -16, 11, INK)
      ctx.fillStyle = '#888'
      for (let i = 0; i < 4; i++) ctx.fillRect(-15, -4 + i * 7, 30, 2)
      d.txt('· the Moon', 0, 22, 9, INK)
    })
    memos(f).forEach((_, i) => {
      d.piv(262 + i * 46, 150 + i * 4, -0.2 + i * 0.35 + d.wob(2, 0.04, i), () => {
        d.cut(d.R(-14, -12, 28, 24), i ? '#ffd8e6' : '#fff3a8', 1.5)
        d.txt('MEMO', 0, -4, 7, '#c21d2a')
        ctx.fillStyle = '#999'
        ctx.fillRect(-9, 2, 18, 1.5)
        ctx.fillRect(-9, 6, 14, 1.5)
      })
    })
    // Form 7A, framed, once you have it
    if (g.has('form7a')) {
      d.cut(d.R(286, 196, 52, 62), '#c9a24a', 3)
      d.cut(d.R(294, 204, 36, 46), '#ffffff', 2)
      d.txt('FORM', 312, 220, 9, INK)
      d.txt('7A', 312, 236, 14, '#c21d2a', 'Abril Fatface')
    }

    // Committee poster with floating eyebrows
    d.cut(d.R(360, 60, 160, 130), '#f7f0dc')
    d.txt('THE COMMITTEE', 440, 84, 16, '#c21d2a', 'Abril Fatface')
    d.txt('IS WATCHING', 440, 172, 16, '#c21d2a', 'Abril Fatface')
    ctx.lineCap = 'round'
    ctx.lineWidth = 7
    ctx.strokeStyle = INK
    const angry = cheated(f)
    const lift = !angry && f.solved ? -6 : 0
    if (angry) ctx.strokeStyle = '#8b1a1a'
    for (let i = 0; i < 3; i++) {
      const ex = 395 + i * 45
      const ey = 128 + lift + Math.sin(d.T * (angry ? 5 : 2) + i) * (angry ? 3 : 9)
      ctx.beginPath()
      if (angry) {
        ctx.moveTo(ex - 14, ey - 7)
        ctx.lineTo(ex, ey + 2)
        ctx.moveTo(ex + 4, ey + 2)
        ctx.lineTo(ex + 18, ey - 7)
      } else {
        ctx.moveTo(ex - 14, ey)
        ctx.quadraticCurveTo(ex - 7, ey - 9, ex, ey - 2)
        ctx.moveTo(ex + 4, ey - 2)
        ctx.quadraticCurveTo(ex + 11, ey - 9, ex + 18, ey)
      }
      ctx.stroke()
    }
    ctx.strokeStyle = INK

    // desk
    d.cut(d.R(285, 330, 18, 100), '#6b3a1a')
    d.cut(d.R(530, 330, 18, 100), '#6b3a1a')
    d.cut(d.R(300, 340, 230, 66), '#9b5a2a')
    d.cut(d.R(270, 318, 290, 22), '#b8692e')
    d.cut(d.R(420, 300, 92, 18), '#e9d27a', 2)
    d.txt('JR. INSPECTOR', 466, 309, 10, INK)
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(535, 316)
    ctx.lineTo(522, 270)
    ctx.lineTo(545, 248)
    ctx.stroke()
    d.piv(545, 248, 0.5 + d.wob(1.5, 0.08), () =>
      d.cut(d.P(-20, 0, 20, 0, 10, -26, -10, -26), '#2bb673'),
    )
    if (
      !f.report ||
      (f.solved && !f.c_report) ||
      (f.c_solved && !f.o_report) ||
      (f.o_solved && !f.m_report) ||
      (f.m_solved && !f.h_report) ||
      (f.h_solved && !f.h_form78)
    ) {
      d.piv(342, 292, d.wob(3, 0.04), () => {
        d.cut(d.R(-32, -6, 64, 14), '#ffffff', 2)
        d.txt('URGENT', 0, 1, 10, '#c21d2a')
      })
    }
    d.cut(d.P(300, 318, 384, 318, 378, 298, 306, 298), '#c9c9d6')

    // filing cabinet, tea urn on top
    d.cut(d.R(590, 250, 90, 190), '#6d7f8f')
    const lab = ['F', '12', 'F/12']
    for (let i = 0; i < 3; i++) {
      const open = !f.form12 && i === 1 ? Math.round(Math.sin(d.T * 1.2) + 1) * 3 : 0
      d.cut(d.R(598 + open, 262 + i * 58, 74, 48), '#8497a8')
      d.cut(d.R(624 + open, 280 + i * 58, 22, 8), '#c9d3dc', 2)
      d.txt(lab[i], 635 + open, 304 + i * 58, 11, INK)
    }
    d.cut(d.R(610, 196, 50, 54), '#c0c7cf')
    d.cut(d.E(635, 196, 25, 10), '#dfe4ea')
    d.cut(d.R(658, 232, 14, 7), '#9aa3ad', 2)
    d.txt('UNION', 635, 222, 11, '#c21d2a')
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(255,255,255,.85)'
    for (let i = 0; i < 2; i++) {
      const sx = 625 + i * 18
      ctx.beginPath()
      ctx.moveTo(sx, 182)
      ctx.bezierCurveTo(sx - 10, 170 - Math.sin(d.T * 3 + i) * 4, sx + 10, 160, sx, 148)
      ctx.stroke()
    }

    // Stamp-O-Matic
    d.cut(d.R(705, 240, 120, 200), '#d62b3b')
    d.cut(d.E(765, 240, 60, 22), '#ee6676')
    if (Math.floor(now / 160) % 25 === 0) {
      ctx.lineWidth = 4
      ctx.strokeStyle = INK
      ctx.beginPath()
      ctx.moveTo(745, 276)
      ctx.lineTo(785, 276)
      ctx.stroke()
    } else d.eye(765, 276, 17)
    d.cut(d.R(735, 330, 60, 10), INK, 2)
    d.txt('STAMP-O-MATIC', 765, 380, 14, '#fff3c4', 'Abril Fatface')
    d.cut(d.R(806, 196, 11, 44), '#8b8f97', 2)
    const puff = Math.floor(now / 400) % 3
    d.cut(d.E(812 + puff * 4, 186 - puff * 9, 8 + puff * 3, 6 + puff * 2), '#ffffff', 2)

    // lift
    d.cut(d.R(850, 150, 95, 290), '#5a4a8a')
    d.cut(d.R(860, 192, 37, 248), '#c9b8ff')
    d.cut(d.R(898, 192, 37, 248), '#c9b8ff')
    d.cut(d.R(864, 158, 66, 26), INK, 2)
    const ax = Math.sin(d.T * 3) * 8
    ctx.fillStyle = '#ffd23f'
    ctx.beginPath()
    ctx.moveTo(872 + ax, 171)
    ctx.lineTo(884 + ax, 164)
    ctx.lineTo(884 + ax, 178)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(922 - ax, 171)
    ctx.lineTo(910 - ax, 164)
    ctx.lineTo(910 - ax, 178)
    ctx.fill()
  },
}
