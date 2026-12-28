// Frostfern Curling — match flow and input.
// You skip Frostfern (teal) against Tomas Emberwick (ember): 4 ends, 8 stones
// each per end, last stone (the hammer) to whoever did not score last end.
// Mouse aims, A/D or arrows set the handle, hold Space (or mouse) to charge
// weight and release to deliver; hold Space / mouse / S while your stone
// slides to sweep — sweeping carries it farther and straightens the curl.
import { ENDS, HACK, HOUSE, ICE, STONES_PER_END, TEAMS, clamp, otherTeam, seededRandom } from './config.js';
import { anyMoving, launchStone, makeStone, predictPath, scoreEnd, settleStones, stepStones } from './physics.js';
import { aiWantsSweep, planShot } from './ai.js';
import { drawScene } from './render.js';
import { SCENES } from './shots.js';
import { chime, clack, releaseWhoosh, setSlide, wakeAudio } from './audio.js';

const canvas = document.getElementById('rink');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const rng = seededRandom(Number(params.get('seed')) || 987654);

const state = {
  phase: 'title', end: 1, hammer: 'fern',
  score: { fern: 0, ember: 0 }, ends: [null, null, null, null],
  stones: [], thrown: { fern: 0, ember: 0 }, turnIndex: 0, turnTeam: 'ember',
  aimAngle: 0, power: 330, spin: 0.7, charging: false, chargeDir: 1,
  message: '', subMessage: '', movingStone: null, sweeping: false,
  brushTrail: [], particles: [], counting: [], banner: null,
  time: 0, aiLabel: '', aiTimer: 0, bannerTimer: 0, shotMode: false,
};
const keys = new Set();
let mouseDown = false;

function firstThrower() { return otherTeam(state.hammer); }
function teamForTurn(index) {
  const first = firstThrower();
  return index % 2 === 0 ? first : otherTeam(first);
}

function startMatch() {
  state.end = 1;
  state.hammer = rng() < 0.5 ? 'fern' : 'ember';
  state.score = { fern: 0, ember: 0 };
  state.ends = [null, null, null, null];
  startEnd();
}

function startEnd() {
  state.stones = [];
  state.thrown = { fern: 0, ember: 0 };
  state.turnIndex = 0;
  state.counting = [];
  state.brushTrail = [];
  state.banner = null;
  beginTurn();
}

function beginTurn() {
  state.turnTeam = teamForTurn(state.turnIndex);
  state.movingStone = null;
  state.sweeping = false;
  const left = STONES_PER_END - state.thrown[state.turnTeam];
  if (state.turnTeam === 'fern') {
    state.phase = 'aim';
    state.aimAngle = Math.atan2(HOUSE.y - HACK.y, HOUSE.x - HACK.x);
    state.power = 330;
    state.message = `End ${state.end} — your stone (${left} left${state.hammer === 'fern' && left === 1 ? ', the hammer!' : ''})`;
    state.subMessage = 'Mouse aims · A/D handle · hold SPACE to charge weight, release to deliver';
  } else {
    state.phase = 'aiWait';
    state.aiTimer = 1.15;
    state.message = `End ${state.end} — Tomas Emberwick to throw (${left} left)`;
    state.subMessage = 'Watch his line: a guard, a draw, or the take-out?';
  }
}

function deliver(team, angle, power, spin, label) {
  const stone = makeStone(team, HACK.x, HACK.y);
  launchStone(stone, angle, power, spin);
  state.stones.push(stone);
  state.thrown[team] += 1;
  state.movingStone = stone;
  state.aiLabel = label || '';
  state.phase = 'sliding';
  state.brushTrail = [];
  state.message = team === 'fern'
    ? 'Away she goes — hold SPACE or mouse to sweep!'
    : `Tomas plays the ${label || 'draw'}…`;
  state.subMessage = team === 'fern'
    ? 'Sweeping carries the stone farther and straightens its curl'
    : 'Emberwick brushes only if the weight looks light';
  releaseWhoosh();
}

function finishStone() {
  const removed = settleStones(state.stones);
  state.movingStone = null;
  state.sweeping = false;
  setSlide(0, false);
  if (removed.length) {
    state.message = 'Hogged out — that stone never reached the play.';
  }
  state.turnIndex += 1;
  if (state.turnIndex >= STONES_PER_END * 2) return finishEnd();
  beginTurn();
}

