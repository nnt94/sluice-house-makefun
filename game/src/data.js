// The Sluice House — static dossier data: chambers, tools, notes.
// Loaded before main.js; everything here is plain data, no logic.
window.SLUICE_DATA = {
  title: 'THE SLUICE HOUSE',
  subtitle: 'spin 3 wheels · drain 4 flooded chambers · escape up the stairs',
  // The gauge chart order is the puzzle: HERON, then EEL, then FROG.
  // Each wheel drains one chamber; the fourth drains only when the
  // pressure has fallen enough for the stair door to move.
  wheels: [
    { id: 'heron', name: 'HERON wheel', chamber: 0, color: '#e8b34b' },
    { id: 'eel', name: 'EEL wheel', chamber: 1, color: '#7fd1a8' },
    { id: 'frog', name: 'FROG wheel', chamber: 2, color: '#e07a5f' },
  ],
  chambers: [
    { name: 'CHAMBER 1 · INTAKE', note: 'River water shoulders in through the grate. A brass key glints under the foam — too deep to reach by hand.' },
    { name: 'CHAMBER 2 · SETTLING', note: 'Silt, a lost crank handle, and something that might be a boot. The crank would fit a bare wheel hub.' },
    { name: 'CHAMBER 3 · MILL RACE', note: 'The old mill race. The FROG wheel above it is rusted solid; it smells of dry iron and wants oil.' },
    { name: 'CHAMBER 4 · STAIR SUMP', note: 'The sump under the stairs. It only empties when the other three chambers stop pushing back.' },
  ],
  gaugeChart: [
    'KEEPER\'S CHART — drain in this order, or the river pushes back:',
    '1. HERON first (intake)   2. EEL second (settling)   3. FROG last (mill race)',
    'Wrong order: the chamber refills and the gauge needle kicks into the red.',
    'FROG wheel seizes every winter. Oil is on the bench. Crank lives in Chamber 2.',
  ],
  inspectables: [
    'tide gauge', 'gauge chart', 'keeper\'s bench', 'oil can', 'wrench',
    'cat on the beam', 'dripping pipe', 'pressure door', 'stair rail',
    'brass key', 'crank handle', 'boot', 'silt bucket', 'rope coil',
    'lantern', 'rivet row', 'grate', 'foam line', 'heron carving',
    'eel carving', 'frog carving', 'water stain', 'valve tag 1',
    'valve tag 2', 'valve tag 3', 'valve tag 4', 'keeper\'s mug',
    'logbook', 'rain window', 'chain hoist', 'sandbags', 'plank bridge',
    'bubble vent', 'depth ruler', 'warning bell', 'dry beam',
  ],
  hints: [
    'Read the gauge chart on the wall — it gives the wheel order.',
    'HERON wheel first. Watch Chamber 1 fall, then take the brass key.',
    'EEL wheel second. Chamber 2 hides the crank handle.',
    'The FROG wheel is seized: oil it (bench), fit the crank, then spin.',
    'All four chambers drained? The pressure door will move. Climb!',
  ],
};
