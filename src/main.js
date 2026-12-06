import './style.css'
import { startGame } from './engine/game.js'
import items from './data/items.js'
import office from './data/scenes/office.js'
import valley from './data/scenes/valley.js'

startGame({
  scenes: { office, valley },
  items,
  newState: () => ({
    scene: 'office',
    inv: ['moustache', 'kilo'],
    stamps: ['APPROVED'],
    tea: false,
    f: {},
  }),
  intro: (g) =>
    g.say(
      'You are a Junior Reality Inspector at the Department of Impossible Administration. Reality has become wildly unstable.',
      ['Inspector', "Clipboard. Stamp. Teapot. Right. Let's restore some order."],
      'Pick a tool below, then click things. Click the floor to walk. Your in-tray looks urgent.',
    ),
  welcomeBack:
    'Welcome back, Inspector. Everything is exactly as you left it, which is itself suspicious.',
})
