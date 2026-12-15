import './style.css'
import { startGame } from './engine/game.js'
import items from './data/items.js'
import synyta from './data/synyta.js'
import cameos from './data/cameos.js'
import retorts from './data/retorts.js'
import i4471 from './data/incidents/i4471.js'
import i5502 from './data/incidents/i5502.js'
import i6603 from './data/incidents/i6603.js'
import i7704 from './data/incidents/i7704.js'
import i8805 from './data/incidents/i8805.js'
import office from './data/scenes/office.js'
import valley from './data/scenes/valley.js'
import city from './data/scenes/city.js'
import ocean from './data/scenes/ocean.js'
import mount from './data/scenes/mount.js'
import helpdesk from './data/scenes/helpdesk.js'

// The satsuma's second line lands in one later zone, picked at random each new game.
const SATSUMA_ZONES = ['city', 'ocean', 'mount']
const pickZone = () => SATSUMA_ZONES[Math.floor(Math.random() * SATSUMA_ZONES.length)]

startGame({
  scenes: { office, valley, city, ocean, mount, helpdesk },
  items,
  incidents: { 4471: i4471, 5502: i5502, 6603: i6603, 7704: i7704, 8805: i8805 },
  cameos,
  synyta,
  retorts,
  newState: () => ({
    scene: 'office',
    incident: '4471',
    inv: ['moustache', 'kilo'],
    stamps: ['APPROVED'],
    tea: false,
    f: {},
    hints: {},
    seen: {},
    satsuma2: pickZone(),
  }),
  normalize: (s) => {
    s.satsuma2 = s.satsuma2 || pickZone()
  },
  intro: (g) =>
    g.say(
      'You are a Junior Reality Inspector at the Department of Impossible Administration. You are also a stick of celery. Nobody has mentioned it.',
      ['Inspector', "Clipboard. Stamp. Teapot. Beanie. Right. Let's restore some order."],
      'Pick a tool, then click things. Click the floor to walk. Your in-tray looks urgent.',
    ),
  welcomeBack:
    'Welcome back, Inspector. Everything is exactly as you left it, which is itself suspicious.',
})
