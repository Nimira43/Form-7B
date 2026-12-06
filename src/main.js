import './style.css'
import { startGame } from './engine/game.js'
import items from './data/items.js'
import synyta from './data/synyta.js'
import cameos from './data/cameos.js'
import i4471 from './data/incidents/i4471.js'
import office from './data/scenes/office.js'
import valley from './data/scenes/valley.js'

startGame({
  scenes: { office, valley },
  items,
  incidents: { 4471: i4471 },
  cameos,
  synyta,
  newState: () => ({
    scene: 'office',
    incident: '4471',
    inv: ['moustache', 'kilo'],
    stamps: ['APPROVED'],
    tea: false,
    f: {},
    hints: {},
    seen: {},
  }),
  intro: (g) =>
    g.say(
      'You are a Junior Reality Inspector at the Department of Impossible Administration. You are also a stick of celery. Nobody has mentioned it.',
      ['Inspector', "Clipboard. Stamp. Teapot. Beanie. Right. Let's restore some order."],
      'Pick a tool, then click things. Click the floor to walk. Your in-tray looks urgent.',
    ),
  welcomeBack:
    'Welcome back, Inspector. Everything is exactly as you left it, which is itself suspicious.',
})
