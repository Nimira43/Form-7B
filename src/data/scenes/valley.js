// The Valley of Incorrect Weather: rain falls upward, thunder apologises.
// Puzzle: deny the rain, calm the cloud with tea, deny the signpost's position.
import { INK } from '../../engine/render.js'

const rainDir = (f) => {
  if (f.solved) return 'down'
  if (!f.denied) return 'up'
  if (!f.calm) return 'none'
  return f.sign ? 'down' : 'up'
}

const TREE_LINES = [
  'Cogito ergo brush.',
  'Free will is plaque!',
  'Kant.',
  'Can.',
  'Is a bristle that falls unheard still a bristle?',
  'You were always a determinist.',
  'I had no choice!',
]

const fishX = (now) => (((now / 1000) * 70) % 1500) - 250

const NIGEL = {
  intro: [
    [
      'Nigel',
      'Halt! I am NIGEL THE MIGHTY, wizard of the fourth circle. Possibly fifth. I lost count.',
    ],
  ],
  options: [
    {
      text: 'How do I fix the upward rain?',
      lines: [
        [
          'Nigel',
          "Simple. Reverse the polarity of the sky. I'd do it myself, but I left my wand in my other cone.",
        ],
      ],
    },
    {
      text: "What's wrong with that signpost?",
      lines: [
        ['Nigel', 'Signs are liars, Inspector. Never approve a liar. Deny it to its face!'],
        ['Nigel', '...Or was that sandwiches? It was one of the two.'],
      ],
    },
    {
      text: 'The cloud seems upset.',
      when: (g) => g.st.f.denied && !g.st.f.calm,
      lines: [
        [
          'Nigel',
          'Clouds are emotional creatures. Nothing calms a cloud like a nice cup of tea. Or a fireball. Mostly the fireball.',
        ],
      ],
    },
    {
      text: 'Are you actually a wizard?',
      lines: [
        ['Nigel', 'Observe!'],
        'Nigel wiggles slightly. Nothing happens.',
        ['Nigel', "There. I've made it Tuesday. Somewhere."],
      ],
    },
    {
      text: 'Goodbye.',
      end: true,
      lines: (g) => [
        ['Nigel', 'Farewell! Remember: when in doubt, shout at it in Latin.'],
        () => g.learn('latin'),
      ],
    },
  ],
}

function solve(g) {
  g.st.f.solved = true
  g.say(
    ['Cloud', "Ahh. DOWN. Of course. It's so obvious when it's signposted."],
    ['Thunder', 'Sorry in advance—'],
    () => {
      g.rumble()
      g.say(
        ['Thunder', '—that was a celebratory one. Sorry.'],
        'A rainbow appears, with its colours in the correct order for once.',
        () =>
          g.cameo('satsuma-3', () =>
            g.say(
              'A fish swims through the sky holding paperwork. It drops a page into your pocket dimension. Nobody comments on this.',
              () => {
                g.give('form7a')
                g.say(
                  [
                    'Inspector',
                    'Form 7A. Not to be confused with the Holy Form 7B, which nobody has ever seen.',
                  ],
                  () => g.end(),
                )
              },
            ),
          ),
      )
    },
  )
}

// animated bits (not saved)
const drops = Array.from({ length: 34 }, () => ({
  x: 386 + Math.random() * 122,
  y: 176 + Math.random() * 256,
}))
const skySheep = Array.from({ length: 6 }, (_, i) => ({
  x: 60 + i * 150,
  y: Math.random() * 200,
  s: 0.4 + Math.random() * 0.5,
}))

