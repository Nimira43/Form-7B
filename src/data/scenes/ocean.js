// The Ocean of Administrative Forms (Incident 6603). Waves of paperwork; boats of rejected
// applications; a sea monster that is a giant stapler.
// Puzzle chain:
//   1. The Pelican Post has the PENDING stamp, but a watched parcel never arrives: walk away and ignore him.
//   2. The lighthouse carrots won't shine until licensed. Out-argue Taxation (comebacks: pelican, stapler, parcel).
//   3. The beam shows where the form that doesn't exist isn't. Stamp the absence PENDING.
//   4. The paper boat is stamped REJECTED: deny the rejection. Two negatives make a boat.
//   5. Stamp the Staplesaurus PENDING so it freezes, then sail out and fetch the form.
import { INK } from '../../engine/render.js'
import { drawPlayer } from '../../engine/player.js'

const PELICAN_X = 330
const BOAT_HOME = [500, 426]
const FORM_AT = [790, 266]

const touchPelican = (g) => {
  g.anim.pelicanLast = performance.now()
}

const CARROTS = {
  intro: [['Carrots', "Evening, Inspector! We're the lighthouse carrots. We help people see."]],
  options: [
    {
      text: 'Why is your light off?',
      when: (g) => !g.st.f.o_licensed,
      lines: [
        [
          'Carrots',
          "We're not licensed to be sentient. Taxation says unlicensed vegetables can't operate machinery.",
        ],
        ['Carrots', "Or think. We're doing both illegally."],
      ],
    },
    {
      text: "Can you help me find a form that doesn't exist?",
      when: (g) => !g.st.f.o_licensed,
      lines: (g) => {
        g.st.f.o_metCarrots = true
        return [
          [
            'Carrots',
            'Course we can! Carrots help you see. Everyone knows that. But not till we are licensed.',
          ],
          ['Carrots', "Argue with Taxation for us, would you? It's the big grey one by the door."],
        ]
      },
    },
    {
      text: 'Do carrots really help you see?',
      lines: [
        ['Carrots', 'Absolutely. That is why we run the lighthouse. Nobody has ever checked.'],
      ],
    },
    {
      text: 'Thanks for the light.',
      when: (g) => g.st.f.o_licensed,
      lines: [['Carrots', "Thank YOU, Inspector. We're going to unionise next."]],
    },
    {
      text: 'Goodbye.',
      end: true,
      lines: [['Carrots', 'Mind the Staplesaurus! It staples people to things.']],
    },
  ],
}

// Taxation: the second opponent for the Argument System.
const MISSES = {
  noWrong: "Ideas aren't taxable. Carrots are.",
  beanie: 'Hats are taxed by the brim, you know.',
  inside: "Inside or outside, it's still a tax matter.",
  latin: 'Latin is a dead language. Dead languages are exempt. You are not.',
  normal: 'Normal is the highest tax band.',
  diva: 'Divas pay double.',
}
const TAX = {
  who: 'Taxation',
  intro: [
    ['Taxation', "You want the carrots licensed? Hah. Let's discuss it. Formally. With fees."],
  ],
  jabs: [
    {
      line: "Carrots can't be sentient. Where's their paperwork?",
      answer: 'post',
      hit: "In the post? Well... I can't argue with the post. Nobody can.",
      miss: MISSES,
    },
    {
      line: 'Sentience must be declared in triplicate.',
      answer: 'triplicate',
      hit: 'Triplicate? Stapled and everything? Curse your efficient stapling.',
      miss: MISSES,
    },
    {
      line: "And their licence form doesn't exist. You can't file a form that doesn't exist.",
      answer: 'pending',
      hit: "PENDING? Then it both exists and doesn't, and I have to process it. Oh no.",
      miss: MISSES,
    },
  ],
  mock: [
    "That'll be a fee for the wasted breath.",
    'Rejected. Next.',
    "Is that your final answer? It's taxable either way.",
  ],
  win: (g) => {
    g.st.f.o_licensed = true
    g.say(
      "Taxation grudgingly stamps the carrots' licence, then dissolves into a small refund.",
      ['Carrots', "WE'RE LICENSED! We're officially sentient! Lights on, lads!"],
      () => {
        g.st.f.o_light = true
        g.sfx('ding')
        g.say(
          "The lighthouse blazes. The beam sweeps across the Ocean of Administrative Forms, and stops on something that isn't there.",
          ['Inspector', "There. Exactly where the form isn't."],
        )
      },
    )
  },
  lose: (g, score, total) =>
    g.say(
      `Taxation wins the argument, ${total - score} to ${score}. It levies a small charge on your dignity.`,
      [
        'Inspector',
        'I need better comebacks. Something about the post... and stapling... and not being missing.',
      ],
    ),
}

