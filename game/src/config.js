// Frostfern Curling — rink geometry, teams and tuning in one place.
// The sheet runs left (delivery hack) to right (the house), seen from above.
export const VIEW = { w: 1280, h: 720 };
export const SHEET = { x: 86, y: 104, w: 1108, h: 452 };
export const HACK = { x: 196, y: SHEET.y + SHEET.h / 2 };
export const HOUSE = { x: 1012, y: SHEET.y + SHEET.h / 2 };
export const RINGS = [148, 100, 56, 20]; // outer ring to button, pixels
export const STONE_R = 17;
export const HOG_X = 806; // a stone stopping short of here (untouched) is hogged out
export const BACK_X = HOUSE.x + RINGS[0] + 26; // fully past this and it leaves play
export const ENDS = 4;
export const STONES_PER_END = 8;

export const TEAMS = {
  fern: {
    id: 'fern', name: 'Frostfern', short: 'FERN', skip: 'Wren Halloway',
    stone: '#0e7c86', stoneDark: '#07525c', stoneLight: '#39c2cd', ink: '#e8fbff',
  },
  ember: {
    id: 'ember', name: 'Emberwick', short: 'EMBER', skip: 'Tomas Emberwick',
    stone: '#c8432b', stoneDark: '#8c2a18', stoneLight: '#f0764f', ink: '#fff3ec',
  },
};
export const otherTeam = (id) => (id === 'fern' ? 'ember' : 'fern');

// Ice tuning: a draw to the button leaves the hand near 330 px/s.
export const ICE = {
  friction: 62, // px/s^2 of straight-line drag on a resting line
  curlGain: 26, // sideways px/s^2 at full spin once the stone slows
  sweepFrictionCut: 0.42, // sweeping removes this share of the drag
  sweepCurlCut: 0.55, // ...and this share of the curl, so the line straightens
  restitution: 0.93, // stone-on-stone liveliness
  stopSpeed: 4, // below this a stone is called at rest
  minPower: 170,
  maxPower: 560,
};

export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