function drawSheep(d, x, y, s) {
  const { ctx } = d
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const c of [
    [-8, 0],
    [0, -5],
    [8, 0],
    [0, 5],
  ]) {
    ctx.moveTo(c[0] + 9, c[1])
    ctx.arc(c[0], c[1], 9, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.ellipse(16, -2, 6, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawNigel(d) {
  d.piv(812, 468, d.wob(2, 0.07), () => {
    d.cut(d.P(-46, 0, 46, 0, 10, -122, -10, -122), '#ff7a1a')
    d.cut(d.P(-32, -42, 32, -42, 24, -66, -24, -66), '#ffffff')
    d.cut(d.R(-56, -8, 112, 12), '#e05a00')
    d.cut(d.P(-20, -84, 20, -84, 0, -30), '#f2f2f2', 2)
    d.eye(-8, -96, 6)
    d.eye(8, -96, 6)
    d.cut(d.P(-32, -110, 32, -110, 6 + Math.sin(d.T * 2) * 6, -190), '#6b3fd1')
    d.cut(d.E(0, -110, 40, 8), '#6b3fd1')
    d.ctx.fillStyle = '#ffe14d'
    for (const s of [
      [-8, -132],
      [6, -150],
      [-2, -165],
    ]) {
      d.ctx.beginPath()
      d.ctx.arc(s[0], s[1], 3, 0, Math.PI * 2)
      d.ctx.fill()
    }
  })
}

export default {
  id: 'valley',
  name: 'Valley of Incorrect Weather',
  // The notch keeps the inspector from walking through Nigel.
  walk: [
    [30, 442],
    [740, 424],
    [746, 490],
    [878, 490],
    [884, 420],
    [938, 418],
    [948, 532],
    [12, 532],
  ],
  depth: [415, 530, 0.8, 1.05],
  web: 'tl',
  music: 'valley',
  cameoSpot: [320, 490],
  peas: true,
  entries: { start: [120, 470], office: [110, 470] },
  eyes: [
    [598, 300],
    [612, 300],
    [658, 330],
    [672, 330],
    [721, 290],
    [735, 290],
    [216, 380],
    [240, 380],
  ],

  onEnter(g) {
    if (g.st.f.been) return
    g.st.f.been = true
    g.say(
      'The lift travels sideways for eleven minutes and opens onto the Valley of Incorrect Weather.',
      ['Inspector', 'Rain. Falling upward. And a cloud in a tie, looking very busy about it.'],
    )
    if (!g.st.stamps.includes('DENIED')) {
      g.say([
        'Inspector',
        'I may need a stamp that says no. The Stamp-O-Matic back at the office deals in those.',
      ])
    }
  },

  after(g) {
    const f = g.st.f
    if (f.calm && f.sign && !f.solved) solve(g)
  },

  objects: [
    // Listed first so it never steals clicks from the cloud it swims past.
    {
      id: 'fish',
      name: 'Fish with paperwork',
      the: 'the fish',
      vis: () => {
        const x = fishX(performance.now())
        return x > -60 && x < 1000
      },
      r: () => [fishX(performance.now()) - 40, 50, 100, 60],
      at: [480, 462],
      on: {
        inspect:
          "A fish swimming through the sky with paperwork. Nobody comments on this. I won't either.",
        talk: 'The fish is in a meeting.',
      },
    },
    {
      id: 'river',
      name: 'Vertical river',
      r: [892, 0, 56, 410],
      at: [910, 452],
      on: {
        inspect: 'The river flows vertically. Upwards. Anglers here just stand still and wait.',
        take: 'I scoop some river. It leaves, upwards, immediately.',
      },
    },
    {
      id: 'trees',
      name: 'Toothbrush trees',
      voice: ['Toothbrush', 'Other toothbrush'],
      speak: [665, 120],
      color: '#ff9fd0',
      r: [575, 175, 180, 245],
      at: [660, 446],
      on: {
        inspect:
          'A forest of giant toothbrushes, arguing about philosophy. The tall one is a determinist. It had no choice.',
        talk: (g) =>
          g.say(
            ['Toothbrush', 'Brushing is merely the illusion of cleanliness!'],
            ['Other toothbrush', "Speak for yourself. You've got plaque on your soul."],
            ['Inspector', "I'm not taking sides."],
          ),
        take: "They're rooted to the spot. Philosophically, at least.",
      },
    },
    {
      id: 'liftV',
      name: 'Lift back to the office',
      the: 'the lift',
      exit: 'office',
      r: [36, 250, 74, 178],
      at: [86, 452],
      on: {
        inspect: 'The Department lift, standing in a field. It goes sideways, back to the office.',
      },
    },
    {
      id: 'sign',
      name: 'Signpost',
      r: [168, 282, 124, 145],
      at: [285, 450],
      on: {
        inspect: (g) =>
          g.look(
            g.st.f.sign
              ? 'DOWN, pointing down. Unsettlingly sensible.'
              : 'A signpost saying DOWN, pointing firmly up. Signage is the root of all confusion.',
          ),
        take: "It's cemented in. Even its mistakes are permanent.",
        stamp: {
          DENIED: (g) => {
            if (g.st.f.sign)
              return g.look("It's correct now. Denying it again would just be bullying.")
            g.st.f.sign = true
            g.anim.signSpin = performance.now()
            g.say(
              "The signpost's position is denied. It spins round in shame and lands pointing the right way.",
              ['Inspector', 'DOWN now points down. Revolutionary.'],
            )
          },
          APPROVED: (g) =>
            g.say(
              g.st.f.sign
                ? 'You approve the corrected sign. It glows faintly with civic pride.'
                : 'You approve the sign. DOWN still points up. You have officially endorsed being wrong. Very departmental.',
            ),
        },
      },
    },
    {
      id: 'cloud',
      name: 'Cloud in a tie',
      the: 'the cloud',
      voice: 'Cloud',
      speak: [446, 34],
      color: '#ffffff',
      r: [330, 42, 232, 132],
      at: [446, 462],
      on: {
        inspect: (g) => {
          const f = g.st.f
          if (f.solved) return g.look('A cloud in a tie, raining downward with quiet satisfaction.')
          if (!f.denied)
            return g.look(
              'A cloud in a tie. Middle management. Raining upward with great professionalism.',
            )
          if (!f.calm)
            return g.look(
              'The cloud is sulking. Its tie is loosened. Sulking clouds are bad for morale.',
            )
          g.look('A calm cloud. It would rain down if it knew which way down was.')
        },
        talk: (g) => {
          const f = g.st.f
          if (f.solved) return g.say(['Cloud', 'Down! Who knew? Well, the sign did, eventually.'])
          if (!f.denied)
            return g.say([
              'Cloud',
              "Can't stop, Inspector. Rain quota. Up is the new down, they said at the briefing.",
            ])
          if (!f.calm) {
            return g.say(
              ['Cloud', "DENIED? I filed in triplicate. I'm not raining another drop. Not one."],
              () => g.learn('triplicate'),
            )
          }
          g.say([
            'Cloud',
            "I'm raining DOWN, as signposted. If it's wrong, take it up with the sign.",
          ])
        },
        tea: (g) => {
          const f = g.st.f
          if (f.calm) return g.look('The cloud is already calm. Any calmer and it would be fog.')
          g.st.tea = false
          if (!f.denied) {
            return g.say(
              'The cloud sips the tea.',
              ['Cloud', "Lovely. Still raining upward, though. A quota's a quota."],
              'Your teapot is empty.',
            )
          }
          f.calm = true
          g.say('The cloud sips the union tea. Its tie straightens.', [
            'Cloud',
            "...Oh, that's nice. Fine. I'll rain. Properly. DOWN.",
          ])
          if (!f.sign)
            g.say('The rain starts again... upward.', [
              'Cloud',
              'What? The sign says that way is down.',
            ])
        },
        take: "I'd need a much bigger pocket dimension. Or a smaller cloud.",
        stamp: {
          DENIED: "You deny the cloud. It's still there, but now it has a grievance.",
          APPROVED: (g) =>
            g.say(
              'The cloud adjusts its tie.',
              ['Cloud', 'Thank you. Nobody ever approves of me.'],
              'Nothing else changes.',
            ),
        },
        item: {
          sheep: (g) =>
            g.say('You offer the snowflake back to the cloud.', [
              'Cloud',
              "Not until December. That one's off duty.",
            ]),
          report: (g) => g.say(['Cloud', "An incident report? I'm not an incident. I'm weather."]),
        },
      },
    },
    {
      id: 'thunder',
      name: 'Apologetic thunder',
      the: 'the thunder',
      voice: 'Thunder',
      speak: [615, 44],
      color: '#d7d0ff',
      r: [572, 58, 88, 66],
      at: [610, 446],
      on: {
        inspect:
          'A small thunder. It apologises before every rumble. Consistently, which is something.',
        talk: (g) =>
          g.say(['Thunder', "Sorry. Sorry in advance. I'm going to be quite loud in a—"], () => {
            g.rumble()
            g.say('RUMBLE.', ['Thunder', '—sorry.'])
          }),
        tea: (g) => g.say(['Thunder', "Oh, I couldn't. Sorry. Sorry for not drinking it."]),
        stamp: {
          DENIED: (g) =>
            g.say(['Thunder', "Sorry. You're right. Sorry."], () => g.rumble(), [
              'Thunder',
              'Sorry, that one slipped out.',
            ]),
        },
      },
    },
    {
      id: 'rain',
      name: 'Rain',
      vis: (g) => rainDir(g.st.f) !== 'none',
      r: [372, 178, 150, 250],
      at: [446, 462],
      on: {
        inspect: (g) =>
          g.look(
            rainDir(g.st.f) === 'up'
              ? 'Rain, falling upward from the puddle back into the cloud. Filed under: wrong.'
              : 'Rain, falling down. As nature intended. Filed under: finally.',
          ),
        take: 'I try to take some rain. It slips through my fingers. Upward.',
        stamp: {
          DENIED: (g) => {
            const f = g.st.f
            if (f.solved)
              return g.say('You deny the correct rain. The cloud gives you a look. You stop.')
            if (!f.denied) {
              f.denied = true
              return g.say(
                'The rain stops.',
                ['Cloud', 'DENIED?! I filed in triplicate! Fine. Not another drop. Not one.'],
                'The cloud is sulking.',
              )
            }
            g.say([
              'Cloud',
              "I'm raining DOWN, as signposted. If it's wrong, take it up with the sign.",
            ])
          },
          APPROVED: 'You approve the upward rain. Somewhere, a meteorologist weeps.',
        },
      },
    },
    {
      id: 'puddle',
      name: 'Puddle',
      r: [380, 424, 132, 34],
      at: [446, 470],
      on: {
        inspect: 'A puddle. Its contents are on their way back up. It looks emotionally drained.',
      },
    },
    {
      id: 'sheep',
      name: 'Snowflake (sheep)',
      the: 'the snowflake',
      vis: (g) => !g.st.f.sheep,
      r: [108, 448, 58, 36],
      at: [190, 476],
      on: {
        inspect: "A snowflake. Also a tiny sheep. It's having a lie-down.",
        talk: 'Baa. (A cold baa. Technically, a flurry.)',
        take: (g) => {
          g.st.f.sheep = true
          g.give('sheep')
          g.say("You pocket the snowflake. It doesn't melt. It just looks mildly annoyed.")
        },
      },
    },
    {
      id: 'nigel',
      name: 'Nigel the traffic cone',
      the: 'Nigel',
      voice: 'Nigel',
      speak: [812, 255],
      color: '#ffb347',
      r: [760, 280, 110, 190],
      at: [728, 476],
      on: {
        inspect:
          "A traffic cone in a wizard's hat. Calls himself Nigel the Mighty. Controls absolutely no magic.",
        talk: (g) => g.tree(NIGEL),
        tea: (g) =>
          g.say(
            ['Nigel', "A potion! ...It's tea. I knew that. Wizards know things."],
            ['Nigel', "I can't drink, mind. No mouth hole. I'll absorb it spiritually."],
          ),
        take: (g) => g.say(['Nigel', 'Unhand me! I am a wizard, not lost property.']),
        stamp: {
          APPROVED: (g) =>
            g.say(
              ['Nigel', 'Ha! Official recognition of my wizardry at last!'],
              "The stamp says APPROVED. It doesn't say what for.",
            ),
          DENIED: (g) => g.say(['Nigel', "You can't deny a wizard! ...Can you? Is there a form?"]),
        },
        item: {
          sheep: (g) =>
            g.say(
              ['Nigel', 'A familiar! Every wizard needs one.'],
              'The sheep looks at Nigel with pity. You keep the sheep.',
            ),
          moustache: (g) =>
            g.say(
              'Nigel wears the moustache.',
              ['Nigel', 'NOW I look like a real wizard.'],
              'He looks like a traffic cone with a moustache. You take it back.',
            ),
          kilo: (g) =>
            g.say(
              ['Nigel', "A confused kilogram. Give it here, I'll enchant it."],
              'Nothing happens. The kilogram is now more confused.',
            ),
        },
      },
    },
  ],

  draw(d, now, g, dt) {
    const { ctx } = d
    const f = g.st.f
    const grad = ctx.createLinearGradient(0, 0, 0, 420)
    grad.addColorStop(0, '#2ec4ff')
    grad.addColorStop(0.6, '#ff7ad9')
    grad.addColorStop(1, '#ffd166')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 540)

    for (const s of skySheep) {
      s.y += dt * 0.012
      s.x += Math.sin(now / 900 + s.s * 10) * 0.2
      if (s.y > 300) {
        s.y = -20
        s.x = Math.random() * 860
      }
      drawSheep(d, s.x, s.y, s.s)
    }

    // vertical river
    d.cut(d.R(895, -5, 50, 415), '#2f6bff')
    ctx.strokeStyle = 'rgba(255,255,255,.8)'
    ctx.lineWidth = 3
    const off = (d.T * 140) % 40
    for (let y = 410 + off; y > 0; y -= 40) {
      ctx.beginPath()
      ctx.moveTo(905, y - 40)
      ctx.quadraticCurveTo(920, y - 52, 935, y - 40)
      ctx.stroke()
    }

    d.cut(
      d.P(-10, 340, 180, 285, 360, 330, 560, 278, 760, 318, 970, 285, 970, 560, -10, 560),
      '#3fd16b',
    )

    if (f.solved) {
      const cols = ['#ff2d55', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#5e5ce6', '#bf5af2']
      ctx.lineWidth = 10
      cols.forEach((c, i) => {
        ctx.strokeStyle = c
        ctx.beginPath()
        ctx.arc(470, 430, 300 - i * 10, Math.PI, Math.PI * 2)
        ctx.stroke()
      })
    }

    // toothbrush trees, arguing
    const trees = [
      [605, 210, '#ff3b8d', 0],
      [665, 245, '#00c2a8', 1.7],
      [728, 200, '#8a5cff', 3.1],
    ]
    for (const tr of trees) {
      d.piv(tr[0], 420, d.wob(1.1, 0.06, tr[3]), () => {
        d.cut(d.R(-9, -tr[1], 18, tr[1]), tr[2])
        d.cut(d.R(-24, -tr[1] - 36, 48, 38), '#ffffff')
        ctx.strokeStyle = '#7fd6ff'
        ctx.lineWidth = 2
        for (let i = -18; i <= 18; i += 6) {
          ctx.beginPath()
          ctx.moveTo(i, -tr[1] - 32)
          ctx.lineTo(i, -tr[1] - 4)
          ctx.stroke()
        }
      })
    }
    const li = Math.floor(now / 3200) % TREE_LINES.length
    const tline = TREE_LINES[li]
    const tt = trees[li % 3]
    ctx.font = "13px 'Special Elite', serif"
    const tw = Math.min(ctx.measureText(tline).width + 26, 300)
    const bx = Math.min(Math.max(tt[0], tw / 2 + 8), 885 - tw / 2)
    const by = 420 - tt[1] - 62
    d.cut(d.E(bx, by, tw / 2, 18), '#ffffff', 2)
    d.txt(tline, bx, by + 1, 13, INK)

    d.cut(d.P(-10, 418, 970, 404, 970, 560, -10, 560), '#1fa85a')

    // lift door standing in the field
    d.cut(d.R(40, 258, 66, 168), '#5a4a8a')
    d.cut(d.R(50, 274, 46, 152), '#c9b8ff')
    d.txt('DEPT.', 73, 266, 11, '#ffd23f')

    // signpost
    d.cut(d.R(222, 300, 14, 125), '#8a5a2b')
    let sa = d.wob(1.4, 0.05)
    const spin = g.anim.signSpin ? (now - g.anim.signSpin) / 700 : 2
    if (spin < 1) sa += spin * Math.PI * 4
    d.piv(229, 318, sa, () => {
      d.cut(d.R(-58, -24, 116, 42), '#ffe14d')
      d.txt('DOWN', -14, -2, 20, INK, 'Abril Fatface')
      const down = f.sign && spin >= 0.5
      ctx.fillStyle = '#d6202a'
      ctx.strokeStyle = INK
      ctx.lineWidth = 2
      ctx.beginPath()
      if (down) {
        ctx.moveTo(30, 0)
        ctx.lineTo(50, 0)
        ctx.lineTo(40, 14)
      } else {
        ctx.moveTo(30, 4)
        ctx.lineTo(50, 4)
        ctx.lineTo(40, -12)
      }
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    })

    d.cut(d.E(446, 440, 64, 13), '#4aa8ff')

    // rain
    const dir = rainDir(f)
    if (dir !== 'none') {
      ctx.fillStyle = '#1f6bff'
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.5
      for (const p of drops) {
        p.y += (dir === 'up' ? -1 : 1) * dt * 0.32
        if (p.y < 172) p.y = 434
        if (p.y > 436) p.y = 174
        ctx.beginPath()
        ctx.ellipse(p.x, p.y, 3, 7, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }

    // cloud in a tie
    const mood = f.solved || f.calm ? 'calm' : f.denied ? 'sulk' : 'busy'
    const cy = 108 + Math.round(Math.sin(d.T * 1.3) * 2) * 2
    d.piv(446, cy, d.wob(0.9, 0.03), () => {
      d.cut(d.P(-8, 52, 8, 52, 15, 96, 0, 112, -15, 96), mood === 'sulk' ? '#a0172a' : '#d62b3b')
      d.cut(
        d.B([
          [-72, 14, 38],
          [-28, -14, 50],
          [28, -10, 48],
          [74, 14, 36],
          [0, 22, 48],
        ]),
        mood === 'sulk' ? '#d7dbe8' : '#ffffff',
      )
      d.cut(d.P(-10, 48, 10, 48, 6, 58, -6, 58), '#d62b3b', 2)
      d.eye(-18, 6, 9)
      d.eye(18, 6, 9)
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.beginPath()
      if (mood === 'sulk') {
        ctx.moveTo(-28, -10)
        ctx.lineTo(-10, -4)
        ctx.moveTo(28, -10)
        ctx.lineTo(10, -4)
        ctx.moveTo(-10, 32)
        ctx.quadraticCurveTo(0, 24, 10, 32)
      } else if (mood === 'calm') {
        ctx.moveTo(-12, 26)
        ctx.quadraticCurveTo(0, 36, 12, 26)
      } else {
        ctx.moveTo(-10, 29)
        ctx.lineTo(10, 29)
      }
      ctx.stroke()
    })

    // thunder
    const rum = now < (g.anim.thunderUntil || 0)
    d.piv(615 + (rum ? (Math.random() - 0.5) * 6 : 0), 90, d.wob(2.2, 0.06), () => {
      if (rum) {
        ctx.fillStyle = '#ffe14d'
        ctx.strokeStyle = INK
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(-4, 18)
        ctx.lineTo(10, 18)
        ctx.lineTo(0, 40)
        ctx.lineTo(12, 40)
        ctx.lineTo(-10, 78)
        ctx.lineTo(-2, 48)
        ctx.lineTo(-12, 48)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
      d.cut(
        d.B([
          [-20, 4, 18],
          [4, -6, 22],
          [24, 6, 16],
        ]),
        '#5b5f7a',
      )
      d.eye(-6, 0, 5)
      d.eye(10, 0, 5)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-12, -9)
      ctx.lineTo(-2, -6)
      ctx.moveTo(16, -9)
      ctx.lineTo(6, -6)
      ctx.moveTo(-3, 14)
      ctx.quadraticCurveTo(2, 10, 7, 14)
      ctx.stroke()
    })

    // fish with paperwork
    const fx0 = fishX(now)
    if (fx0 > -150 && fx0 < 1110) {
      const fy = 80 + Math.sin(now / 500) * 10
      d.piv(fx0, fy, d.wob(3, 0.08), () => {
        d.cut(d.P(-34, 0, -52, -14, -52, 14), '#ff9f1c', 2)
        d.cut(d.E(0, 0, 36, 16), '#ff9f1c')
        d.eye(20, -4, 5)
        d.cut(d.R(24, 6, 26, 32), '#ffffff', 2)
        ctx.fillStyle = '#999'
        ctx.fillRect(29, 14, 16, 2)
        ctx.fillRect(29, 20, 16, 2)
        ctx.fillRect(29, 26, 12, 2)
      })
    }
  },

  // Depth-sorted with the inspector, so he can walk in front of or behind them.
  sprites(d, now, g) {
    const list = [{ y: 468, draw: () => drawNigel(d) }]
    if (!g.st.f.sheep)
      list.push({
        y: 470,
        draw: () => drawSheep(d, 132, 468 + Math.round(Math.sin(d.T * 2)) * 2, 1.1),
      })
    return list
  },
}
