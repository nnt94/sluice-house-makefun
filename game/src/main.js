// THE SLUICE HOUSE — spin 3 wheels, drain 4 flooded chambers,
// escape up the stairs. One canvas, everything drawn in code.
// Puzzle: read the gauge chart (HERON -> EEL -> FROG), spin wheels in
// order to drain Chambers 1-3, take the brass key and crank, oil and
// crank the seized FROG wheel, Chamber 4 sump empties as pressure
// falls, then unlock the stair door with the brass key before the
// rising-water timer drowns the stairs.
(() => {
  'use strict';
  const D = window.SLUICE_DATA, A = window.SluiceAudio;
  const cv = document.getElementById('game'), ctx = cv.getContext('2d');
  const W = 1280, H = 720;
  const ORDER = ['heron', 'eel', 'frog'];
  const ITEMS = {
    'oil-can': { name: 'Oil can', icon: '🛢' },
    'brass-key': { name: 'Brass key', icon: '🗝' },
    'crank': { name: 'Crank handle', icon: '⚙' },
    'wrench': { name: 'Wrench', icon: '🔧' },
    'boot': { name: 'Soggy boot', icon: '🥾' },
    'logbook': { name: 'Keeper logbook', icon: '📖' },
  };
  // Chamber geometry: four flooded pits along the bottom.
  const CH = [0, 1, 2, 3].map((i) => ({ x: 28 + i * 312, y: 428, w: 292, h: 196 }));
  const WHEELS = [
    { id: 'heron', cx: 455, cy: 232, r: 74, label: 'HERON', color: '#e8b34b' },
    { id: 'eel', cx: 680, cy: 232, r: 74, label: 'EEL', color: '#7fd1a8' },
    { id: 'frog', cx: 905, cy: 232, r: 74, label: 'FROG', color: '#e07a5f' },
  ];
  let S;
  function reset() {
    S = {
      t0: performance.now(), timeLeft: 480, won: false, lost: false,
      message: 'GOAL: drain all 4 chambers with the 3 sluice wheels, then unlock the stair door. Click the gauge chart first. H = hint.',
      inv: [], selected: null, chartRead: false, step: 0,
      water: [0.86, 0.78, 0.92, 0.7], waterTarget: [0.86, 0.78, 0.92, 0.7],
      drained: [false, false, false, false],
      angle: { heron: 0.4, eel: 1.2, frog: 2.1 }, spin: { heron: 0, eel: 0, frog: 0 },
      oilTaken: false, frogOiled: false, crankTaken: false, crankFitted: false,
      brassTaken: false, wrenchTaken: false, bootTaken: false, logTaken: false,
      doorOpen: 0, hintsUsed: 0, clicks: 0, wrongSpins: 0, focusIdx: -1,
      gaugeKick: 0, splash: [],
    };
  }
  reset();
  const drainedCount = () => S.drained.filter(Boolean).length;
  const pressure = () => Math.max(0, 1 - drainedCount() / 4);
  function say(m) { S.message = m; }
  function give(id) {
    if (!S.inv.includes(id)) S.inv.push(id);
    S.selected = id; A.pickup();
  }
  function splash(x, y, n = 26, col = '#bfe9ff') {
    for (let i = 0; i < n; i++) S.splash.push({
      x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 260 - 40,
      life: 0.7 + Math.random() * 0.5, col,
    });
  }

  // ---------- puzzle logic ----------
  function spinWheel(id) {
    const w = WHEELS.find((v) => v.id === id);
    const idx = ORDER.indexOf(id);
    if (S.drained[idx]) { say(`The ${w.label} wheel turns freely — Chamber ${idx + 1} is already drained. The gauge needle barely trembles.`); A.creak(); S.spin[id] = 2.2; return; }
    if (id === 'frog' && !S.frogOiled) {
      say('The FROG wheel is seized solid with rust. It wants oil — there is an oil can on the keeper\'s bench (left).');
      A.denied(); S.gaugeKick = 1; return;
    }
    if (id === 'frog' && !S.crankFitted) {
      say(S.inv.includes('crank')
        ? 'Oiled, but the FROG hub has no handle. Click the wheel again to fit the crank handle from Chamber 2.'
        : 'Oiled, but the FROG hub is bare — its crank handle is somewhere in flooded Chamber 2. Drain EEL first.');
      if (S.inv.includes('crank')) { S.crankFitted = true; A.clank(); say('Crank handle fitted to the FROG hub with a satisfying clank. Now spin the FROG wheel!'); }
      else A.denied();
      return;
    }
    if (idx !== S.step) {
      S.wrongSpins++; S.gaugeKick = 1; S.spin[id] = -1.4;
      S.waterTarget[idx] = Math.min(0.97, S.waterTarget[idx] + 0.08);
      splash(w.cx, 470, 40); A.refill();
      say(`WRONG ORDER — the river pushes back! Chamber ${idx + 1} refills and the gauge kicks red. ${S.chartRead ? 'Chart says: HERON, then EEL, then FROG.' : 'Read the gauge chart on the left wall.'}`);
      return;
    }
    // Correct wheel: drain its chamber.
    S.step++; S.drained[idx] = true; S.waterTarget[idx] = 0.06; S.spin[id] = 7;
    splash(CH[idx].x + CH[idx].w / 2, 500, 46); A.drain();
    if (id === 'heron') say('HERON wheel spins — Chamber 1 INTAKE drains with a gurgle! A brass key glints on the wet floor. Click Chamber 1 to take it. Next: EEL.');
    if (id === 'eel') say('EEL wheel spins — Chamber 2 SETTLING drains! The crank handle sits in the silt. Click Chamber 2 to take it. Next: FROG (oil + crank).');
    if (id === 'frog') {
      S.drained[3] = true; S.waterTarget[3] = 0.05;
      splash(CH[3].x + CH[3].w / 2, 500, 60); A.bell();
      say('FROG wheel groans round — Chamber 3 drains, pressure collapses, and Chamber 4 STAIR SUMP empties too! ALL 4 CHAMBERS DRAINED. Unlock the stair door with the brass key!');
    }
  }
  function clickChamber(i) {
    if (i === 0 && S.drained[0] && !S.brassTaken) {
      S.brassTaken = true; give('brass-key');
      say('Brass key taken from Chamber 1. It is stamped STAIR. Keep draining — EEL wheel next.');
      return;
    }
    if (i === 1 && S.drained[1] && !S.crankTaken) {
      S.crankTaken = true; give('crank');
      say('Crank handle taken from the silt of Chamber 2. It fits the bare FROG hub. Oil the FROG wheel first if you have not.');
      return;
    }
    if (i === 1 && S.drained[1] && S.crankTaken && !S.bootTaken) {
      S.bootTaken = true; give('boot');
      say('A soggy boot, size keeper. Useless, but the cat approves. (Optional keepsake)');
      return;
    }
    const c = D.chambers[i];
    say(`${c.name}: ${c.note} Water level ${Math.round(S.water[i] * 100)}%${S.drained[i] ? ' — DRAINED ✓' : ''}.`);
    A.splash();
  }
  function clickDoor() {
    if (S.won) return;
    if (drainedCount() < 4) {
      say(`The stair door will not budge — water pressure (${Math.round(pressure() * 100)}%) pins it shut. Drain all 4 chambers first (${drainedCount()}/4 done).`);
      A.denied(); S.gaugeKick = 0.6; return;
    }
    if (!S.inv.includes('brass-key')) {
      say('Pressure is gone, but the stair door is locked. The brass key is in drained Chamber 1 — click it to take the key.');
      A.denied(); return;
    }
    S.won = true; A.unlockDoor(); setTimeout(() => A.win(), 350);
    const used = Math.round((performance.now() - S.t0) / 1000);
    say(`🗝 The brass key turns, the pressure door swings wide, and you climb the dry stairs into morning. ESCAPED in ${used}s with ${S.hintsUsed} hint(s), ${S.wrongSpins} wrong spin(s). Press R to play again.`);
  }
  function hint() {
    S.hintsUsed++;
    let h;
    if (!S.chartRead) h = D.hints[0];
    else if (S.step === 0) h = D.hints[1];
    else if (S.step === 1) h = S.brassTaken ? D.hints[2] : 'Take the brass key from drained Chamber 1, then spin EEL.';
    else if (S.step === 2 && !S.frogOiled) h = 'Take the oil can from the bench (left), select it (key 1–6), click the FROG wheel.';
    else if (S.step === 2 && !S.crankFitted) h = S.crankTaken ? 'Select the crank handle and click the FROG wheel to fit it, then spin.' : 'Take the crank handle from drained Chamber 2.';
    else if (S.step === 2) h = 'Spin the FROG wheel — Chamber 3 and the stair sump will drain together.';
    else h = D.hints[4];
    say('HINT: ' + h); A.click();
  }

  // ---------- hotspots ----------
  const HOTSPOTS = [
    { id: 'gauge', x: 52, y: 104, w: 150, h: 150, label: 'tide gauge' },
    { id: 'chart', x: 216, y: 104, w: 132, h: 150, label: 'gauge chart' },
    { id: 'bench', x: 36, y: 300, w: 312, h: 96, label: 'keeper bench' },
    { id: 'oil-can', x: 66, y: 322, w: 56, h: 62, label: 'oil can' },
    { id: 'wrench', x: 140, y: 336, w: 70, h: 40, label: 'wrench' },
    { id: 'logbook', x: 228, y: 330, w: 62, h: 48, label: 'logbook' },
    { id: 'cat', x: 1040, y: 78, w: 110, h: 52, label: 'cat on beam' },
    { id: 'window', x: 370, y: 86, w: 120, h: 84, label: 'rain window' },
    { id: 'pipe', x: 990, y: 120, w: 44, h: 250, label: 'dripping pipe' },
    { id: 'door', x: 1062, y: 132, w: 178, h: 282, label: 'stair door' },
    ...WHEELS.map((w) => ({ id: 'wheel-' + w.id, x: w.cx - w.r, y: w.cy - w.r, w: w.r * 2, h: w.r * 2, label: w.label + ' wheel' })),
    ...CH.map((c, i) => ({ id: 'chamber-' + i, x: c.x, y: c.y, w: c.w, h: c.h, label: D.chambers[i].name })),
    { id: 'sandbags', x: 356, y: 356, w: 130, h: 52, label: 'sandbags' },
    { id: 'lantern', x: 520, y: 330, w: 54, h: 76, label: 'lantern' },
    { id: 'bell', x: 640, y: 96, w: 60, h: 70, label: 'warning bell' },
    { id: 'rope', x: 760, y: 344, w: 90, h: 56, label: 'rope coil' },
    { id: 'bucket', x: 880, y: 350, w: 64, h: 56, label: 'silt bucket' },
  ];
  const FLAVOR = {
    gauge: () => `TIDE GAUGE: pressure ${Math.round(pressure() * 100)}%, ${drainedCount()}/4 chambers drained. Needle ${pressure() > 0.5 ? 'deep in the red' : pressure() > 0 ? 'falling toward green' : 'resting on green — door free!'}`,
    cat: () => 'The keeper\'s cat sleeps on the dry beam, one paw over its eyes. It has seen this flood before. It is not helping.',
    window: () => 'Rain hammers the window. Outside, the canal is the colour of tea and rising. The stairs are the only way out.',
    pipe: () => 'A pipe drips steadily: plink… plink… Each drop lands exactly on the depth ruler\'s red line.',
    sandbags: () => 'Sandbags, stacked by someone optimistic. The water came up through the chambers instead.',
    lantern: () => 'A storm lantern, still warm. Its light makes the foam in Chamber 2 look almost pretty.',
    bell: () => 'The warning bell. Ring it and the keeper might come back — in an hour. Drain the chambers yourself.',
    rope: () => 'A coil of tarred rope, stiff with canal water. Nothing here needs tying; everything needs draining.',
    bucket: () => 'A silt bucket, already full. Bailing four chambers with this would take until next winter.',
  };
  function activate(id) {
    if (S.lost && id !== 'reset') { say('The stairs have drowned. Press R to reset the sluice house and try again.'); return; }
    S.clicks++; A.unlock();
    if (id.startsWith('wheel-')) {
      const wid = id.slice(6);
      if (wid === 'frog' && S.selected === 'oil-can' && !S.frogOiled) {
        S.frogOiled = true; A.splash(); say('Oil worked into the FROG hub — rust weeps brown, then the wheel shudders free. Now it needs its crank handle (Chamber 2).'); return;
      }
      if (wid === 'frog' && S.selected === 'crank' && S.frogOiled && !S.crankFitted) {
        S.crankFitted = true; A.clank(); say('Crank handle fitted to the FROG hub. Spin the FROG wheel!'); return;
      }
      if (wid === 'frog' && S.selected === 'wrench' && !S.frogOiled) {
        say('The wrench slips on the rusted hub. Oil first — bench, left side.'); A.denied(); return;
      }
      spinWheel(wid); return;
    }
    if (id.startsWith('chamber-')) { clickChamber(+id.slice(8)); return; }
    switch (id) {
      case 'chart':
        S.chartRead = true; A.click();
        say('GAUGE CHART: ' + D.gaugeChart.join(' ')); return;
      case 'oil-can':
        if (!S.oilTaken) { S.oilTaken = true; give('oil-can'); say('Oil can taken. Select it and click the seized FROG wheel (right wheel).'); }
        else say('The oil can is already in your inventory — select it with keys 1–6, then click the FROG wheel.');
        return;
      case 'wrench':
        if (!S.wrenchTaken) { S.wrenchTaken = true; give('wrench'); say('Wrench taken. Heavy, honest, and no substitute for oil on a seized wheel.'); }
        else say('You already have the wrench.');
        return;
      case 'logbook':
        if (!S.logTaken) { S.logTaken = true; give('logbook'); }
        say('LOGBOOK, last entry: "FROG seizes every winter. Oil on bench, crank in Chamber 2, key in Chamber 1. Order: HERON, EEL, FROG. — K."');
        return;
      case 'bench':
        say('Keeper\'s bench: oil can, wrench, logbook, a mug of cold tea. Click the tools to take them.'); A.click(); return;
      case 'door': clickDoor(); return;
      default:
        if (FLAVOR[id]) { say(FLAVOR[id]()); if (id === 'bell') A.bell(); else A.click(); }
    }
  }

  // ---------- drawing helpers ----------
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function text(s, x, y, size = 16, col = '#eaf6ff', align = 'left', weight = '600') {
    ctx.font = `${weight} ${size}px system-ui, Segoe UI, sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
    ctx.fillText(s, x, y);
  }
  function wrap(s, x, y, maxW, lh, size = 15, col = '#eaf6ff') {
    ctx.font = `600 ${size}px system-ui, Segoe UI, sans-serif`;
    const words = s.split(/\s+/); let line = '', yy = y;
    for (const wd of words) {
      const t = line ? line + ' ' + wd : wd;
      if (ctx.measureText(t).width > maxW && line) {
        ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(line, x, yy); yy += lh; line = wd;
      } else line = t;
    }
    if (line) { ctx.fillStyle = col; ctx.fillText(line, x, yy); }
    return yy;
  }
  function drawWheel(w, now) {
    const seized = w.id === 'frog' && !S.frogOiled;
    const done = S.drained[ORDER.indexOf(w.id)];
    ctx.save(); ctx.translate(w.cx, w.cy);
    // support post + pipe down to chamber
    ctx.fillStyle = '#3a2c22'; ctx.fillRect(-9, 0, 18, 196);
    ctx.fillStyle = '#274b5c'; ctx.fillRect(-16, 120, 32, 76);
    ctx.rotate(S.angle[w.id]);
    ctx.strokeStyle = seized ? '#8a5a44' : w.color; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(0, 0, w.r - 8, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 9;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (w.r - 6), Math.sin(a) * (w.r - 6)); ctx.stroke();
      ctx.fillStyle = seized ? '#a06a4a' : w.color;
      ctx.beginPath(); ctx.arc(Math.cos(a) * (w.r + 2), Math.sin(a) * (w.r + 2), 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#1d2b33'; ctx.beginPath(); ctx.arc(w.cx, w.cy, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cfe8f5'; ctx.lineWidth = 3; ctx.stroke();
    if (w.id === 'frog' && S.crankFitted) {
      const a = S.angle.frog;
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 8; ctx.beginPath();
      ctx.moveTo(w.cx, w.cy);
      ctx.lineTo(w.cx + Math.cos(a) * 52, w.cy + Math.sin(a) * 52);
      ctx.lineTo(w.cx + Math.cos(a) * 52, w.cy + Math.sin(a) * 52 + 26); ctx.stroke();
    }
    // animal glyph + label tag
    text(w.id === 'heron' ? '🦩' : w.id === 'eel' ? '🐍' : '🐸', w.cx, w.cy + 1, 26, '#fff', 'center');
    const tag = done ? `${w.label} ✓ DRAINED` : seized ? `${w.label} ⚠ SEIZED` : `${w.label} WHEEL`;
    ctx.fillStyle = done ? '#1e6b4a' : seized ? '#7a3524' : '#17384a';
    rr(w.cx - 72, w.cy + w.r + 12, 144, 28, 8); ctx.fill();
    ctx.strokeStyle = w.color; ctx.lineWidth = 2; ctx.stroke();
    text(tag, w.cx, w.cy + w.r + 27, 15, '#ffffff', 'center', '800');
    if (ORDER[S.step] === w.id && !done) {
      const p = 0.6 + 0.4 * Math.sin(now / 220);
      ctx.strokeStyle = `rgba(255,209,102,${p})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r + 14, 0, Math.PI * 2); ctx.stroke();
      text('▼ NEXT', w.cx, w.cy - w.r - 24, 15, '#ffd166', 'center', '800');
    }
  }
  function drawChamber(i, now) {
    const c = CH[i], lvl = S.water[i];
    ctx.fillStyle = '#12262f'; rr(c.x, c.y, c.w, c.h, 10); ctx.fill();
    ctx.strokeStyle = S.drained[i] ? '#3ecf8e' : '#4a7d94'; ctx.lineWidth = 3; ctx.stroke();
    // brick lines
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2;
    for (let y = c.y + 34; y < c.y + c.h - 8; y += 30) {
      ctx.beginPath(); ctx.moveTo(c.x + 6, y); ctx.lineTo(c.x + c.w - 6, y); ctx.stroke();
    }
    // water body with animated surface
    const wy = c.y + c.h - lvl * (c.h - 44);
    const grad = ctx.createLinearGradient(0, wy, 0, c.y + c.h);
    grad.addColorStop(0, 'rgba(64,180,220,0.88)');
    grad.addColorStop(1, 'rgba(10,70,110,0.96)');
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(c.x + 4, c.y + c.h - 4);
    for (let x = 0; x <= c.w - 8; x += 12) {
      ctx.lineTo(c.x + 4 + x, wy + Math.sin(now / 420 + x / 38 + i * 2) * 4);
    }
    ctx.lineTo(c.x + c.w - 4, c.y + c.h - 4); ctx.closePath(); ctx.fill();
    // foam flecks + bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let k = 0; k < 14; k++) {
      const fx = c.x + 16 + ((k * 67 + i * 31) % (c.w - 32));
      ctx.beginPath(); ctx.ellipse(fx, wy + Math.sin(now / 420 + fx / 38) * 4 - 2, 7, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (lvl > 0.15) for (let k = 0; k < 8; k++) {
      const bx = c.x + 24 + ((k * 53 + i * 17) % (c.w - 48));
      const by = c.y + c.h - 14 - ((now / 26 + k * 47) % Math.max(20, lvl * (c.h - 60)));
      ctx.strokeStyle = 'rgba(220,245,255,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx, by, 3.4, 0, Math.PI * 2); ctx.stroke();
    }
    // depth ruler
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let k = 0; k <= 4; k++) ctx.fillRect(c.x + c.w - 22, c.y + 40 + k * 34, k % 2 ? 8 : 14, 3);
    // revealed loot on drained floor
    const floorY = c.y + c.h - 26;
    if (i === 0 && S.drained[0] && !S.brassTaken) {
      text('🗝', c.x + c.w / 2, floorY, 40, '#ffd166', 'center');
      text('BRASS KEY — click to take', c.x + c.w / 2, floorY - 36, 14, '#ffd166', 'center', '800');
    }
    if (i === 1 && S.drained[1] && !S.crankTaken) {
      text('⚙', c.x + c.w / 2 - 34, floorY, 40, '#ffd166', 'center');
      text('🥾', c.x + c.w / 2 + 44, floorY, 32, '#fff', 'center');
      text('CRANK HANDLE — click to take', c.x + c.w / 2, floorY - 36, 14, '#ffd166', 'center', '800');
    }
    if (i === 3 && S.drained[3]) text('STAIRS DRY ✓', c.x + c.w / 2, floorY, 17, '#3ecf8e', 'center', '800');
    // label
    ctx.fillStyle = S.drained[i] ? '#1e6b4a' : '#17384a';
    rr(c.x + 8, c.y + 8, c.w - 16, 30, 7); ctx.fill();
    text(`${D.chambers[i].name} · ${Math.round(lvl * 100)}%${S.drained[i] ? ' ✓' : ''}`,
      c.x + c.w / 2, c.y + 24, 15, '#ffffff', 'center', '800');
  }
  function draw(now) {
    // wall
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#16303e'); bg.addColorStop(0.6, '#10252f'); bg.addColorStop(1, '#0a1a22');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 2;
    for (let y = 92; y < 640; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // header
    ctx.fillStyle = '#0b1e28'; ctx.fillRect(0, 0, W, 62);
    text('🌊 THE SLUICE HOUSE', 26, 32, 30, '#ffd166', 'left', '900');
    text('spin 3 wheels · drain 4 flooded chambers · escape up the stairs', 408, 32, 17, '#bfe3f5', 'left', '700');
    const mm = String(Math.floor(Math.max(0, S.timeLeft) / 60)).padStart(2, '0');
    const ss = String(Math.floor(Math.max(0, S.timeLeft) % 60)).padStart(2, '0');
    ctx.fillStyle = S.timeLeft < 90 ? '#7a2424' : '#17384a';
    rr(1052, 10, 202, 42, 9); ctx.fill();
    text(`⏳ STAIRS ${mm}:${ss}`, 1153, 32, 19, '#ffffff', 'center', '800');
    // drained pips
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = S.drained[i] ? '#3ecf8e' : '#33586b';
      ctx.beginPath(); ctx.arc(430 + i * 30, 84, 10, 0, Math.PI * 2); ctx.fill();
      text(String(i + 1), 430 + i * 30, 85, 12, '#06222e', 'center', '900');
    }
    text(`CHAMBERS DRAINED ${drainedCount()}/4`, 560, 84, 15, '#bfe3f5', 'left', '800');

    // gauge
    const gx = 127, gy = 179;
    ctx.fillStyle = '#f4e9d4'; ctx.beginPath(); ctx.arc(gx, gy, 72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 8; ctx.stroke();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * 0.75 + k / 10 * Math.PI * 1.5;
      ctx.strokeStyle = k > 7 ? '#c0392b' : k < 3 ? '#1e8a5a' : '#555';
      ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * 54, gy + Math.sin(a) * 54);
      ctx.lineTo(gx + Math.cos(a) * 64, gy + Math.sin(a) * 64); ctx.stroke();
    }
    const kick = S.gaugeKick > 0 ? Math.sin(now / 40) * 0.12 * S.gaugeKick : 0;
    const na = Math.PI * 0.75 + pressure() * Math.PI * 1.5 + kick + Math.sin(now / 300) * 0.02;
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 6; ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * 56, gy + Math.sin(na) * 56); ctx.stroke();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(gx, gy, 9, 0, Math.PI * 2); ctx.fill();
    text('TIDE GAUGE', gx, gy + 42, 14, '#5a4632', 'center', '900');
    text(`${Math.round(pressure() * 100)}% pressure`, gx, gy + 92, 15, '#ffd166', 'center', '800');

    // chart
    ctx.fillStyle = '#f7efdb'; rr(216, 104, 132, 150, 6); ctx.fill();
    ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 3; ctx.stroke();
    text('KEEPER CHART', 282, 124, 14, '#5a4632', 'center', '900');
    text('drain in order:', 282, 146, 13, '#5a4632', 'center', '700');
    text('1 🦩 HERON', 282, 172, 16, '#8a5a10', 'center', '900');
    text('2 🐍 EEL', 282, 198, 16, '#1e7a52', 'center', '900');
    text('3 🐸 FROG', 282, 224, 16, '#b04a30', 'center', '900');
    text(S.chartRead ? '✓ read' : 'click to read', 282, 244, 12, '#7a6a4a', 'center', '700');

    // bench + tools
    ctx.fillStyle = '#4a3524'; rr(36, 356, 312, 22, 5); ctx.fill();
    ctx.fillRect(52, 378, 16, 34); ctx.fillRect(316, 378, 16, 34);
    text('KEEPER BENCH', 192, 292, 14, '#9fc6da', 'center', '800');
    if (!S.oilTaken) { text('🛢', 94, 332, 44, '#fff', 'center'); text('OIL', 94, 362, 12, '#ffd166', 'center', '900'); }
    if (!S.wrenchTaken) { text('🔧', 172, 334, 38, '#fff', 'center'); text('WRENCH', 172, 362, 12, '#ffd166', 'center', '900'); }
    if (!S.logTaken) { text('📖', 258, 334, 38, '#fff', 'center'); text('LOGBOOK', 258, 362, 12, '#ffd166', 'center', '900'); }
    text('☕', 322, 340, 26, '#fff', 'center');

    // window, bell, props
    ctx.fillStyle = '#1c4258'; rr(370, 86, 120, 84, 8); ctx.fill();
    ctx.strokeStyle = '#7fb6cf'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 86); ctx.lineTo(430, 170); ctx.moveTo(370, 128); ctx.lineTo(490, 128); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,230,255,0.7)'; ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      const rx = 382 + k * 13, ry = 92 + ((now / 6 + k * 29) % 70);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
    }
    text('🔔', 670, 124, 42, '#fff', 'center'); text('BELL', 670, 156, 12, '#9fc6da', 'center', '800');
    text('🏮', 547, 362, 42, '#fff', 'center');
    ctx.fillStyle = '#6b5a43';
    for (let k = 0; k < 4; k++) { rr(362 + (k % 2) * 62, 380 - Math.floor(k / 2) * 24, 58, 22, 10); ctx.fill(); }
    text('SANDBAGS', 421, 416, 11, '#cbb894', 'center', '800');
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(805, 372, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(805, 372, 15, 0, Math.PI * 2); ctx.stroke();
    text('ROPE', 805, 412, 11, '#cbb894', 'center', '800');
    ctx.fillStyle = '#5c6b72'; ctx.beginPath();
    ctx.moveTo(884, 356); ctx.lineTo(940, 356); ctx.lineTo(932, 404); ctx.lineTo(892, 404); ctx.closePath(); ctx.fill();
    text('SILT', 912, 380, 13, '#eaf6ff', 'center', '800');

    // pipe + drips
    ctx.fillStyle = '#3d6a80'; ctx.fillRect(1002, 96, 22, 316);
    ctx.fillStyle = '#2c4f61'; ctx.fillRect(996, 150, 34, 14); ctx.fillRect(996, 300, 34, 14);
    const dripY = 412 + ((now / 9) % 60);
    ctx.fillStyle = '#9fdcff'; ctx.beginPath(); ctx.ellipse(1013, dripY, 4, 7, 0, 0, Math.PI * 2); ctx.fill();

    // cat on beam
    ctx.fillStyle = '#4a3524'; ctx.fillRect(1018, 126, 232, 14);
    text('🐈', 1092, 104, 44, '#fff', 'center');
    text('z z', 1128, 84, 16, '#9fc6da', 'center', '800');

    // stair door (right)
    const dx = 1062, dy = 140, dw = 178, dh = 274;
    if (S.won) {
      const sky = ctx.createLinearGradient(0, dy, 0, dy + dh);
      sky.addColorStop(0, '#ffe9a8'); sky.addColorStop(1, '#8fd0a8');
      ctx.fillStyle = sky; rr(dx, dy, dw, dh, 10); ctx.fill();
      text('☀', dx + dw / 2, dy + 62, 54, '#fff', 'center');
      ctx.fillStyle = '#7a5c3e';
      for (let k = 0; k < 6; k++) ctx.fillRect(dx + 18 + k * 4, dy + dh - 30 - k * 30, dw - 36 - k * 8, 14);
      text('MORNING!', dx + dw / 2, dy + 118, 22, '#5a4632', 'center', '900');
    } else {
      ctx.fillStyle = drainedCount() === 4 ? '#2e6b52' : '#274b5c';
      rr(dx, dy, dw, dh, 10); ctx.fill();
      ctx.strokeStyle = '#cfe8f5'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(dx + k * dw / 4, dy + 8); ctx.lineTo(dx + k * dw / 4, dy + dh - 8); ctx.stroke(); }
      ctx.fillStyle = '#9fdcff'; ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 66, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 6; ctx.stroke();
      text('STAIRS ↑', dx + dw / 2, dy + 122, 24, '#ffffff', 'center', '900');
      text(drainedCount() === 4 ? 'PRESSURE GONE —' : `PRESSURE ${Math.round(pressure() * 100)}%`, dx + dw / 2, dy + 152, 16, '#ffd166', 'center', '800');
      text(drainedCount() === 4 ? 'use brass key!' : 'door pinned shut', dx + dw / 2, dy + 176, 15, '#eaf6ff', 'center', '700');
      text('🗝', dx + dw - 34, dy + dh / 2 + 30, 34, '#ffd166', 'center');
      // water weeping under door
      ctx.fillStyle = 'rgba(64,180,220,0.8)';
      ctx.fillRect(dx + 6, dy + dh - 6 - pressure() * 26, dw - 12, 6 + pressure() * 26);
    }
    text('STAIR DOOR', dx + dw / 2, dy + dh + 16, 14, '#9fc6da', 'center', '800');

    WHEELS.forEach((w) => drawWheel(w, now));
    CH.forEach((_, i) => drawChamber(i, now));

    // splash particles
    for (const p of S.splash) {
      ctx.fillStyle = p.col; ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // focus ring (keyboard)
    if (S.focusIdx >= 0 && HOTSPOTS[S.focusIdx]) {
      const h = HOTSPOTS[S.focusIdx];
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      rr(h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10); ctx.stroke(); ctx.setLineDash([]);
      text(h.label, h.x + h.w / 2, h.y - 14, 14, '#ffd166', 'center', '800');
    }

    // message + inventory strip
    ctx.fillStyle = '#0b1e28'; ctx.fillRect(0, 632, W, 88);
    ctx.fillStyle = S.won ? '#14532d' : '#12303f'; rr(20, 640, 880, 72, 10); ctx.fill();
    ctx.strokeStyle = S.won ? '#3ecf8e' : '#2e5a72'; ctx.lineWidth = 2; ctx.stroke();
    wrap(S.message, 36, 656, 850, 20, 15, '#eaf6ff');
    text('INVENTORY (1–6 select)', 1032, 648, 12, '#9fc6da', 'center', '800');
    for (let i = 0; i < 6; i++) {
      const x = 918 + i * 59, id = S.inv[i];
      ctx.fillStyle = id && S.selected === id ? '#5a4a16' : '#17384a';
      rr(x, 658, 52, 52, 9); ctx.fill();
      ctx.strokeStyle = id && S.selected === id ? '#ffd166' : '#2e5a72';
      ctx.lineWidth = id && S.selected === id ? 3 : 2; ctx.stroke();
      text(String(i + 1), x + 10, 668, 11, '#9fc6da', 'center', '800');
      if (id) text(ITEMS[id].icon, x + 26, 688, 28, '#fff', 'center');
    }
    if (S.selected) text(ITEMS[S.selected].name + ' selected', 1092, 706, 12, '#ffd166', 'center', '700');
    text('H hint · R reset · M sound · Tab+Enter keyboard', 36, 706, 12, '#7fa8bc', 'left', '700');

    if (S.won) {
      ctx.fillStyle = 'rgba(6,30,20,0.55)'; ctx.fillRect(0, 62, W, 570);
      ctx.fillStyle = '#0f3d28'; rr(340, 250, 600, 170, 18); ctx.fill();
      ctx.strokeStyle = '#3ecf8e'; ctx.lineWidth = 4; ctx.stroke();
      text('🌅 YOU ESCAPED THE SLUICE HOUSE!', 640, 300, 30, '#ffffff', 'center', '900');
      text('3 wheels spun · 4 chambers drained · stairs dry', 640, 342, 19, '#bff0d4', 'center', '700');
      text('Press R to play again', 640, 382, 17, '#ffd166', 'center', '800');
    }
    if (S.lost) {
      ctx.fillStyle = 'rgba(8,30,48,0.72)'; ctx.fillRect(0, 62, W, 570);
      text('🌊 THE STAIRS HAVE DROWNED', 640, 320, 36, '#ffffff', 'center', '900');
      text('Press R to reset and drain faster — HERON, EEL, FROG.', 640, 366, 19, '#bfe3f5', 'center', '700');
    }
  }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.won && !S.lost) {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; S.lost = true; A.refill(); say('The water took the stairs. Press R to reset.'); }
      // undrained chambers slowly rise as the river climbs
      for (let i = 0; i < 4; i++) if (!S.drained[i]) {
        S.waterTarget[i] = Math.min(0.97, S.waterTarget[i] + dt * 0.0016);
      }
    }
    for (let i = 0; i < 4; i++) S.water[i] += (S.waterTarget[i] - S.water[i]) * Math.min(1, dt * 1.6);
    for (const w of WHEELS) {
      if (Math.abs(S.spin[w.id]) > 0.01) { S.angle[w.id] += S.spin[w.id] * dt; S.spin[w.id] *= Math.pow(0.35, dt); }
    }
    if (S.gaugeKick > 0) S.gaugeKick = Math.max(0, S.gaugeKick - dt * 0.7);
    S.splash = S.splash.filter((p) => (p.life -= dt) > 0);
    for (const p of S.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
    draw(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- input ----------
  function toGame(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  cv.addEventListener('pointerdown', (e) => {
    cv.focus();
    const p = toGame(e);
    // inventory slots first
    for (let i = 0; i < 6; i++) {
      const x = 918 + i * 59;
      if (p.x >= x && p.x <= x + 52 && p.y >= 658 && p.y <= 710 && S.inv[i]) {
        S.selected = S.inv[i]; say(`${ITEMS[S.selected].name} selected. Now click where to use it.`); A.click(); return;
      }
    }
    // smallest hotspot containing the point wins (tools over bench)
    const hits = HOTSPOTS.filter((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h)
      .sort((a, b) => a.w * a.h - b.w * b.h);
    if (hits.length) activate(hits[0].id);
  });
  cv.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'tab') {
      e.preventDefault();
      S.focusIdx = (S.focusIdx + (e.shiftKey ? -1 : 1) + HOTSPOTS.length) % HOTSPOTS.length;
      say('Focused: ' + HOTSPOTS[S.focusIdx].label + ' — Enter to use.');
    } else if (k === 'enter' && S.focusIdx >= 0) activate(HOTSPOTS[S.focusIdx].id);
    else if (k === 'h') hint();
    else if (k === 'r') { reset(); say('Reset. GOAL: drain all 4 chambers with the 3 sluice wheels, then unlock the stair door. Click the gauge chart first.'); }
    else if (k === 'm') say(A.toggleMute() ? 'Sound off.' : 'Sound on.');
    else if (/^[1-6]$/.test(k) && S.inv[+k - 1]) {
      S.selected = S.inv[+k - 1];
      say(`${ITEMS[S.selected].name} selected. Now click where to use it.`); A.click();
    }
  });

  // Screenshot staging (?shot=cover|draining|inventory|win) — sets a
  // real mid-game state through the same logic a player uses.
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'draining') {
    activate('chart'); activate('wheel-heron');
    S.water[0] = 0.32; S.timeLeft = 402;
    say('HERON wheel spins — Chamber 1 INTAKE is draining! Brass key glinting on the wet floor. Next: EEL wheel.');
  } else if (shot === 'inventory') {
    activate('chart'); activate('oil-can'); activate('wheel-heron');
    activate('chamber-0'); activate('wheel-eel'); activate('chamber-1');
    S.water = [0.06, 0.08, 0.92, 0.7]; S.timeLeft = 318;
    say('Two chambers drained, brass key + crank + oil in hand. Oil the seized FROG wheel, fit the crank, spin it!');
  } else if (shot === 'win') {
    activate('chart'); activate('oil-can'); activate('wheel-heron');
    activate('chamber-0'); activate('wheel-eel'); activate('chamber-1');
    S.selected = 'oil-can'; activate('wheel-frog');
    S.selected = 'crank'; activate('wheel-frog');
    activate('wheel-frog');
    S.water = [0.06, 0.06, 0.06, 0.05]; S.timeLeft = 264;
    activate('door');
  }

  window.__game = { S: () => S, HOTSPOTS, activate, drainedCount, reset, hint };
  cv.focus();
})();
