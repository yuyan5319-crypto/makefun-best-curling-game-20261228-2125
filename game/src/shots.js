// Deterministic showcase scenes for screenshots (?shot=cover|aim|takeout|final).
// Each is a real mid-game position rendered by the game's own code: stones of
// both teams in and around the house, a brush working a moving stone, and the
// end / hammer / score board live on screen.
import { HOUSE } from './config.js';

const S = (team, dx, dy) => ({ team, x: HOUSE.x + dx, y: HOUSE.y + dy });

export const SCENES = {
  // Cover: end 3, Frostfern's draw sliding in under the brush, hammer theirs.
  cover: {
    end: 3, hammer: 'fern', score: { fern: 3, ember: 2 },
    ends: [[2, 0], [1, 2], null, null], turnIndex: 11, phase: 'sliding',
    message: 'Wren calls the sweep — carry it past the guard!',
    stones: [
      S('ember', -6, -34), S('fern', 38, 30), S('ember', 74, -58),
      S('fern', -118, 66), S('ember', -168, -12), S('fern', 96, 84),
      S('ember', -52, 96), S('fern', -210, -88),
    ],
    moving: { team: 'fern', x: 742, y: 388, vx: 168, vy: -34, spin: 0.8 },
    sweeping: true, brushTrail: true,
  },
  // Aiming: trajectory ghost, weight and handle meters, guards in place.
  aim: {
    end: 2, hammer: 'ember', score: { fern: 2, ember: 1 },
    ends: [[2, 0], null, null, null], turnIndex: 6, phase: 'aim',
    message: 'Draw around the guard — mouse aims, A/D sets the handle.',
    stones: [
      S('fern', 12, 18), S('ember', -44, -52), S('fern', -152, 40),
      S('ember', 66, 62), S('fern', -96, 88),
    ],
    aim: { angle: -0.075, power: 332, spin: 0.75 },
  },
  // Take-out: Emberwick's stone crashing the shot stone, brush trail behind.
  takeout: {
    end: 4, hammer: 'fern', score: { fern: 4, ember: 4 },
    ends: [[2, 0], [0, 2], [2, 2], null], turnIndex: 13, phase: 'sliding',
    message: 'Tomas throws the take-out — granite meets granite!',
    stones: [
      S('fern', 4, 6), S('fern', 52, -44), S('ember', -70, 58),
      S('fern', -158, -20), S('ember', 92, 30), S('fern', -30, 104),
    ],
    moving: { team: 'ember', x: HOUSE.x - 64, y: HOUSE.y + 2, vx: 292, vy: -6, spin: -0.4 },
    sweeping: true, brushTrail: true, impact: true,
  },
  // Final: last end scored, counting stones ringed, result banner up.
  final: {
    end: 4, hammer: 'fern', score: { fern: 6, ember: 4 },
    ends: [[2, 0], [0, 2], [2, 2], [2, 0]], turnIndex: 16, phase: 'over',
    message: 'Frostfern takes the Moonpetal Cup!',
    stones: [
      S('fern', -8, 10), S('fern', 40, -38), S('ember', 78, 52),
      S('ember', -64, -74), S('fern', -132, 30), S('ember', 110, -20),
    ],
    counting: [0, 1],
  },
};
