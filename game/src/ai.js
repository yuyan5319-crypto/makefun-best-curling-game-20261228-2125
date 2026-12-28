// Tomas Emberwick's brain: read the house, pick a shot worth playing
// (draw, guard, freeze or take-out), then throw it with human wobble.
import { HACK, HOUSE, ICE, RINGS, STONE_R, clamp, dist, otherTeam } from './config.js';
import { houseStones } from './physics.js';

function powerFor(distance, extra = 1) {
  return clamp(Math.sqrt(2 * ICE.friction * Math.max(60, distance)) * extra, ICE.minPower, ICE.maxPower);
}

// Aim a touch wide of the target: the chosen handle curls the stone back in.
function aimAt(tx, ty, spin, curlAllowance = 46) {
  const wideY = ty - spin * curlAllowance;
  return Math.atan2(wideY - HACK.y, tx - HACK.x);
}

export function planShot(state, rng) {
  const me = 'ember';
  const ranked = houseStones(state.stones);
  const mine = ranked.filter((r) => r.stone.team === me);
  const theirs = ranked.filter((r) => r.stone.team !== me);
  const stonesLeft = state.thrown[me] < 8;
  const lastStone = state.turnIndex >= 15;
  const wobble = () => (rng() - 0.5) * 0.011;
  const weightWobble = () => 1 + (rng() - 0.5) * 0.045;
  const spin = rng() < 0.5 ? -0.75 : 0.75;

  const draw = (tx, ty, label) => ({
    label, spin,
    angle: aimAt(tx, ty, spin) + wobble(),
    power: powerFor(dist(HACK.x, HACK.y, tx, ty)) * weightWobble(),
  });

  // Behind on the board with the hammer: chase the deuce, draw around cover.
  const behind = state.score.ember < state.score.fern;
  if (theirs.length && (!mine.length || theirs[0].d < mine[0].d)) {
    const target = theirs[0].stone;
    const guarded = state.stones.some((s) => s.inPlay && s !== target &&
      s.x < target.x - 30 && Math.abs(s.y - target.y) < 34 && s.x > HOUSE.x - RINGS[0] - 130);
    if (!guarded && rng() < 0.78) {
      // Take-out weight: arrive with pace to spare so both stones move.
      return {
        label: 'take-out', spin: spin * 0.55,
        angle: aimAt(target.x, target.y, spin * 0.55, 26) + wobble() * 0.7,
        power: powerFor(dist(HACK.x, HACK.y, target.x, target.y), 1.34) * weightWobble(),
      };
    }
    // Guarded shot stone: freeze onto it or draw to the other side.
    if (rng() < 0.5) return draw(target.x - STONE_R * 2.1, target.y, 'freeze');
    return draw(HOUSE.x - 26, HOUSE.y + (target.y > HOUSE.y ? -64 : 64), 'draw around');
  }
  if (mine.length && stonesLeft && !lastStone && rng() < 0.62) {
    // Sitting shot: put a guard on the centre line in front of it.
    const shot = mine[0].stone;
    const gx = clamp(shot.x - 150, HOUSE.x - RINGS[0] - 96, HOUSE.x - 70);
    const blocked = state.stones.some((s) => s.inPlay && dist(s.x, s.y, gx, shot.y) < 44);
    if (!blocked) return draw(gx, shot.y, 'guard');
  }
  if (behind && state.hammer === me && mine.length === 1 && rng() < 0.7) {
    return draw(HOUSE.x + 34, HOUSE.y + (mine[0].stone.y > HOUSE.y ? -58 : 58), 'draw for two');
  }
  // Open house: draw to the button, a shade deep rather than light.
  return draw(HOUSE.x + (rng() - 0.35) * 36, HOUSE.y + (rng() - 0.5) * 54, 'draw');
}

export function aiWantsSweep(state, stone) {
  // Sweep a draw that is dying short of the house; leave take-outs alone.
  if (!stone || stone.team !== 'ember') return false;
  const speed = Math.hypot(stone.vx, stone.vy);
  return stone.x < HOUSE.x - 40 && speed > 40 && speed < 215 && state.aiLabel !== 'take-out';
}

export { otherTeam };
