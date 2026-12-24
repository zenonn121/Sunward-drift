// Procedural Web Audio: wind, surf, footsteps, rover engine, UI and pickups.

export function createAudio() {
  let ctx = null;
  let master = null;
  let engine = null;
  let started = false;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }

  function noise() {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function start() {
    ensure();
    if (!ctx || started) return;
    started = true;
    ctx.resume?.();
    const src = ctx.createBufferSource();
    src.buffer = noise();
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    const g = ctx.createGain();
    g.gain.value = 0.11;
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start();
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 68;
    engine = ctx.createGain();
    engine.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.frequency.value = 400;
    osc.connect(lp); lp.connect(engine); engine.connect(master);
    osc.start();
  }

  function blip(freq, dur, type = 'sine', gain = 0.1) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start();
    o.stop(ctx.currentTime + dur);
  }

  return {
    start,
    setEngine(speed, on) {
      if (!engine || !ctx) return;
      engine.gain.setTargetAtTime(on ? 0.04 + Math.min(speed, 20) * 0.004 : 0, ctx.currentTime, 0.08);
    },
    foot() { blip(170, 0.05, 'triangle', 0.045); },
    ui() { blip(640, 0.08, 'sine', 0.07); },
    pickup() { blip(880, 0.14, 'sine', 0.09); },
  };
}