function finishEnd() {
  const result = scoreEnd(state.stones);
  state.counting = result.counting;
  const row = [0, 0];
  if (result.team) {
    row[result.team === 'fern' ? 0 : 1] = result.points;
    state.score[result.team] += result.points;
  }
  state.ends[state.end - 1] = row;
  const scorer = result.team ? TEAMS[result.team].name : null;
  chime(result.team === 'fern');
  if (state.end >= ENDS) return finishMatch(result);
  // Hammer passes to the team that did not score; a blank keeps it where it is.
  if (result.team) state.hammer = otherTeam(result.team);
  state.phase = 'endScore';
  state.bannerTimer = 3.4;
  state.banner = {
    title: result.team ? `${scorer} scores ${result.points}` : 'Blank end',
    lines: [
      `End ${state.end} done — Frostfern ${state.score.fern} · ${state.score.ember} Emberwick`,
      result.team
        ? `Hammer passes to ${TEAMS[state.hammer].name} for end ${state.end + 1}`
        : `${TEAMS[state.hammer].name} keeps the hammer`,
      'Next end coming up…',
    ],
  };
  state.message = state.banner.title;
  state.subMessage = 'Counting stones are ringed in gold';
}

function finishMatch(result) {
  state.phase = 'over';
  const diff = state.score.fern - state.score.ember;
  const title = diff > 0 ? 'Frostfern takes the Cup!' : diff < 0 ? 'Emberwick takes the Cup' : 'Honours even';
  state.banner = {
    title,
    lines: [
      `Final: Frostfern ${state.score.fern} · ${state.score.ember} Emberwick`,
      result.team ? `${TEAMS[result.team].name} scored ${result.points} in the last end` : 'A blank last end settled it',
      'Press R or click to play another match',
    ],
  };
  state.message = title;
  state.subMessage = 'Press R or click for a rematch at Moonpetal Rink';
  if (diff > 0) confetti();
}

function confetti() {
  for (let i = 0; i < 130; i++) {
    state.particles.push({
      x: HOUSE.x + (rng() - 0.5) * 420, y: 130 + rng() * 120,
      vx: (rng() - 0.5) * 90, vy: 40 + rng() * 110,
      r: 2 + rng() * 3.4, life: 1.6 + rng(),
      colour: ['#39c2cd', '#ffd76a', '#f0764f', '#eaf6f7'][i % 4],
    });
  }
}

function spark(x, y, strength) {
  for (let i = 0; i < 8 + strength * 16; i++) {
    const a = rng() * Math.PI * 2, v = 30 + rng() * 130 * strength;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: 1 + rng() * 2.2, life: 0.35 + rng() * 0.4, colour: '#ffffff',
    });
  }
}

function update(dt) {
  state.time += dt;
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt * 0.8;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const t of state.brushTrail) t.a -= dt * 0.16;
  state.brushTrail = state.brushTrail.filter((t) => t.a > 0.03);

  if (state.phase === 'aim' || state.phase === 'charge') {
    if (keys.has('a') || keys.has('arrowleft')) state.spin = clamp(state.spin - dt * 1.6, -1, 1);
    if (keys.has('d') || keys.has('arrowright')) state.spin = clamp(state.spin + dt * 1.6, -1, 1);
    if (keys.has('arrowup')) state.aimAngle -= dt * 0.05;
    if (keys.has('arrowdown')) state.aimAngle += dt * 0.05;
    if (state.charging) {
      state.power += state.chargeDir * dt * 300;
      if (state.power >= ICE.maxPower) { state.power = ICE.maxPower; state.chargeDir = -1; }
      if (state.power <= ICE.minPower) { state.power = ICE.minPower; state.chargeDir = 1; }
    }
  }
  if (state.phase === 'aiWait') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) {
      const plan = planShot(state, rng);
      deliver('ember', plan.angle, plan.power, plan.spin, plan.label);
    }
  }
  if (state.phase === 'sliding' && state.movingStone) {
    const stone = state.movingStone;
    const playerSweep = stone.team === 'fern' && (keys.has(' ') || keys.has('s') || mouseDown);
    state.sweeping = playerSweep || aiWantsSweep(state, stone);
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      const clacks = stepStones(state.stones, dt / steps, state.sweeping ? stone.id : null);
      for (const c of clacks) { clack(c); spark(stone.x + 18, stone.y, c); }
    }
    const speed = Math.hypot(stone.vx, stone.vy);
    setSlide(clamp(speed / 460, 0, 1), state.sweeping && speed > 12);
    if (state.sweeping && speed > 12) {
      state.brushTrail.push({ x: stone.x, y: stone.y, a: 1 });
      if (state.brushTrail.length > 90) state.brushTrail.shift();
      if (rng() < 0.65) spark(stone.x + 26, stone.y + (rng() - 0.5) * 34, 0.25);
    }
    if (!anyMoving(state.stones)) finishStone();
  }
  if (state.phase === 'endScore') {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) { state.end += 1; startEnd(); }
  }
}

