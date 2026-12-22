// The Sluice House — WebAudio synth: gurgles, creaks, clanks, bell.
// No audio files, no network. Created lazily on first user gesture.
window.SluiceAudio = (() => {
  let ctx = null, master = null, muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch { return false; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.15, freq = 800, delay = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + delay;
    const len = Math.max(1, (ctx.sampleRate * dur) | 0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.06, 'triangle', 0.12); },
    splash() { noise(0.35, 0.22, 500); tone(220, 0.3, 'sine', 0.1, 90); },
    drain() { noise(1.1, 0.2, 380); tone(160, 1.0, 'sine', 0.12, 60); for (let i = 0; i < 5; i++) tone(300 + i * 90, 0.18, 'sine', 0.06, 700, i * 0.16); },
    refill() { noise(0.7, 0.25, 300); tone(90, 0.7, 'sawtooth', 0.08, 55); },
    creak() { tone(140, 0.5, 'sawtooth', 0.05, 210); tone(95, 0.6, 'triangle', 0.08, 130, 0.08); },
    clank() { tone(1180, 0.18, 'square', 0.06, 700); tone(2400, 0.1, 'square', 0.03, 1500); noise(0.08, 0.1, 2500); },
    pickup() { tone(520, 0.12, 'triangle', 0.16); tone(780, 0.16, 'triangle', 0.16, null, 0.09); },
    unlockDoor() { this.clank(); tone(330, 0.4, 'triangle', 0.14, null, 0.15); tone(495, 0.5, 'triangle', 0.14, null, 0.3); },
    bell() { tone(1568, 0.9, 'sine', 0.12); tone(2093, 0.7, 'sine', 0.06, null, 0.02); },
    win() { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, null, i * 0.14)); this.bell(); },
    denied() { tone(180, 0.22, 'square', 0.08, 140); },
  };
})();