function deliver(g) {
  g.say(
    'A parcel lands at your feet, delivered by a pelican who is very deliberately not looking at you.',
    [
      'Pelican',
      "Delivery for the Inspector who stopped waiting. Sign here. Or don't. It's pending either way.",
    ],
    () => {
      g.addStamp('PENDING')
      g.say(
        "You got the PENDING stamp. It puts things on hold: whatever you stamp both happens and doesn't, exists and doesn't.",
        ['Pelican', "Pending means it both exists and it doesn't. Like my pension."],
        ['Inspector', "So if something isn't missing... it's pending."],
        () => g.learn('pending'),
      )
    },
  )
}

function sail(g) {
  const f = g.st.f
  if (!f.o_boat) return g.look("I'd sink. It says REJECTED on the side, and the boat believes it.")
  if (!f.o_light)
    return g.look(
      "Sail where? It's paperwork as far as the eye can see. Something needs to light the way.",
    )
  if (!f.o_formPending) {
    return g.look(
      "I can see exactly where the form isn't. But you can't fetch a form that doesn't exist. Not yet.",
    )
  }
  if (!f.o_paused) {
    g.rumble()
    return g.say(
      'You push off. The Staplesaurus lunges out of the paperwork and staples your boat to the pier. CHOMP.',
      'You unstaple it, carefully. Something needs to put that stapler on hold.',
    )
  }
  g.say('You push off in the doubly negative boat, past the frozen Staplesaurus.', () => {
    g.anim.sail = performance.now()
    g.anim.block = true
    g.anim.hidePlayer = true
  })
}

function solve(g) {
  g.st.f.o_solved = true
  g.say(
    "You lean over the side and pick up the form that doesn't exist. It's pending, so it lets you.",
    [
      'Inspector',
      'It\'s... an index card. For Form 7B. "CATEGORY: FACILITIES." The rest is smudged.',
    ],
    ['Carrots', 'Facilities? Like... the lavatories?'],
    ['Inspector', "Let's not speculate."],
    () => {
      g.give('indexcard')
      g.end()
    },
  )
}

function finishCheat(g) {
  const st = g.st
  const f = st.f
  g.say(
    'The Inspector sails out across the Ocean of Administrative Forms on the New Game button.',
    "Everything the button touches becomes new again. The incident, being brand new, hasn't happened yet. The form that doesn't exist turns up in the wash.",
    () => {
      Object.assign(f, {
        o_licensed: true,
        o_light: true,
        o_formPending: true,
        o_boat: true,
        o_paused: true,
        o_solved: true,
        o_cheated: true,
      })
      if (!st.stamps.includes('PENDING')) st.stamps.push('PENDING')
      g.anim.block = false
      g.returnNewGame()
      g.give('indexcard')
      g.say(
        [
          'Inspector',
          'An index card for Form 7B. "CATEGORY: FACILITIES." And the button goes back. Slightly damp.',
        ],
        () => g.end('cheat'),
      )
    },
  )
}