function preview() {
  if (state.phase !== 'aim' && state.phase !== 'charge') return null;
  return predictPath(
    { list: state.stones, hackX: HACK.x, hackY: HACK.y },
    state.aimAngle, state.power, state.spin,
  );
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const p = toCanvas(event);
  if (p.x > HACK.x + 60) state.aimAngle = clamp(Math.atan2(p.y - HACK.y, p.x - HACK.x), -0.24, 0.24);
});
canvas.addEventListener('pointerdown', (event) => {
  wakeAudio();
  mouseDown = true;
  if (state.phase === 'title' || state.phase === 'over') { startMatch(); return; }
  if (state.phase === 'aim') beginCharge();
  void event;
});
window.addEventListener('pointerup', () => {
  mouseDown = false;
  if (state.phase === 'charge') releaseCharge();
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  wakeAudio();
  if (key === ' ') event.preventDefault();
  if ((state.phase === 'title' || state.phase === 'over') && (key === ' ' || key === 'enter' || key === 'r')) startMatch();
  else if (key === 'r' && state.phase !== 'title') startMatch();
  else if (key === ' ' && state.phase === 'aim') beginCharge();
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === ' ' && state.phase === 'charge') releaseCharge();
});

function beginCharge() {
  state.phase = 'charge';
  state.charging = true;
  state.power = ICE.minPower;
  state.chargeDir = 1;
  state.message = 'Charging weight… release at the draw, push on for the take-out';
}
function releaseCharge() {
  state.charging = false;
  deliver('fern', state.aimAngle, state.power, state.spin, 'your shot');
}

// Screenshot scenes: freeze a real position, brush mid-scrub, board live.
function applyScene(name) {
  const scene = SCENES[name];
  if (!scene) return false;
  state.shotMode = true;
  state.end = scene.end;
  state.hammer = scene.hammer;
  state.score = { ...scene.score };
  state.ends = scene.ends.map((row) => (row ? [...row] : null));
  state.turnIndex = scene.turnIndex;
  state.phase = scene.phase;
  state.message = scene.message;
  state.subMessage = 'Mouse aims · A/D handle · hold SPACE for weight · sweep to carry it';
  state.stones = scene.stones.map((s) => makeStone(s.team, s.x, s.y));
  state.thrown = { fern: 0, ember: 0 };
  for (const s of state.stones) state.thrown[s.team] += 1;
  if (scene.moving) {
    const m = makeStone(scene.moving.team, scene.moving.x, scene.moving.y);
    m.vx = scene.moving.vx; m.vy = scene.moving.vy;
    m.spin = scene.moving.spin; m.moving = true;
    state.stones.push(m);
    state.thrown[m.team] += 1;
    state.movingStone = m;
    state.turnTeam = m.team;
    state.sweeping = Boolean(scene.sweeping);
    if (scene.brushTrail) {
      for (let i = 0; i < 26; i++) {
        const t = i / 25;
        state.brushTrail.push({
          x: m.x - (1 - t) * 330,
          y: m.y - (1 - t) * (m.vy * 1.7) + Math.sin(t * 5.2) * 13 * (1 - t),
          a: 0.25 + t * 0.75,
        });
      }
    }
    if (scene.impact) spark(m.x + 30, m.y, 0.95);
  }
  if (scene.aim) {
    state.turnTeam = 'fern';
    state.aimAngle = scene.aim.angle;
    state.power = scene.aim.power;
    state.spin = scene.aim.spin;
  }
  if (scene.counting) state.counting = scene.counting.map((i) => state.stones[i]);
  if (scene.phase === 'over') {
    state.banner = {
      title: 'Frostfern takes the Cup!',
      lines: ['Final: Frostfern 6 · 4 Emberwick', 'Two in the last end, hammer stone counting', 'Press R or click to play another match'],
    };
    confetti();
  }
  state.time = 1.234; // fixed brush-scrub pose for the camera
  return true;
}

if (!applyScene(params.get('shot'))) {
  state.banner = {
    title: 'Frostfern Curling',
    lines: [
      'Four ends at Moonpetal Rink — you skip Frostfern (teal)',
      'Mouse aims · A/D sets the handle · hold SPACE for weight',
      'Sweep your sliding stone to carry it and straighten the curl',
      'Click or press SPACE to toss for the hammer',
    ],
  };
  state.message = 'Welcome to Moonpetal Rink';
  state.subMessage = 'Draw, guard, freeze or take out — the hammer decides close ends';
}

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!state.shotMode) update(dt);
  else {
    for (const p of state.particles) { p.x += p.vx * 0.016; p.y += p.vy * 0.016; }
  }
  drawScene(ctx, state, preview());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
