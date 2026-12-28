// Stone physics: drag, spin curl that grows as the stone slows, sweeping
// that polishes the ice ahead of the stone, and elastic stone collisions.
import { BACK_X, HOG_X, HOUSE, ICE, RINGS, SHEET, STONE_R, clamp, dist } from './config.js';

export function makeStone(team, x, y) {
  return {
    team, x, y, vx: 0, vy: 0, spin: 0, angle: 0,
    moving: false, inPlay: true, touched: false, swept: 0, id: Math.random(),
  };
}

export function launchStone(stone, angle, power, spin) {
  stone.vx = Math.cos(angle) * power;
  stone.vy = Math.sin(angle) * power;
  stone.spin = clamp(spin, -1, 1);
  stone.moving = true;
  stone.touched = false;
}

// One fixed step. `sweeping` is true while a brush works this stone's line.
// Returns collision strengths (0..1) so the caller can clack and spark.
export function stepStones(stones, dt, sweepingId) {
  const clacks = [];
  for (const s of stones) {
    if (!s.inPlay || !s.moving) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed <= ICE.stopSpeed) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
    const swept = s.id === sweepingId;
    if (swept) s.swept += dt;
    const drag = ICE.friction * (swept ? 1 - ICE.sweepFrictionCut : 1);
    // Curl bites late: the slower the stone, the harder the spin bends it.
    const late = clamp(1 - speed / 460, 0.08, 1);
    const curl = s.spin * ICE.curlGain * late * (swept ? 1 - ICE.sweepCurlCut : 1);
    const ux = s.vx / speed, uy = s.vy / speed;
    s.vx += (-ux * drag - uy * curl) * dt;
    s.vy += (-uy * drag + ux * curl) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.spin * dt * 2.4;
    // Side lines: a stone that crosses one is out of the sheet.
    if (s.y < SHEET.y + 4 || s.y > SHEET.y + SHEET.h - 4 || s.x > BACK_X + 60) {
      s.inPlay = false; s.moving = false; s.vx = 0; s.vy = 0;
    }
  }
  // Pairwise collisions, equal mass, with a little energy kept in the hit.
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (!a.inPlay || !b.inPlay) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = STONE_R * 2;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d;
      const push = (min - d) / 2;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const impulse = -(1 + ICE.restitution) * rel / 2;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.moving = b.moving = true;
        a.touched = b.touched = true;
        clacks.push(clamp(Math.abs(rel) / 320, 0.08, 1));
      }
    }
  }
  return clacks;
}

export const anyMoving = (stones) => stones.some((s) => s.inPlay && s.moving);

// After everything rests: hog-line and back-line removals, then who counts.
export function settleStones(stones) {
  const removed = [];
  for (const s of stones) {
    if (!s.inPlay) continue;
    const hogged = s.x + STONE_R < HOG_X && !s.touched;
    const through = s.x - STONE_R > BACK_X;
    if (hogged || through) { s.inPlay = false; removed.push(s); }
  }
  return removed;
}

export function houseStones(stones) {
  return stones
    .filter((s) => s.inPlay && dist(s.x, s.y, HOUSE.x, HOUSE.y) <= RINGS[0] + STONE_R)
    .map((s) => ({ stone: s, d: dist(s.x, s.y, HOUSE.x, HOUSE.y) }))
    .sort((p, q) => p.d - q.d);
}

// The team owning the closest stone scores one per stone inside the
// opponent's best; a blank end scores nobody and the hammer stays put.
export function scoreEnd(stones) {
  const ranked = houseStones(stones);
  if (!ranked.length) return { team: null, points: 0, counting: [] };
  const winner = ranked[0].stone.team;
  const counting = [];
  for (const entry of ranked) {
    if (entry.stone.team !== winner) break;
    counting.push(entry.stone);
  }
  return { team: winner, points: counting.length, counting };
}

// Dry-run a delivery on a clone, for the aim preview and the AI's eye.
export function predictPath(stones, angle, power, spin, seconds = 9) {
  const ghost = makeStone('fern', 0, 0);
  ghost.x = stones.hackX; ghost.y = stones.hackY;
  const field = stones.list.map((s) => ({ ...s, vx: 0, vy: 0, moving: false }));
  launchStone(ghost, angle, power, spin);
  const path = [{ x: ghost.x, y: ghost.y }];
  const dt = 1 / 90;
  for (let t = 0; t < seconds; t += dt) {
    stepStones([ghost, ...field], dt, null);
    if (path.length === 0 || dist(ghost.x, ghost.y, path[path.length - 1].x, path[path.length - 1].y) > 14) {
      path.push({ x: ghost.x, y: ghost.y });
    }
    if (!ghost.moving || !ghost.inPlay) break;
  }
  return { path, rest: { x: ghost.x, y: ghost.y }, touched: ghost.touched, inPlay: ghost.inPlay };
}
