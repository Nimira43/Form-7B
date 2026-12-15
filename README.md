# Form 7B

## by Nick Rabone

A Monty Python-flavoured point-and-click adventure. You are a Junior Reality Inspector at the
Department of Impossible Administration, armed with a clipboard, a rubber stamp, an unreliable
pocket dimension and a union-issued emergency teapot.

Vanilla JS + Canvas 2D, built with Vite. No runtime dependencies.

## Run it

```bash
npm install
npm run dev       # dev server with hot reload
npm run build     # production build in dist/
npm run format    # Prettier (single quotes, no semicolons)
```

## Tests

`npm test` builds the game, serves it, and plays it in a real browser using Playwright:
every incident's proper route and cheat, plus the opening, Synyta's hint limit, saving, the
Committee's reactions and New game. It takes a few minutes.

```bash
npx playwright install chromium   # once per machine
npm test                          # run everything
npx playwright test tests/i8805-helpdesk.spec.js   # one incident
npm run test:ui                   # watch the tests play, step by step
```

The game has a test mode, `?test` in the URL: no random reality mutations, and the celery walks
three times faster. Each test starts from a saved game (`tests/seeds.js`) and plays like a player
would, using helpers in `tests/helpers.js`: `act(page, 'DENIED', x, y)` picks a tool, clicks a
point in the scene (960x540 coordinates), waits for the celery to walk there, and clicks through
the dialogue. `argue()` wins an argument and `dance()` dances back the Queen's sequences.

When a test fails, Playwright saves a screenshot and a trace in `test-results/`:
`npx playwright show-trace <path>/trace.zip` replays it.

Press the backtick key (`` ` ``) in game for the debug overlay, or open the page with `#debug`.
In the browser console, `form7b.g` is the game API and `form7b.st` the current state,
so `form7b.g.give('form12')` or `form7b.g.travel('valley')` work for testing.

## Layout

```
src/
  main.js              game config: scenes, items, starting state, intro
  style.css
  engine/
    game.js            state, interaction rules, scene switching, frame loop
    render.js          canvas setup, cut-out helpers (cut, piv, eye, speech…)
    walk.js            walkable polygons, clamping, pathfinding
    player.js          the inspector: movement, depth scaling, drawing
    dialogue.js        message queue, choices, dialogue trees
    absurdity.js       the Absurdity Engine (random reality mutations)
    save.js            autosave to localStorage
    debug.js           authoring overlay
    ui.js              tool tray, pocket, action line
    audio.js           synthesised stamp thump and thunder
  data/
    items.js           inventory items
    scenes/
      office.js        the Department (hub)
      valley.js        Valley of Incorrect Weather
      city.js          City of Forgotten Ideas
      ocean.js         Ocean of Administrative Forms
      mount.js         Mount Bureaucracy
      helpdesk.js      The Helpdesk (the finale)
    incidents/         one file per incident: hints, fourth-wall cheat, endings
```

## Writing content

Everything the player can touch is data. A scene looks like this:

```js
export default {
  id: 'valley',
  name: 'Valley of Incorrect Weather',      // shown in the header
  walk: [[30, 442], [740, 424], ...],        // walkable polygon (concave is fine)
  depth: [415, 530, 0.8, 1.05],              // [farY, nearY, farScale, nearScale]
  entries: { start: [120, 470], office: [110, 470] }, // where you appear, keyed by previous scene
  eyes: [[598, 300], ...],                   // where eyes appear when everything turns suspicious
  onEnter(g, from) {},                       // optional
  after(g) {},                               // optional, runs after every action (puzzle checks)
  objects: [...],
  draw(d, now, g, dt) {},                    // background art
  sprites(d, now, g) { return [{ y, draw }] }, // optional, depth-sorted with the inspector
  front(d, now, g) {},                       // optional, drawn over everything
}
```

An object:

```js
{
  id: 'cloud',
  name: 'Cloud in a tie',     // shown on hover
  the: 'the cloud',           // used in generic responses
  r: [330, 42, 232, 132],     // hotspot [x, y, w, h], or a function for moving things
  at: [446, 462],             // where the inspector stands to use it
  vis: (g) => true,           // optional visibility
  voice: 'Cloud',             // speaker name(s) for lines drawn above this object
  speak: [446, 34],           // where those lines are drawn
  color: '#ffffff',           // their colour
  exit: 'office',             // makes it an exit; optional go(g) to add conditions
  on: {
    inspect: 'A string is spoken by the Inspector.',
    take: (g) => {},          // or a function
    talk: (g) => g.tree(TREE),
    tea: (g) => {},
    stamp: { DENIED: (g) => {}, APPROVED: '...' },
    item: { sheep: (g) => {} },  // using a pocket item on it
  },
}
```

Anything not handled falls back to a generic absurd response.

### The `g` API

| Call                                      | Does                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------- |
| `g.st`                                    | saved state: `scene`, `inv`, `stamps`, `tea`, and `f` for story flags      |
| `g.say(...lines)`                         | queue lines: `'narration'`, `['Speaker', 'line']`, or a function to run    |
| `g.look(text)`                            | the Inspector says something                                               |
| `g.tree(def)`                             | run a dialogue tree `{ intro, options: [{ text, lines, end?, when? }] }`   |
| `g.give(id)` / `g.drop(id)` / `g.has(id)` | pocket dimension                                                           |
| `g.addStamp('NAME')`                      | grant a new stamp (it appears in the tool tray)                            |
| `g.travel(sceneId)`                       | change scene                                                               |
| `g.rumble()`                              | thunder: sound and screen shake                                            |
| `g.anim`                                  | scratch space for animation timers (not saved)                             |
| `g.end()`                                 | show the end-of-incident card                                              |
| `g.synyta(lines, done)`                   | Synyta drops in uninvited, says her lines, and goes back up (no hint used) |

Put story progress in `g.st.f` so it autosaves. Bump `SAVE_VERSION` in `engine/game.js` if the
state shape changes in a way old saves can't handle.

## Synyta, cameos, peas and the fourth wall

- **Synyta** lives in a corner cobweb (`web: 'tl'` or `'tr'` on a scene). Clicking it costs one of
  three visits per incident. Her hint is whatever `incident.hint(g)` returns for the current state,
  wrapped in a random opener and closer from `data/synyta.js`. Visits are saved in `st.hints`.
- **Cameos** (`data/cameos.js`) play once per game: automatically when `when(g)` is true in their
  scene, or from a script with `g.cameo(id, done)`. `exit: 'hook'` has Synyta drag them off.
  Each scene sets where they stand with `cameoSpot`.
- **Ping pong peas**: add `peas: true` to a scene.
- **Fourth wall**: talking to yourself runs `incident.fourthWall(g)`. In 4471 it lets slip that
  stamping the incident report APPROVED resolves the incident, which `incident.cheat(g)` handles,
  ending with the `cheat` version of the end card.

Each new incident is a file in `data/incidents/` with `title`, `next`, `done(g)`, `hint(g)`,
`fourthWall(g)`, `cheat(g)` and `endings`, registered in `main.js`.

## Next up

- Zone 2: the City of Forgotten Ideas, with a third stamp
- The Argument System (insult-swordfighting-style debates)
- Procedural NPC and form generators
- Real art to replace the placeholder cut-outs
