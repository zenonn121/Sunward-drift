// Original Web Audio beds: wind, surf, footsteps, rover hum, UI ticks. No samples.

export function createAudio() {
  let ctx = null;
  let master = null;
  let wind = null;
  let engine = null;
  let started = false;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
  }

  function noiseBuffer() {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function start() {
    ensure();
    if (!ctx || started) return;
    started = true;
    ctx.resume?.();
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 480;
    wind = ctx.createGain();
    wind.gain.value = 0.12;
    src.connect(filter);
    filter.connect(wind);
    wind.connect(master);
    src.start();

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 70;
    engine = ctx.createGain();
    engine.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    osc.connect(lp);
    lp.connect(engine);
    engine.connect(master);
    osc.start();
  }

  function blip(freq, dur, type = 'sine', gain = 0.12) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(master);
    o.start();
    o.stop(ctx.currentTime + dur);
  }

  return {
    start,
    setEngine(speed, driving) {
      if (!engine || !ctx) return;
      engine.gain.setTargetAtTime(driving ? 0.05 + Math.min(speed, 18) * 0.004 : 0, ctx.currentTime, 0.08);
    },
    foot() { blip(180, 0.06, 'triangle', 0.05); },
    ui() { blip(640, 0.08, 'sine', 0.08); },
    pickup() { blip(880, 0.16, 'sine', 0.1); blip(1320, 0.2, 'triangle', 0.06); },
    night(isNight) {
      if (wind) wind.gain.setTargetAtTime(isNight ? 0.08 : 0.13, ctx.currentTime, 0.4);
    },
  };
}