// Paper gulls (scenery).
const gulls = [0, 1, 2].map((i) => ({ x: 200 + i * 260, y: 60 + i * 30, v: 0.03 + i * 0.01 }))

function drawBoat(d, x, y, fixed, withCelery, sink = 0) {
  const { ctx } = d
  d.piv(x, y + sink, (fixed ? 0 : 0.18) + d.wob(2, 0.05), () => {
    d.cut(d.P(-4, -10, -4, -64, -40, -14), '#ffffff', 2)
    d.cut(d.P(2, -10, 2, -54, 30, -14), '#f6f1e2', 2)
    d.cut(d.P(-58, -12, 58, -12, 40, 14, -40, 14), '#fdfbf3')
    ctx.save()
    ctx.translate(0, 1)
    ctx.rotate(-0.08)
    ctx.strokeStyle = '#d6202a'
    ctx.lineWidth = 2
    ctx.strokeRect(-36, -9, 72, 16)
    d.txt('REJECTED', 0, -1, 12, '#d6202a', 'Abril Fatface')
    ctx.restore()
    if (fixed) {
      ctx.save()
      ctx.rotate(0.12)
      ctx.strokeStyle = '#1b3fd6'
      ctx.lineWidth = 2
      ctx.strokeRect(-24, -2, 48, 14)
      d.txt('DENIED', 0, 5, 11, '#1b3fd6', 'Abril Fatface')
      ctx.restore()
    }
  })
  if (withCelery) drawPlayer(d, { x: x + 10, y: y - 6, path: [], face: 1 }, 0.55)
}

function drawNewGameBoat(d, x, y) {
  d.piv(x, y, d.wob(2, 0.06), () => {
    d.cut(() => {
      d.ctx.beginPath()
      d.ctx.roundRect(-60, -14, 120, 30, 4)
    }, '#fff8e4')
    d.txt('New game', 0, 1, 15, INK)
  })
  drawPlayer(d, { x: x - 8, y: y - 12, path: [], face: 1 }, 0.55)
}

