// Generated rink sounds, no files: stone rumble, brush swish, granite clack,
// and a small two-note chime when an end is scored. Starts on first input.
let ctx = null;
let master = null;
let rumble = null;
let brush = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brownish, like granite on pebbled ice
    data[i] = last * 1.6;
  }
  return buf;
}

function loopedNoise(filterType, freq, q) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(2);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType; filter.frequency.value = freq; filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(master);
  src.start();
  return { src, filter, gain };
}

// speed 0..1 drives the travelling stone's rumble; sweeping adds the brush.
export function setSlide(speed, sweeping) {
  if (!ctx) return;
  if (!rumble) rumble = loopedNoise('lowpass', 420, 0.6);
  if (!brush) brush = loopedNoise('bandpass', 2400, 0.8);
  const t = ctx.currentTime;
  rumble.gain.gain.setTargetAtTime(Math.min(0.34, speed * 0.4), t, 0.08);
  rumble.filter.frequency.setTargetAtTime(240 + speed * 700, t, 0.1);
  brush.gain.gain.setTargetAtTime(sweeping ? 0.16 : 0, t, 0.05);
  if (sweeping) brush.filter.frequency.setTargetAtTime(1900 + Math.random() * 900, t, 0.04);
}

export function clack(strength) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1180 + strength * 700, t);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.12 + strength * 0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + 0.16);
}

export function releaseWhoosh() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(0.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(500, t);
  filter.frequency.exponentialRampToValueAtTime(1600, t + 0.22);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.14, t + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export function chime(good) {
  if (!ctx) return;
  const notes = good ? [659.25, 987.77] : [440, 329.63];
  notes.forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.16;
    const osc = ctx.createOscillator();
    osc.type = 'sine'; osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc.connect(gain).connect(master);
    osc.start(t); osc.stop(t + 0.75);
  });
}
