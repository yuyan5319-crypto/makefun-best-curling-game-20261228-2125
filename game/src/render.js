// All drawing: the Moonpetal hall, pebbled ice, house rings, granite stones
// with coloured handles, the sweeping brush and its polished trail, and a
// scoreboard that always shows end, hammer and score.
import { BACK_X, ENDS, HACK, HOG_X, HOUSE, RINGS, SHEET, STONE_R, TEAMS, VIEW, clamp, seededRandom } from './config.js';

const rng = seededRandom(20261228);
const SPECKLES = Array.from({ length: 900 }, () => ({
  x: SHEET.x + rng() * SHEET.w, y: SHEET.y + rng() * SHEET.h, r: 0.6 + rng() * 1.5, a: 0.05 + rng() * 0.13,
}));
const FERNS = Array.from({ length: 26 }, (_, i) => ({
  x: 30 + i * 49 + rng() * 18, y: i % 2 ? 66 : 592, s: 0.7 + rng() * 0.7, flip: i % 2 ? 1 : -1,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFern(ctx, x, y, s, flip, colour) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s * flip);
  ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -16, 10, -26); ctx.stroke();
  for (let i = 1; i <= 5; i++) {
    const t = i / 6, bx = 10 * t * t, by = -26 * t;
    const len = 13 * (1 - t * 0.65);
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - len * 0.6, by - 3, bx - len, by - 7);
    ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + len * 0.6, by - 3, bx + len, by - 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#12333f'); g.addColorStop(0.55, '#0d2733'); g.addColorStop(1, '#081a22');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Lantern glow over the house end.
  const glow = ctx.createRadialGradient(HOUSE.x, 60, 10, HOUSE.x, 60, 520);
  glow.addColorStop(0, 'rgba(255,214,150,0.20)'); glow.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const f of FERNS) drawFern(ctx, f.x, f.y, f.s, f.flip, 'rgba(94,178,166,0.20)');
  void state;
}

