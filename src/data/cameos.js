// Cameos: characters who wander on, say one line, and leave. They play no part in puzzles.
//   scene    where it happens
//   when(g)  starts automatically once this is true (shown once per game)
//            leave out `when` to trigger it from a script with g.cameo(id, done)
//   exit     'walk' (wanders off) or 'hook' (Synyta drags it off with her vaudeville hook)
//   blocking stops the player clicking while it plays

export default [
  {
    id: 'satsuma-1',
    who: 'satsuma',
    scene: 'office',
    when: (g) => g.st.f.report,
    line: 'Make American Great Again!',
    exit: 'walk',
  },
  // Turns up in one later zone, picked at random each new game (st.satsuma2).
  {
    id: 'satsuma-2',
    who: 'satsuma',
    scene: 'city',
    when: (g) => g.st.satsuma2 === 'city',
    line: "This is a great game. It's got me in it.",
    exit: 'walk',
  },
  {
    id: 'satsuma-2-ocean',
    who: 'satsuma',
    scene: 'ocean',
    when: (g) => g.st.satsuma2 === 'ocean',
    line: "This is a great game. It's got me in it.",
    exit: 'walk',
  },
  {
    id: 'satsuma-2-mount',
    who: 'satsuma',
    scene: 'mount',
    when: (g) => g.st.satsuma2 === 'mount',
    line: "This is a great game. It's got me in it.",
    exit: 'walk',
  },
  {
    id: 'satsuma-3',
    who: 'satsuma',
    scene: 'valley',
    line: "What a nice rainbow. It's great. My idea. A lovely idea.",
    exit: 'hook',
    hookLine: 'Darling. No.',
    blocking: true,
  },
]