export default {
  id: 'ocean',
  name: 'Ocean of Administrative Forms',
  walk: [
    [20, 446],
    [940, 446],
    [952, 532],
    [8, 532],
  ],
  depth: [440, 530, 0.9, 1.05],
  web: 'tr',
  music: 'ocean',
  cameoSpot: [600, 488],
  buttonSea: [420, 380],
  entries: { start: [840, 482], office: [840, 482] },
  eyes: [
    [84, 96],
    [104, 96],
    [610, 286],
    [646, 286],
    [190, 330],
    [214, 330],
  ],

  onEnter(g) {
    if (g.st.f.o_been) return
    g.st.f.o_been = true
    g.say(
      'The lift goes sideways, gets its feet wet, and opens onto a pier. Beyond it, paperwork rolls in from the horizon in great slow waves.',
      [
        'Inspector',
        "The Ocean of Administrative Forms. Somewhere out there is a form that doesn't exist. Easy.",
      ],
    )
  },

  tick(g, now) {
    const f = g.st.f
    const a = g.anim
    if (f.o_asked && !g.st.stamps.includes('PENDING') && !a.delivering) {
      if (a.pelicanLast === undefined) a.pelicanLast = now
      const away = Math.abs(g.player.x - PELICAN_X) > 220 && !g.player.path.length
      if (away && now - a.pelicanLast > 9000) {
        a.delivering = true
        deliver(g)
      }
    }
    if (a.sail && now - a.sail > 3800) {
      a.sail = null
      a.block = false
      a.hidePlayer = false
      solve(g)
    }
    if (a.buttonBoat && now - a.buttonBoat > 3800) {
      a.buttonBoat = null
      finishCheat(g)
    }
  },

  objects: [
    {
      id: 'sea',
      name: 'Ocean of Administrative Forms',
      the: 'the ocean',
      r: [0, 245, 960, 190],
      at: [480, 458],
      on: {
        inspect: 'Waves of paperwork as far as the eye can see. It smells of toner and regret.',
        take: "I'm not taking on a wave of paperwork. I've seen what happens to people who take on paperwork.",
        tea: 'You pour a little tea into the ocean. Somewhere, a form becomes slightly more legible.',
      },
    },
    {
      id: 'liftO',
      name: 'Lift back to the office',
      the: 'the lift',
      exit: 'office',
      r: [872, 280, 72, 164],
      at: [880, 458],
      on: {
        inspect:
          'The Department lift, standing at the end of a pier. It has never looked so out of place, and it lives in a field.',
      },
    },
    {
      id: 'lighthouse',
      name: 'Lighthouse',
      r: [36, 120, 112, 320],
      at: [110, 458],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.o_light
              ? 'The lighthouse beam sweeps the Ocean of Forms. Carrots really do help you see.'
              : 'A lighthouse run by sentient carrots. The light is off. The carrots are on strike, pending a licence.',
          ),
        talk: (g) => g.tree(CARROTS),
        take: "It's a lighthouse. My pocket dimension has a height limit.",
      },
    },
    {
      id: 'carrots',
      name: 'Lighthouse carrots',
      the: 'the carrots',
      voice: 'Carrots',
      speak: [96, 46],
      color: '#ffb347',
      r: [46, 60, 96, 66],
      at: [110, 458],
      on: {
        inspect: 'Three sentient carrots in the lantern room. They help people see. Allegedly.',
        talk: (g) => g.tree(CARROTS),
        take: (g) => g.say(['Carrots', "Oi! We're licensed. Or we will be."]),
        tea: (g) =>
          g.say([
            'Carrots',
            'Tea? We prefer a nice soak in water. Then a stew. No, wait. Not the stew.',
          ]),
      },
    },
    {
      id: 'taxation',
      name: 'Taxation',
      voice: 'Taxation',
      speak: [205, 270],
      color: '#c9c9d6',
      vis: (g) => !g.st.f.o_licensed,
      r: [160, 290, 90, 156],
      at: [250, 462],
      on: {
        inspect:
          'Taxation. A towering grey concept made of overdue forms. It refuses to license the carrots. It refuses most things.',
        talk: (g) => g.debate(TAX),
        take: (g) => g.say(['Taxation', 'Taking Taxation? Everyone tries. Nobody manages.']),
        tea: (g) => g.say(['Taxation', 'A bribe. Noted. Taxable.']),
        stamp: {
          DENIED: (g) => g.say(['Taxation', "Denied? That'll be a processing fee."]),
          APPROVED: (g) => g.say(['Taxation', 'Approval noted. Fee applies.']),
          PENDING: (g) => g.say(['Taxation', "Pending? Then I'll charge interest."]),
        },
      },
    },
    {
      id: 'pelican',
      name: 'Pelican Post',
      the: 'the pelican',
      voice: 'Pelican',
      speak: [PELICAN_X, 296],
      color: '#bfe3ff',
      r: [290, 314, 84, 132],
      at: [PELICAN_X + 30, 462],
      on: {
        inspect: (g) => {
          touchPelican(g)
          g.look(
            g.st.stamps.includes('PENDING')
              ? 'The Pelican Post. Its pouch is empty and it looks extremely satisfied.'
              : g.st.f.o_asked
                ? "The Pelican Post. My parcel is in his pouch. He's watching me watch him. That's the problem, isn't it."
                : "A pelican in a postman's cap. Its beak pouch holds a parcel with my name on it.",
          )
        },
        talk: (g) => {
          touchPelican(g)
          const f = g.st.f
          if (g.st.stamps.includes('PENDING')) {
            return g.say(['Pelican', 'Delivered. Signed for. Pending ever since.'])
          }
          if (!f.o_asked) {
            f.o_asked = true
            return g.say(
              [
                'Pelican',
                'Parcel for the Inspector. Contents: one PENDING stamp. Delivery status: pending.',
              ],
              ['Inspector', 'Can I have it?'],
              [
                'Pelican',
                "Course not. A watched parcel never arrives. Company policy. It's in the post.",
              ],
              () => g.learn('post'),
            )
          }
          g.say(
            ['Pelican', "Still pending. And you're watching it again. That resets the clock."],
            ['Inspector', 'A watched parcel never arrives. So... stop watching.'],
          )
        },
        take: (g) => {
          touchPelican(g)
          g.say(['Pelican', 'Snatching from the post is a federal offence. In several oceans.'])
        },
        tea: (g) => {
          touchPelican(g)
          g.say(['Pelican', 'Not while I am on my round. And I am always on my round.'])
        },
      },
    },
    {
      id: 'boat',
      name: 'Paper boat',
      the: 'the paper boat',
      vis: (g) => !g.anim.sail,
      r: [430, 372, 140, 72],
      at: [500, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.o_boat
              ? 'A boat made of rejected applications, now rejected AND denied. Two negatives make a seaworthy boat.'
              : 'A boat made of rejected applications, stamped REJECTED. It is sinking out of sheer shame. Somebody needs to reject the rejection.',
          ),
        take: sail,
        talk: sail,
        tea: 'You offer the boat some tea. It is already full of water, thank you.',
        stamp: {
          DENIED: (g) => {
            if (g.st.f.o_boat)
              return g.look('Denying it again would make three negatives. That is a submarine.')
            g.st.f.o_boat = true
            g.say(
              'You stamp DENIED over REJECTED. The boat considers the double negative, decides it has been accepted, and bobs up proudly.',
            )
          },
          APPROVED: "You approve a rejected boat. It's confused. It sinks a little further.",
          PENDING: "The boat's sinking is now pending. It sinks anyway, just more slowly.",
        },
      },
    },
    {
      id: 'stapler',
      name: 'Staplesaurus',
      voice: 'Staplesaurus',
      speak: [630, 170],
      color: '#d7dbe8',
      r: [560, 196, 150, 140],
      at: [630, 460],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.o_paused
              ? 'The Staplesaurus, frozen mid-chomp, pending further action. It may be some time.'
              : 'The Staplesaurus. A giant stapler rising out of the sea, snapping at anything made of paper. Which here is everything.',
          ),
        talk: (g) => {
          if (g.st.f.o_paused)
            return g.say('The Staplesaurus is pending. It cannot reply until further notice.')
          g.say(
            ['Staplesaurus', 'CHOMP. Three copies. CHOMP. Stapled. Triplicate. ALWAYS triplicate.'],
            ['Inspector', 'I filed it in triplicate.'],
            ['Staplesaurus', 'GOOD. CHOMP.'],
            () => g.learn('triplicate'),
          )
        },
        take: (g) =>
          g.say(
            ['Staplesaurus', 'CHOMP.'],
            'You withdraw your hand. All fingers present. Stapled together, but present.',
          ),
        stamp: {
          PENDING: (g) => {
            if (g.st.f.o_paused)
              return g.look('It is already pending. Any more pending and it will be cancelled.')
            g.st.f.o_paused = true
            g.say(
              'You stamp the Staplesaurus PENDING. It freezes mid-chomp, pending further action.',
              ['Inspector', 'It may be some time.'],
            )
          },
          DENIED: (g) => g.say(['Staplesaurus', 'CHOMP.'], 'It eats the stamp mark.'),
          APPROVED: (g) =>
            g.say(['Staplesaurus', 'APPROVED TO CHOMP. CHOMP.'], 'It takes this as permission.'),
        },
      },
    },
    {
      id: 'form',
      name: "The form that doesn't exist",
      the: "the form that doesn't exist",
      vis: (g) => g.st.f.o_light && !g.st.f.o_solved,
      r: [FORM_AT[0] - 50, FORM_AT[1] - 40, 100, 80],
      at: [800, 458],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.o_formPending
              ? "The form that doesn't exist, now pending. It flickers in and out, as if it can't decide. Just out of reach."
              : "Where the beam lands, there's a form-shaped absence. The one form that doesn't exist. I can see exactly where it isn't.",
          ),
        take: (g) =>
          g.look(
            g.st.f.o_formPending
              ? "It's bobbing out at sea, past the Staplesaurus. I'll need a boat."
              : "My hand goes straight through it. You can't take a form that doesn't exist.",
          ),
        stamp: {
          PENDING: (g) => {
            if (g.st.f.o_formPending)
              return g.look(
                'It is already pending. Pending it twice would just be procrastinating.',
              )
            g.st.f.o_formPending = true
            g.say(
              "You stamp the absence PENDING. The form flickers into partial existence: it now exists and doesn't, both at once.",
              ['Inspector', 'Now it exists enough to fetch. It is still out at sea, though.'],
            )
          },
          APPROVED: 'You approve the absence. It remains absent, but with confidence.',
          DENIED: "You deny the form that doesn't exist. It goes on not existing, harder.",
        },
      },
    },
  ],

  draw(d, now, g, dt) {
    const { ctx } = d
    const f = g.st.f
    const a = g.anim

    // sky
    const grad = ctx.createLinearGradient(0, 0, 0, 260)
    grad.addColorStop(0, '#8fcfe8')
    grad.addColorStop(1, '#ffe2b8')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 540)

    // paper gulls
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    for (const gl of gulls) {
      gl.x += dt * gl.v
      if (gl.x > 1000) gl.x = -40
      const flap = Math.sin(d.T * 6 + gl.x * 0.05) * 6
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.moveTo(gl.x - 18, gl.y - flap)
      ctx.lineTo(gl.x, gl.y + 4)
      ctx.lineTo(gl.x + 18, gl.y - flap)
      ctx.lineTo(gl.x, gl.y - 2)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }

    // the ocean: rows of drifting paper
    ctx.fillStyle = '#d9e4ee'
    ctx.fillRect(0, 248, 960, 200)
    for (let r = 0; r < 8; r++) {
      const y = 256 + r * 24
      const dir = r % 2 ? 1 : -1
      const off = (((now * 0.012 * dir + r * 37) % 72) + 72) % 72
      for (let x = -72 + off; x < 1000; x += 72) {
        const wy = y + Math.sin(d.T * 2 + x * 0.05 + r) * 4
        ctx.save()
        ctx.translate(x, wy)
        ctx.rotate(Math.sin(d.T * 1.5 + x * 0.03) * 0.08)
        ctx.fillStyle = r % 2 ? '#ffffff' : '#f6f1e2'
        ctx.fillRect(-28, -10, 56, 20)
        ctx.strokeStyle = 'rgba(27,20,16,.35)'
        ctx.lineWidth = 1.2
        ctx.strokeRect(-28, -10, 56, 20)
        ctx.strokeStyle = 'rgba(60,110,200,.3)'
        ctx.beginPath()
        ctx.moveTo(-22, -3)
        ctx.lineTo(22, -3)
        ctx.moveTo(-22, 3)
        ctx.lineTo(16, 3)
        ctx.stroke()
        ctx.restore()
      }
    }

    // the Staplesaurus
    const paused = f.o_paused
    const jaw = paused ? 0.35 : 0.15 + Math.abs(Math.sin(d.T * 3)) * 0.45
    d.piv(630, 330, paused ? 0 : d.wob(2, 0.05), () => {
      d.cut(d.R(-70, -40, 140, 44), '#7d8796')
      d.cut(d.E(-70, -18, 18, 22), '#5b6472')
      d.piv(-70, -40, -jaw, () => {
        d.cut(d.R(0, -28, 150, 30), '#c94c4c')
        ctx.fillStyle = '#dfe4ea'
        for (let i = 0; i < 6; i++) ctx.fillRect(126 - i * 18, 0, 10, 6)
        d.eye(110, -16, 8)
        d.eye(132, -16, 8)
      })
      if (paused) {
        d.piv(40, -70, 0.2, () => {
          d.cut(d.R(-34, -12, 68, 24), '#ffe14d', 2)
          d.txt('PENDING', 0, 1, 12, '#d6202a', 'Abril Fatface')
        })
      }
    })

    // the form that doesn't exist
    if (f.o_light && !f.o_solved && !a.sail) {
      const [fx, fy] = FORM_AT
      ctx.save()
      if (f.o_formPending) {
        ctx.globalAlpha = 0.45 + Math.abs(Math.sin(now / 300)) * 0.45
        d.cut(d.R(fx - 26, fy - 34, 52, 68), '#ffffff', 2)
        d.txt('FORM', fx, fy - 18, 10, INK)
        d.txt('?', fx, fy + 6, 22, '#d6202a', 'Abril Fatface')
      } else {
        ctx.setLineDash([6, 5])
        ctx.strokeStyle = '#ffd23f'
        ctx.lineWidth = 3
        ctx.strokeRect(fx - 26, fy - 34, 52, 68)
      }
      ctx.restore()
    }

    // the lighthouse beam
    if (f.o_light) {
      const sweep = Math.sin(now / 1600) * 0.05
      const ang = Math.atan2(FORM_AT[1] - 92, FORM_AT[0] - 96) + sweep
      const len = 760
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgba(255,236,140,.28)'
      ctx.beginPath()
      ctx.moveTo(96, 92)
      ctx.lineTo(96 + Math.cos(ang - 0.07) * len, 92 + Math.sin(ang - 0.07) * len)
      ctx.lineTo(96 + Math.cos(ang + 0.07) * len, 92 + Math.sin(ang + 0.07) * len)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // boats: the sailing one, the button one, or the moored one
    if (a.sail) {
      const t = (now - a.sail) / 3800
      const k = t < 0.42 ? t / 0.42 : t < 0.58 ? 1 : 1 - (t - 0.58) / 0.42
      drawBoat(
        d,
        BOAT_HOME[0] + (FORM_AT[0] - BOAT_HOME[0]) * k,
        BOAT_HOME[1] + (FORM_AT[1] + 40 - BOAT_HOME[1]) * k,
        true,
        true,
      )
    } else {
      drawBoat(d, BOAT_HOME[0], BOAT_HOME[1], f.o_boat, false, f.o_boat ? 0 : 14)
    }
    if (a.buttonBoat) {
      const t = Math.min(1, (now - a.buttonBoat) / 3800)
      drawNewGameBoat(d, 420 + t * 520, 380 - Math.sin(t * Math.PI) * 120)
    }

    // the pier
    d.cut(d.R(-5, 436, 970, 110), '#9b6a3c')
    ctx.strokeStyle = 'rgba(60,30,10,.45)'
    ctx.lineWidth = 2
    for (let y = 452; y < 540; y += 18) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(960, y)
      ctx.stroke()
    }
    for (const x of [180, 420, 600, 760]) d.cut(d.R(x, 420, 14, 22), '#6b4320', 2)

    // the lighthouse, with three carrots in the lantern room
    d.cut(d.P(52, 440, 66, 130, 126, 130, 140, 440), '#ffffff')
    for (let i = 0; i < 4; i++) {
      const y0 = 160 + i * 72
      const y1 = y0 + 34
      const w0 = 37 + (y0 - 130) * 0.045
      const w1 = 37 + (y1 - 130) * 0.045
      d.cut(d.P(96 - w0, y0, 96 + w0, y0, 96 + w1, y1, 96 - w1, y1), '#d6202a', 2)
    }
    d.cut(d.R(56, 120, 80, 12), INK, 2)
    d.cut(d.R(64, 64, 64, 56), f.o_light ? '#fff38a' : '#bcd6e0', 2)
    for (let i = 0; i < 3; i++) {
      const cx = 76 + i * 20
      d.piv(cx, 112, d.wob(3, 0.08, i), () => {
        d.cut(d.P(-7, -30, 7, -30, 0, 0), '#ff8a1e', 1.5)
        ctx.strokeStyle = '#2f8a2f'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(0, -30)
        ctx.lineTo(-4, -38)
        ctx.moveTo(0, -30)
        ctx.lineTo(4, -38)
        ctx.stroke()
        ctx.fillStyle = INK
        ctx.fillRect(-4, -22, 2, 2)
        ctx.fillRect(2, -22, 2, 2)
      })
    }
    d.cut(() => {
      ctx.beginPath()
      ctx.ellipse(96, 64, 36, 22, 0, Math.PI, 0)
      ctx.closePath()
    }, '#d6202a')
    d.cut(d.R(84, 396, 24, 44), '#6b4320', 2)

    // Taxation, by the lighthouse door
    if (!f.o_licensed) {
      d.piv(205, 446, d.wob(1.2, 0.03), () => {
        for (let i = 0; i < 6; i++)
          d.cut(d.R(-36 + (i % 2) * 6, -150 + i * 24, 66, 26), i % 2 ? '#a9adb8' : '#c3c6cf', 2)
        d.eye(-12, -118, 7)
        d.eye(12, -118, 7)
        ctx.strokeStyle = '#d6b84a'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(12, -118, 11, 0, Math.PI * 2)
        ctx.moveTo(22, -112)
        ctx.lineTo(28, -90)
        ctx.stroke()
        ctx.strokeStyle = INK
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(-10, -96)
        ctx.lineTo(10, -96)
        ctx.stroke()
        d.txt('%', -26, -160 + Math.sin(d.T * 3) * 4, 18, '#6b6f7a', 'Abril Fatface')
        d.txt('£', 30, -150 + Math.cos(d.T * 3) * 4, 18, '#6b6f7a', 'Abril Fatface')
      })
    }

    // the Pelican Post on its mooring post
    d.cut(d.R(PELICAN_X - 8, 380, 16, 64), '#6b4320', 2)
    const looking =
      !g.st.stamps.includes('PENDING') && f.o_asked ? now - (a.pelicanLast || 0) < 9000 : true
    d.piv(PELICAN_X, 372, d.wob(1.8, 0.04), () => {
      d.cut(d.E(0, -14, 28, 22), '#ffffff')
      ctx.save()
      if (!looking) ctx.scale(-1, 1)
      d.cut(d.R(-6, -62, 12, 40), '#ffffff', 2)
      d.cut(d.E(0, -66, 13, 12), '#ffffff')
      d.cut(d.R(-12, -84, 24, 10), '#1b3fd6', 2)
      d.cut(d.R(-14, -76, 30, 4), '#132c99', 1.5)
      d.cut(d.P(8, -68, 52, -62, 8, -60), '#ff9f1c', 2)
      if (!g.st.stamps.includes('PENDING')) {
        d.cut(d.E(30, -56, 20, 10), '#ffb85c', 2)
        d.cut(d.R(22, -60, 16, 10), '#a8743f', 1.5)
      }
      ctx.fillStyle = INK
      ctx.fillRect(3, -70, 4, 4)
      ctx.restore()
      if (!looking) d.txt('♪', -30, -80 + Math.sin(d.T * 4) * 4, 18, INK)
    })

    // lift door at the end of the pier
    d.cut(d.R(876, 284, 64, 160), '#5a4a8a')
    d.cut(d.R(886, 298, 44, 146), '#c9b8ff')
    d.txt('DEPT.', 908, 291, 11, '#ffd23f')
  },
}