function drawSheet(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#dceef2'); ice.addColorStop(0.45, '#eef7f8'); ice.addColorStop(1, '#d7e9ee');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.clip();
  // Sheen bands and pebbled-ice speckle.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (i % 2) * 0.04})`;
    ctx.beginPath();
    ctx.ellipse(SHEET.x + 120 + i * 160, SHEET.y + SHEET.h / 2, 52, SHEET.h * 0.72, 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of SPECKLES) {
    ctx.fillStyle = `rgba(90,140,155,${p.a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  // Centre line, hog lines, back line, tee line.
  ctx.strokeStyle = 'rgba(70,120,140,0.45)'; ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(SHEET.x + 8, HOUSE.y); ctx.lineTo(SHEET.x + SHEET.w - 8, HOUSE.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(190,60,45,0.75)'; ctx.lineWidth = 5;
  for (const x of [HOG_X, 300]) { ctx.beginPath(); ctx.moveTo(x, SHEET.y + 6); ctx.lineTo(x, SHEET.y + SHEET.h - 6); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(70,120,140,0.6)'; ctx.lineWidth = 3;
  for (const x of [BACK_X, HOUSE.x]) { ctx.beginPath(); ctx.moveTo(x, SHEET.y + 6); ctx.lineTo(x, SHEET.y + SHEET.h - 6); ctx.stroke(); }
  ctx.fillStyle = 'rgba(40,90,110,0.75)';
  ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_X, SHEET.y + 22);
  ctx.textAlign = 'right'; ctx.fillText('BACK LINE', BACK_X - 8, SHEET.y + SHEET.h - 12); ctx.textAlign = 'center';
  ctx.save();
  ctx.fillStyle = 'rgba(47,111,180,0.13)';
  ctx.font = '800 44px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MOONPETAL RINK', 520, SHEET.y + 74);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = 'rgba(47,111,180,0.20)';
  ctx.fillText('est. the winter the ferns froze silver', 520, SHEET.y + SHEET.h - 34);
  ctx.restore();
  drawFern(ctx, 452, SHEET.y + SHEET.h - 52, 1.6, 1, 'rgba(14,124,134,0.35)');
  drawFern(ctx, 588, SHEET.y + SHEET.h - 52, 1.6, 1, 'rgba(200,67,43,0.30)');
  drawHouse(ctx);
  drawHack(ctx);
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,180,195,0.8)'; ctx.lineWidth = 2;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.stroke();
}

function drawHouse(ctx) {
  const paint = ['#2f6fb4', '#f4f8f8', '#c8432b', '#f7f3e8'];
  RINGS.forEach((r, i) => {
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2);
    ctx.fillStyle = paint[i]; ctx.fill();
    ctx.strokeStyle = 'rgba(30,60,80,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  // Cross hairs through the button.
  ctx.strokeStyle = 'rgba(30,60,80,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(HOUSE.x - RINGS[0], HOUSE.y); ctx.lineTo(HOUSE.x + RINGS[0], HOUSE.y);
  ctx.moveTo(HOUSE.x, HOUSE.y - RINGS[0]); ctx.lineTo(HOUSE.x, HOUSE.y + RINGS[0]);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#17384a'; ctx.fill();
}

function drawHack(ctx) {
  ctx.save();
  ctx.translate(HACK.x, HACK.y);
  ctx.fillStyle = '#33566b';
  roundRect(ctx, -34, -30, 16, 60, 6); ctx.fill();
  ctx.fillStyle = '#0e7c86'; roundRect(ctx, -30, -26, 8, 20, 4); ctx.fill();
  ctx.fillStyle = '#c8432b'; roundRect(ctx, -30, 6, 8, 20, 4); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(40,90,110,0.8)';
  ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HACK', HACK.x - 26, HACK.y + 52);
}

export function drawStone(ctx, s, highlight = false) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(30,60,80,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 6, STONE_R, STONE_R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  const granite = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  granite.addColorStop(0, '#f2f4f2'); granite.addColorStop(0.55, '#c3cbc9'); granite.addColorStop(1, '#7e8b8d');
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, Math.PI * 2);
  ctx.fillStyle = granite; ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,70,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  const team = TEAMS[s.team];
  const top = ctx.createRadialGradient(-4, -5, 2, 0, 0, 12);
  top.addColorStop(0, team.stoneLight); top.addColorStop(1, team.stoneDark);
  ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = top; ctx.fill();
  // Handle, turned by the stone's spin.
  ctx.rotate(s.angle || 0);
  ctx.strokeStyle = team.stoneDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -7, 9, 0); ctx.stroke();
  ctx.fillStyle = '#e9f2f2';
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (highlight) {
    ctx.save();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

// The brush: two broom heads scrubbing just ahead of the stone, spray of ice
// crystals, and the glossy polished trail it leaves on the sheet.
function drawBrushTrail(ctx, state) {
  const trail = state.brushTrail;
  if (trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i];
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * b.a})`;
      ctx.lineWidth = 30 * b.a + 4;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = `rgba(140,210,225,${0.55 * b.a})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 13 * b.a); ctx.lineTo(b.x, b.y - 13 * b.a); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(a.x, a.y + 13 * b.a); ctx.lineTo(b.x, b.y + 13 * b.a); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBrush(ctx, state) {
  const s = state.movingStone;
  if (!s || !state.sweeping) return;
  const speed = Math.hypot(s.vx, s.vy) || 1;
  const ux = s.vx / speed, uy = s.vy / speed;
  const scrub = Math.sin(state.time * 34) * 13;
  for (const side of [-1, 1]) {
    const bx = s.x + ux * 34 - uy * (side * 15 + scrub * side);
    const by = s.y + uy * 34 + ux * (side * 15 + scrub * side);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(uy, ux));
    // Broom head with bristles, handle angling back to the sweeper.
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-52, side * 30); ctx.stroke();
    ctx.fillStyle = side < 0 ? '#0e7c86' : '#c8432b';
    roundRect(ctx, -7, -17, 15, 34, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(240,230,200,0.95)'; ctx.lineWidth = 2.4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(8, i * 4.6); ctx.lineTo(17, i * 5.4); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '800 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(20,60,80,0.8)'; ctx.shadowBlur = 6;
  ctx.strokeStyle = 'rgba(16,52,66,0.9)'; ctx.lineWidth = 4; ctx.strokeText('SWEEP!', s.x + ux * 58, s.y + uy * 58 - 34);
  ctx.fillText('SWEEP!', s.x + ux * 58, s.y + uy * 58 - 34);
  ctx.restore();
}

function drawAim(ctx, state, preview) {
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const team = TEAMS[state.turnTeam];
  drawStone(ctx, { team: state.turnTeam, x: HACK.x, y: HACK.y, angle: state.spin * 0.7 });
  if (preview && preview.path.length > 1) {
    ctx.save();
    ctx.strokeStyle = team.stone; ctx.fillStyle = team.stone;
    preview.path.forEach((p, i) => {
      if (i === 0) return;
      ctx.globalAlpha = 0.16 + 0.6 * (i / preview.path.length);
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 0.9;
    ctx.setLineDash([6, 5]); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(preview.rest.x, preview.rest.y, STONE_R, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Broom target on the line the skip is calling.
  const tx = HACK.x + Math.cos(state.aimAngle) * 640;
  const ty = HACK.y + Math.sin(state.aimAngle) * 640;
  ctx.save();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(tx, ty, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tx - 22, ty); ctx.lineTo(tx - 8, ty);
  ctx.moveTo(tx + 8, ty); ctx.lineTo(tx + 22, ty);
  ctx.moveTo(tx, ty - 22); ctx.lineTo(tx, ty - 8);
  ctx.moveTo(tx, ty + 8); ctx.lineTo(tx, ty + 22);
  ctx.stroke();
  ctx.restore();
}

function hammerBadge(ctx, x, y, team) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd76a';
  roundRect(ctx, -88, -17, 176, 34, 17); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-76, 9); ctx.lineTo(-64, -6); ctx.stroke();
  ctx.fillStyle = '#5b4632';
  roundRect(ctx, -74, -13, 17, 9, 3); ctx.fill();
  ctx.fillStyle = '#4a3419';
  ctx.font = '800 15px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`HAMMER ${team.short}`, -52, 1);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,26,34,0.72)';
  ctx.fillRect(0, 0, VIEW.w, 88);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf6f7';
  ctx.font = '800 30px Georgia, serif';
  ctx.fillText('FROSTFERN CURLING', 34, 32);
  ctx.fillStyle = '#9fc6cc';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Moonpetal Rink · Wren Halloway vs Tomas Emberwick', 36, 63);
  // Score, end and hammer: the three things a curling board must shout.
  ctx.textAlign = 'center';
  ctx.font = '800 34px Georgia, serif';
  ctx.fillStyle = TEAMS.fern.stoneLight;
  ctx.fillText(`FERN ${state.score.fern}`, 716, 34);
  ctx.fillStyle = '#eaf6f7';
  ctx.fillText('—', 812, 34);
  ctx.fillStyle = TEAMS.ember.stoneLight;
  ctx.fillText(`${state.score.ember} EMBER`, 918, 34);
  ctx.font = '800 21px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`END ${Math.min(state.end, ENDS)} / ${ENDS}`, 812, 68);
  hammerBadge(ctx, 1152, 44, TEAMS[state.hammer]);
  ctx.restore();
}

function drawBottomPanel(ctx, state) {
  const y = 574;
  ctx.save();
  ctx.fillStyle = 'rgba(8,26,34,0.78)';
  roundRect(ctx, 24, y, VIEW.w - 48, 126, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(140,200,210,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textBaseline = 'middle';
  // Message line.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2f8f8';
  ctx.font = '700 23px Georgia, serif';
  ctx.fillText(state.message, 48, y + 26);
  ctx.fillStyle = '#9fc6cc';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(state.subMessage, 48, y + 52);
  // Weight meter with draw / take-out zones.
  const mx = 48, mw = 430, my = y + 92;
  ctx.fillStyle = '#9fc6cc'; ctx.font = '800 14px Georgia, serif';
  ctx.fillText('WEIGHT', mx, my - 16);
  const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, '#39c2cd'); grad.addColorStop(0.55, '#ffd76a'); grad.addColorStop(1, '#f0764f');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, mx, my - 8, mw, 16, 8); ctx.fill();
  const frac = clamp((state.power - 170) / (560 - 170), 0, 1);
  ctx.fillStyle = grad;
  if (frac > 0.01) { roundRect(ctx, mx, my - 8, mw * frac, 16, 8); ctx.fill(); }
  ctx.fillStyle = '#dceef2'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('guard', mx + mw * 0.29, my + 24);
  ctx.fillText('draw', mx + mw * 0.4, my + 24);
  ctx.fillText('take-out', mx + mw * 0.74, my + 24);
  // Handle (curl) meter.
  const hx = 540, hw = 210;
  ctx.textAlign = 'left'; ctx.fillStyle = '#9fc6cc'; ctx.font = '800 14px Georgia, serif';
  ctx.fillText('HANDLE / CURL  (A · D)', hx, my - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, hx, my - 8, hw, 16, 8); ctx.fill();
  ctx.fillStyle = '#39c2cd';
  const mid = hx + hw / 2;
  roundRect(ctx, Math.min(mid, mid + state.spin * hw / 2), my - 8, Math.abs(state.spin) * hw / 2, 16, 8); ctx.fill();
  ctx.strokeStyle = '#eaf6f7'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(mid, my - 12); ctx.lineTo(mid, my + 12); ctx.stroke();
  ctx.fillStyle = '#dceef2'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('curls left', hx + 34, my + 24);
  ctx.fillText('curls right', hx + hw - 38, my + 24);
  drawEndTable(ctx, state, 796, y + 12);
  ctx.restore();
}

function drawEndTable(ctx, state, x, y) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 14px Georgia, serif';
  ctx.fillStyle = '#9fc6cc';
  ctx.fillText('END', x + 34, y + 8);
  for (let e = 0; e < ENDS; e++) ctx.fillText(String(e + 1), x + 112 + e * 42, y + 8);
  ctx.fillText('TOTAL', x + 112 + ENDS * 42 + 22, y + 8);
  ['fern', 'ember'].forEach((id, row) => {
    const ry = y + 38 + row * 42;
    const team = TEAMS[id];
    ctx.beginPath(); ctx.arc(x + 12, ry, 9, 0, Math.PI * 2);
    ctx.fillStyle = team.stone; ctx.fill();
    ctx.fillStyle = '#eaf6f7'; ctx.font = '800 16px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(team.short, x + 27, ry);
    ctx.textAlign = 'center'; ctx.font = '700 19px Georgia, serif';
    for (let e = 0; e < ENDS; e++) {
      const cell = state.ends[e];
      const isNow = e === state.end - 1 && state.phase !== 'over';
      if (isNow) {
        ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2;
        roundRect(ctx, x + 94 + e * 42, ry - 14, 36, 28, 7); ctx.stroke();
      }
      ctx.fillStyle = cell ? '#f2f8f8' : 'rgba(200,225,230,0.4)';
      ctx.fillText(cell ? String(cell[row]) : '·', x + 112 + e * 42, ry);
    }
    ctx.fillStyle = '#ffd76a'; ctx.font = '800 22px Georgia, serif';
    ctx.fillText(String(state.score[id]), x + 112 + ENDS * 42 + 22, ry);
    // Stones still to throw this end.
    const left = 8 - state.thrown[id];
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.arc(x + 30 + i * 17, ry + 21, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i < left ? team.stoneLight : 'rgba(255,255,255,0.16)';
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.save();
  ctx.fillStyle = 'rgba(6,20,27,0.55)';
  ctx.fillRect(0, 88, VIEW.w, 486);
  const bw = 760, bh = state.banner.lines.length > 2 ? 300 : 238;
  const bx = (VIEW.w - bw) / 2, by = 196;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  ctx.fillStyle = 'rgba(13,42,54,0.96)';
  roundRect(ctx, bx, by, bw, bh, 22); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5;
  roundRect(ctx, bx, by, bw, bh, 22); ctx.stroke();
  drawFern(ctx, bx + 52, by + bh - 26, 1.5, 1, 'rgba(94,200,180,0.8)');
  drawFern(ctx, bx + bw - 62, by + bh - 26, 1.5, 1, 'rgba(240,150,110,0.8)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 46px Georgia, serif';
  ctx.fillText(state.banner.title, VIEW.w / 2, by + 62);
  ctx.fillStyle = '#eaf6f7';
  state.banner.lines.forEach((line, i) => {
    ctx.font = i === 0 ? '700 25px Georgia, serif' : '19px Georgia, serif';
    ctx.fillText(line, VIEW.w / 2, by + 122 + i * 38);
  });
  ctx.restore();
}

function drawParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawScene(ctx, state, preview) {
  drawHall(ctx, state);
  drawSheet(ctx);
  drawBrushTrail(ctx, state);
  drawAim(ctx, state, preview);
  const counting = new Set(state.counting || []);
  for (const s of state.stones) {
    if (s.inPlay) drawStone(ctx, s, counting.has(s));
  }
  drawBrush(ctx, state);
  drawParticles(ctx, state);
  drawTopBar(ctx, state);
  drawBottomPanel(ctx, state);
  drawBanner(ctx, state);
}
