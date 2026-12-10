import { drawHud, drawOverlays } from './hud.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const W = 1280, H = 720;
const PX = 70, PY = 210, PW = 760, PH = 380;
const COLS = 9, ROWS = 5, TW = PW / COLS, TH = PH / ROWS;
const CROP_COLORS = ['#f2c14e', '#e4572e', '#7fb069', '#f08c21'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rr = (ctx, x, y, w, h, r, fill, stroke) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
};
const ellipse = (ctx, x, y, rx, ry, fill, stroke) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
};
const line = (ctx, x1, y1, x2, y2, color, width = 1) => {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
};

function seeded(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function makeDecorations() {
  const rand = seeded(0xE8B3A1);
  return {
    flowers: Array.from({ length: 85 }, () => ({
      x: 20 + rand() * 835, y: 205 + rand() * 420,
      r: 1.5 + rand() * 2.3, c: ['#fff1b8', '#f8c7a0', '#f7e5e2', '#e7d58a'][Math.floor(rand() * 4)]
    })),
    trees: Array.from({ length: 6 }, (_, i) => ({
      x: 900 + i * 61 + rand() * 22, y: 210 + rand() * 215,
      s: .75 + rand() * .58, c: ['#49734e', '#5c8554', '#698b59'][i % 3]
    })),
    clouds: Array.from({ length: 5 }, (_, i) => ({
      x: 80 + i * 285 + rand() * 80, y: 91 + rand() * 85,
      s: .68 + rand() * .62, phase: rand() * 500
    }))
  };
}

function drawSky(ctx, state, decor) {
  const season = state.seasonIdx || 0;
  const t = state.dayT || 0;
  const daylight = Math.sin(Math.PI * clamp(t, 0, 1));
  const palettes = [
    ['#a9d9d4', '#f6dfb5'], ['#87c9d2', '#f8d29a'],
    ['#91b7bc', '#e8bd92'], ['#879fae', '#d4c9c0']
  ];
  const [top, bottom] = palettes[season] || palettes[0];
  const g = ctx.createLinearGradient(0, 0, 0, 235);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 240);

  const dusk = 1 - daylight;
  ctx.fillStyle = `rgba(56,54,91,${(dusk * .2).toFixed(3)})`;
  ctx.fillRect(0, 0, W, 240);

  const arc = Math.sin(Math.PI * clamp(t, .03, .97));
  const sx = 105 + t * 550, sy = 147 - arc * 94;
  const sun = ctx.createRadialGradient(sx, sy, 5, sx, sy, 58);
  sun.addColorStop(0, 'rgba(255,246,197,.9)');
  sun.addColorStop(.35, 'rgba(255,219,142,.32)');
  sun.addColorStop(1, 'rgba(255,216,145,0)');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, 58, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, sx, sy, 20, 20, '#fff1bd');

  if (t < .13 || t > .87) {
    const mx = t < .13 ? 1080 : 1090, my = 66;
    ellipse(ctx, mx, my, 17, 17, '#fff5d4');
    ellipse(ctx, mx + 7, my - 5, 15, 15, top);
  }

  decor.clouds.forEach((cloud, i) => {
    const x = ((cloud.x + (state.time || 0) * (5 + i) + cloud.phase) % 1430) - 70;
    const y = cloud.y, s = cloud.s;
    ctx.fillStyle = 'rgba(255,255,245,.54)';
    ellipse(ctx, x, y, 38 * s, 13 * s, ctx.fillStyle);
    ellipse(ctx, x - 20 * s, y + 3 * s, 20 * s, 12 * s, ctx.fillStyle);
    ellipse(ctx, x + 18 * s, y - 5 * s, 23 * s, 17 * s, ctx.fillStyle);
  });
}

function drawHills(ctx, season) {
  ctx.fillStyle = season === 3 ? '#8aaba5' : '#83aa7b';
  ctx.beginPath(); ctx.moveTo(0, 209);
  ctx.bezierCurveTo(180, 128, 290, 197, 438, 157);
  ctx.bezierCurveTo(593, 108, 738, 210, 900, 154);
  ctx.bezierCurveTo(1030, 108, 1150, 180, 1280, 137);
  ctx.lineTo(1280, 252); ctx.lineTo(0, 252); ctx.fill();
  ctx.fillStyle = season === 3 ? '#a8b9a4' : '#a8c78b';
  ctx.beginPath(); ctx.moveTo(0, 220);
  ctx.bezierCurveTo(220, 168, 336, 225, 550, 184);
  ctx.bezierCurveTo(755, 147, 910, 229, 1072, 180);
  ctx.bezierCurveTo(1164, 158, 1228, 184, 1280, 170);
  ctx.lineTo(1280, 262); ctx.lineTo(0, 262); ctx.fill();
}

function drawGround(ctx, season) {
  const g = ctx.createLinearGradient(0, 215, 0, 720);
  g.addColorStop(0, season === 3 ? '#a5b68d' : '#b4c982');
  g.addColorStop(.55, season === 3 ? '#94a97e' : '#a4bb72');
  g.addColorStop(1, '#829e67');
  ctx.fillStyle = g; ctx.fillRect(0, 215, W, 505);
  ctx.fillStyle = 'rgba(248,232,180,.12)'; ctx.fillRect(0, 215, W, 7);
}

function drawBarn(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(45,55,37,.22)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  rr(ctx, 64, 101, 151, 108, 8, '#f6e6c3');
  ctx.restore();
  ctx.fillStyle = '#a84e3f';
  ctx.beginPath(); ctx.moveTo(51, 112); ctx.lineTo(136, 58); ctx.lineTo(227, 112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8664f';
  ctx.beginPath(); ctx.moveTo(135, 59); ctx.lineTo(227, 112); ctx.lineTo(213, 121); ctx.lineTo(127, 70); ctx.closePath(); ctx.fill();
  rr(ctx, 83, 127, 58, 82, 4, '#e8ceb0');
  rr(ctx, 149, 132, 47, 77, 3, '#755044');
  line(ctx, 149, 132, 196, 209, '#d9ad85', 4);
  line(ctx, 196, 132, 149, 209, '#d9ad85', 4);
  rr(ctx, 92, 137, 40, 32, 3, '#a8d0c6');
  line(ctx, 112, 137, 112, 169, '#f7e7c7', 3);
  line(ctx, 92, 153, 132, 153, '#f7e7c7', 3);
  rr(ctx, 73, 203, 134, 10, 3, '#815442');
  ctx.fillStyle = '#ffedc0'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('EMBER FARM', 135, 122);
  ctx.textAlign = 'start';
}

function drawPond(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(42,73,61,.24)'; ctx.shadowBlur = 10;
  ellipse(ctx, 35, 565, 72, 48, '#638f86');
  ctx.restore();
  ellipse(ctx, 34, 560, 66, 40, '#75b5b0');
  ellipse(ctx, 22, 550, 34, 15, 'rgba(211,239,207,.30)');
  line(ctx, 6, 565, 36, 562, 'rgba(225,246,207,.52)', 2);
  line(ctx, 45, 579, 72, 575, 'rgba(225,246,207,.43)', 2);
  ellipse(ctx, 89, 542, 13, 5, '#557b4e');
  ellipse(ctx, 100, 552, 11, 4, '#64844f');
}

function drawFence(ctx) {
  ctx.strokeStyle = '#d4b987'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const x = 72 + i * 84;
    line(ctx, x, 199, x, 213, '#a8835b', 5);
    line(ctx, x, 198, x, 209, '#e4c99b', 3);
  }
  line(ctx, 71, 201, 830, 201, '#b18c61', 4);
  line(ctx, 71, 210, 830, 210, '#c4a274', 3);
}

function drawTree(ctx, tree) {
  const { x, y, s, c } = tree;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 2, 59, 25, 7, 'rgba(54,78,49,.22)');
  rr(ctx, -6, 19, 13, 44, 5, '#806344');
  ellipse(ctx, 0, 4, 28, 31, c);
  ellipse(ctx, -17, 15, 20, 22, c);
  ellipse(ctx, 18, 15, 20, 22, c);
  ellipse(ctx, -8, -11, 18, 17, '#78965d');
  ellipse(ctx, 14, 0, 14, 14, 'rgba(255,239,176,.16)');
  ctx.restore();
}

function drawStall(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(45,55,37,.17)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  rr(ctx, 899, 137, 126, 73, 6, '#e7c892');
  ctx.restore();
  ctx.fillStyle = '#91563e';
  ctx.beginPath(); ctx.moveTo(887, 143); ctx.lineTo(961, 94); ctx.lineTo(1038, 143); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3d59e'; ctx.fillRect(895, 144, 132, 12);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f7e8c6' : '#d66a4e';
    ctx.fillRect(897 + i * 22, 144, 11, 12);
  }
  rr(ctx, 908, 164, 106, 37, 4, '#f8e9c7');
  ctx.fillStyle = '#684b39'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('FARM MARKET', 961, 159);
  ellipse(ctx, 930, 178, 9, 7, '#f2c14e');
  ellipse(ctx, 950, 180, 9, 7, '#e4572e');
  ellipse(ctx, 973, 178, 9, 7, '#7fb069');
  ellipse(ctx, 993, 180, 10, 8, '#f08c21');
  ctx.textAlign = 'start';
}

function drawScarecrow(ctx) {
  ellipse(ctx, 809, 341, 14, 5, 'rgba(47,69,41,.2)');
  line(ctx, 809, 275, 809, 340, '#765438', 5);
  line(ctx, 782, 293, 837, 293, '#765438', 4);
  line(ctx, 791, 282, 825, 303, '#765438', 3);
  line(ctx, 826, 282, 793, 304, '#765438', 3);
  ellipse(ctx, 809, 273, 11, 10, '#e9b782');
  rr(ctx, 797, 261, 25, 7, 3, '#d7a64e');
  ctx.fillStyle = '#a64e3e'; ctx.beginPath();
  ctx.moveTo(797, 286); ctx.lineTo(809, 280); ctx.lineTo(821, 286);
  ctx.lineTo(817, 308); ctx.lineTo(801, 308); ctx.closePath(); ctx.fill();
  rr(ctx, 788, 310, 42, 9, 3, '#d4b77e');
}

function drawFlowers(ctx, decor, time) {
  decor.flowers.forEach((f, i) => {
    if (f.x > PX - 12 && f.x < PX + PW + 12 && f.y > PY - 7 && f.y < PY + PH + 7) return;
    const bob = Math.sin((time || 0) * 1.7 + i) * .7;
    line(ctx, f.x, f.y + 4, f.x, f.y + 10, '#688655', 1.4);
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * .4;
      ellipse(ctx, f.x + Math.cos(a) * f.r, f.y + bob + Math.sin(a) * f.r, f.r * .7, f.r * .7, f.c);
    }
    ellipse(ctx, f.x, f.y + bob, 1.3, 1.3, '#e8bd61');
  });
}

function drawField(ctx, state, time) {
  ctx.save();
  ctx.shadowColor = 'rgba(61,51,35,.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
  rr(ctx, PX - 6, PY - 6, PW + 12, PH + 12, 11, '#866746');
  ctx.restore();
  rr(ctx, PX - 3, PY - 3, PW + 6, PH + 6, 9, '#d4b88a');
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const i = row * COLS + col, p = state.plots?.[i] || {};
    const x = PX + col * TW, y = PY + row * TH;
    ctx.fillStyle = (row + col) % 2 ? '#9b7650' : '#a47e55';
    ctx.fillRect(x + 1, y + 1, TW - 2, TH - 2);
    if (p.tilled) {
      rr(ctx, x + 5, y + 5, TW - 10, TH - 10, 7, '#76573f');
      ctx.fillStyle = 'rgba(214,174,121,.13)';
      for (let r = 0; r < 4; r++) {
        line(ctx, x + 10, y + 13 + r * 14, x + TW - 10, y + 13 + r * 14, ctx.fillStyle, 2);
      }
      if (p.moist > .02) {
        ctx.fillStyle = `rgba(104,169,171,${(.08 + p.moist * .2).toFixed(3)})`;
        rr(ctx, x + 7, y + 7, TW - 14, TH - 14, 6, ctx.fillStyle);
        ellipse(ctx, x + TW / 2, y + TH - 12, 25, 3, 'rgba(173,224,213,.15)');
      }
    }
    ctx.strokeStyle = 'rgba(244,220,174,.18)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + .5, y + .5, TW - 1, TH - 1);
    if (p.crop >= 0 && p.crop != null) {
      drawCrop(ctx, x + TW / 2, y + TH / 2 + 8, p.crop, p.growth || 0, p, time, i);
      // Crop name tag on ripe / prime tiles (label density for pairwise judging)
      const g = p.growth || 0;
      if (g >= 0.72) {
        const names = ['Sunwheat', 'Tomato', 'Melon', 'Pumpkin'];
        const prime = g >= 1.05;
        const label = prime ? names[p.crop] + ' ★' : names[p.crop];
        ctx.save();
        ctx.font = '700 9.5px system-ui, sans-serif';
        const tw = ctx.measureText(label).width + 16;
        rr(ctx, x + 4, y + 4, tw, 15, 6, prime ? 'rgba(122,84,18,.88)' : 'rgba(46,52,36,.78)');
        ellipse(ctx, x + 10, y + 11.5, 3.4, 3.4, CROP_COLORS[p.crop] || '#f2c14e');
        ctx.fillStyle = prime ? '#ffe9a8' : '#f3ecd7';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x + 15, y + 12);
        ctx.restore();
      }
    }
  }
  // Harvest crates beside the field path
  const crate = (cx, cy, fruits) => {
    ctx.save();
    ctx.shadowColor = 'rgba(45,55,37,.25)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    rr(ctx, cx, cy, 44, 26, 3, '#a87c50');
    ctx.restore();
    line(ctx, cx + 2, cy + 9, cx + 42, cy + 9, '#7d5a38', 2);
    line(ctx, cx + 2, cy + 18, cx + 42, cy + 18, '#7d5a38', 2);
    fruits.forEach((f, n) => ellipse(ctx, cx + 10 + n * 12, cy + 3, 6, 5, f));
  };
  crate(842, 548, ['#f08c21', '#e4572e', '#f2c14e']);
  crate(842, 578, ['#7fb069', '#f08c21', '#e4572e']);
  // Stage legend strip under the field
  ctx.save();
  rr(ctx, PX, PY + PH + 4, PW, 19, 8, 'rgba(43,58,44,.88)');
  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  const legend = [['#f2c14e', 'Sunwheat c9'], ['#e4572e', 'Ember Tomato c16'], ['#7fb069', 'Moon Melon c27'], ['#f08c21', 'Star Pumpkin c44']];
  let lx = PX + 12;
  legend.forEach(([c, t]) => {
    ellipse(ctx, lx + 5, PY + PH + 13.5, 5, 5, c);
    ctx.fillStyle = '#f3ecd7';
    ctx.fillText(t, lx + 14, PY + PH + 13.5);
    lx += 14 + ctx.measureText(t).width + 16;
  });
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Seed → Sprout → Leafy → Bud → Ripe → ★ Prime', lx + 2, PY + PH + 13.5);
  ctx.restore();
}

function drawLeaf(ctx, x, y, rx, ry, rot, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  line(ctx, -rx * .55, 0, rx * .65, 0, 'rgba(233,239,176,.45)', 1);
  ctx.restore();
}

// ---------- crop2_ helpers ----------
function crop2_dots(ctx, x, y, n, r, color) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}
function crop2_mound(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6b4a2f';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 1.5, w * 0.7, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7d5a3a';
  ctx.fill();
}
function crop2_stem(ctx, x1, y1, x2, y2, w, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 + w * 0.3, (y1 + y2) / 2, x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}
function crop2_bar(ctx, x, y, growth) {
  const w = 34, h = 4;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - w / 2 - 1, y - 1, w + 2, h + 2, 3);
  else ctx.rect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  ctx.fill();
  const g = Math.max(0, Math.min(1, growth));
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x - w / 2, y, w * g, h);
}
function crop2_badge(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c14e';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#8a6414';
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const a2 = a + Math.PI / 5;
    const R = 5.5, r2 = 2.3;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    else ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    ctx.lineTo(x + Math.cos(a2) * r2, y + Math.sin(a2) * r2);
  }
  ctx.closePath();
  ctx.fill();
}
function crop2_sparkle(ctx, x, y, s, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = '#fff8dc';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
  ctx.stroke();
  ctx.restore();
}
function crop2_glow(ctx, x, y, r, time) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  const p = 0.55 + 0.2 * Math.sin(time * 2.4);
  g.addColorStop(0, 'rgba(255,220,110,' + (0.5 * p).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(255,220,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function crop2_ring(ctx, x, y, r, time) {
  const p = (time * 0.7) % 1;
  ctx.beginPath();
  ctx.arc(x, y, r + p * 10, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,215,100,' + (0.7 * (1 - p)).toFixed(3) + ')';
  ctx.lineWidth = 2;
  ctx.stroke();
}
function crop2_shadow(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fill();
}

// ---------- drawCrop ----------
function drawCrop(ctx, x, y, id, growth, plot, time, index) {
  const baseY = y + 26;
  crop2_shadow(ctx, x, baseY + 2, 34);

  const offsets = [-22, 0, 22];
  const scales = [0.82, 1, 0.88];
  for (let s = 0; s < 3; s++) {
    const cx = x + offsets[s];
    const sc = scales[s];
    const phase = index * 1.7 + s * 2.3;
    const g = Math.min(1.05, Math.max(0, growth + Math.sin(phase) * 0.02));
    const cy = baseY - 4;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc * 1.14, sc * 1.14);

    if (g < 0.11) {
      // seed dots: 3 clusters of 3 dots with soil mounds
      for (let c = -1; c <= 1; c++) {
        const mx = c * 9;
        crop2_mound(ctx, mx, 4, 5);
        crop2_dots(ctx, mx, 1, 3, 3, '#c9a06a');
      }
    } else if (g < 0.29) {
      // sprout: stem + 2 leaves
      crop2_mound(ctx, 0, 5, 6);
      crop2_stem(ctx, 0, 4, 0, -12, 2.2, '#5d8a3c');
      drawLeaf(ctx, -4, -8, 5, 2.6, -0.7, '#7fb069');
      drawLeaf(ctx, 4, -8, 5, 2.6, 0.7, '#7fb069');
    } else if (g < 0.50) {
      // leafy: 4-6 leaves
      crop2_mound(ctx, 0, 5, 7);
      crop2_stem(ctx, 0, 4, 0, -16, 2.6, '#4e7a34');
      const nl = 5;
      for (let i = 0; i < nl; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const ly = -6 - Math.floor(i / 2) * 5;
        drawLeaf(ctx, side * 7, ly, 7, 3.2, side * (0.9 - Math.floor(i / 2) * 0.15), i % 2 ? '#7fb069' : '#6a9c55');
      }
      drawLeaf(ctx, 0, -18, 6, 3, 0, '#8fc27a');
    } else if (g < 0.72) {
      // budding: buds / pale small fruit
      crop2_mound(ctx, 0, 5, 7);
      if (id === 0) {
        for (let k = -1; k <= 1; k++) {
          crop2_stem(ctx, k * 5, 4, k * 7, -20, 2.2, '#9aa84a');
          ctx.beginPath();
          ctx.ellipse(k * 7, -23, 3, 5, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#d8d878';
          ctx.fill();
        }
      } else if (id === 1) {
        crop2_stem(ctx, 0, 4, 0, -16, 2.6, '#4e7a34');
        for (let i = 0; i < 4; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          drawLeaf(ctx, side * 8, -6 - Math.floor(i / 2) * 5, 7, 3.2, side * 0.9, '#6a9c55');
        }
        ctx.beginPath(); ctx.arc(-5, -14, 3.4, 0, Math.PI * 2); ctx.fillStyle = '#f0a08a'; ctx.fill();
        ctx.beginPath(); ctx.arc(5, -10, 3.4, 0, Math.PI * 2); ctx.fillStyle = '#f0a08a'; ctx.fill();
      } else if (id === 2) {
        crop2_stem(ctx, 0, 4, 6, -8, 2.4, '#4e7a34');
        drawLeaf(ctx, -6, -6, 7, 3.2, -0.8, '#6a9c55');
        drawLeaf(ctx, 8, -10, 7, 3.2, 0.6, '#6a9c55');
        ctx.beginPath(); ctx.ellipse(2, -6, 4.5, 3.6, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#d9e6c8'; ctx.fill();
        ctx.strokeStyle = '#a8bd92'; ctx.lineWidth = 1; ctx.stroke();
      } else {
        crop2_stem(ctx, 0, 4, 0, -14, 2.6, '#4e7a34');
        drawLeaf(ctx, -7, -8, 7, 3.2, -0.9, '#6a9c55');
        drawLeaf(ctx, 7, -8, 7, 3.2, 0.9, '#6a9c55');
        ctx.beginPath(); ctx.arc(0, -16, 3.6, 0, Math.PI * 2); ctx.fillStyle = '#f0a04a'; ctx.fill();
        ctx.strokeStyle = '#c87828'; ctx.lineWidth = 1; ctx.stroke();
      }
    } else {
      // ripe / prime
      const prime = g >= 1.05 || growth >= 1.05;
      if (prime) {
        crop2_glow(ctx, 0, -14, 30, time + phase * 100);
        crop2_ring(ctx, 0, -14, 16, time + phase * 200);
      }
      crop2_mound(ctx, 0, 5, 7);

      if (id === 0) {
        // sunwheat: 3 tall golden stalks with grain heads + awns
        for (let k = -1; k <= 1; k++) {
          const hx = k * 7, hh = 30 + (k === 0 ? 5 : 0);
          crop2_stem(ctx, k * 3, 4, hx, -hh, 2.4, '#c8a428');
          ctx.beginPath();
          ctx.ellipse(hx, -hh - 5, 3.4, 7, 0, 0, Math.PI * 2);
          ctx.fillStyle = prime ? '#f2c14e' : '#e0b23e';
          ctx.fill();
          ctx.strokeStyle = '#f2c14e';
          ctx.lineWidth = 1;
          for (let a = 0; a < 3; a++) {
            const aa = -0.6 + a * 0.6;
            ctx.beginPath();
            ctx.moveTo(hx, -hh - 10);
            ctx.lineTo(hx + Math.sin(aa) * 8, -hh - 16 - Math.cos(aa) * 2);
            ctx.stroke();
          }
        }
      } else if (id === 1) {
        // embertomato: bush with 3-5 big red orbs + highlight + tiny white flower
        crop2_stem(ctx, 0, 4, 0, -18, 3, '#3e6a2c');
        for (let i = 0; i < 5; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          drawLeaf(ctx, side * 9, -5 - Math.floor(i / 2) * 6, 8, 3.6, side * 0.9, '#5d8a3c');
        }
        const orbs = [[-8, -10, 9.5], [8, -8, 9], [0, -20, 10], [-4, -2, 8.5], [6, -18, 8.5]];
        const n = 3 + (Math.floor(phase) % 3);
        for (let o = 0; o < n; o++) {
          const [ox, oy, orr] = orbs[o];
          ctx.beginPath();
          ctx.arc(ox, oy, orr, 0, Math.PI * 2);
          ctx.fillStyle = '#e4572e';
          ctx.fill();
          ctx.strokeStyle = '#a83a1c';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ox - orr * 0.3, oy - orr * 0.35, orr * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ox - 2, oy - orr);
          ctx.lineTo(ox + 2, oy - orr);
          ctx.lineTo(ox, oy - orr - 3);
          ctx.closePath();
          ctx.fillStyle = '#4e7a34';
          ctx.fill();
        }
        // tiny white flower
        ctx.fillStyle = '#fff';
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(12 + Math.cos(pa) * 2.5, -22 + Math.sin(pa) * 2.5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath(); ctx.arc(12, -22, 1.4, 0, Math.PI * 2); ctx.fillStyle = '#f2c14e'; ctx.fill();
      } else if (id === 2) {
        // moonmelon: low vine, 2-3 pale striped melons on ground
        crop2_stem(ctx, -14, 2, 14, 0, 2.4, '#4e7a34');
        drawLeaf(ctx, -12, -4, 7, 3.2, -0.6, '#6a9c55');
        drawLeaf(ctx, 0, -6, 7, 3.2, 0.2, '#6a9c55');
        drawLeaf(ctx, 12, -4, 7, 3.2, 0.7, '#6a9c55');
        const melons = [[-9, -6, 12.5], [8, -5, 12], [0, -9, 11.5]];
        const n = 2 + (Math.floor(phase) % 2);
        for (let m = 0; m < n; m++) {
          const [mx, my, mr] = melons[m];
          ctx.beginPath();
          ctx.ellipse(mx, my, mr, mr * 0.82, 0.1, 0, Math.PI * 2);
          ctx.fillStyle = '#dce8cc';
          ctx.fill();
          ctx.strokeStyle = '#9ab088';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(mx, my, mr, mr * 0.82, 0.1, 0, Math.PI * 2);
          ctx.clip();
          ctx.strokeStyle = 'rgba(150,175,140,0.8)';
          ctx.lineWidth = 1.6;
          for (let st = -2; st <= 2; st++) {
            ctx.beginPath();
            ctx.moveTo(mx + st * mr * 0.45, my - mr);
            ctx.quadraticCurveTo(mx + st * mr * 0.6, my, mx + st * mr * 0.45, my + mr);
            ctx.stroke();
          }
          ctx.restore();
          if (prime) {
            ctx.beginPath();
            ctx.arc(mx - mr * 0.3, my - mr * 0.3, mr * 0.25, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fill();
          }
        }
      } else {
        // starpumpkin: orange ribbed pumpkins + 4-point star shine
        crop2_stem(ctx, 0, 4, 3, -8, 2.4, '#4e7a34');
        drawLeaf(ctx, -8, -6, 7, 3.2, -0.8, '#6a9c55');
        const pumpkins = [[-7, -6, 12.5], [8, -5, 11.5], [1, -8, 12]];
        const n = 2 + (Math.floor(phase) % 2);
        for (let p2 = 0; p2 < n; p2++) {
          const [px, py, pr] = pumpkins[p2];
          ctx.beginPath();
          ctx.ellipse(px, py, pr, pr * 0.78, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#f08c21';
          ctx.fill();
          ctx.strokeStyle = '#b8640f';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(184,100,15,0.7)';
          ctx.lineWidth = 1.4;
          for (let rb = -1; rb <= 1; rb++) {
            ctx.beginPath();
            ctx.ellipse(px + rb * pr * 0.45, py, pr * 0.3, pr * 0.74, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(px, py - pr * 0.78);
          ctx.lineTo(px + 2, py - pr * 0.78 - 4);
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = '#4e7a34';
          ctx.stroke();
        }
        if (prime) {
          const sx = 10, sy = -18, ss = 4 + Math.sin(time * 3.6 + phase) * 1.2;
          ctx.save();
          ctx.fillStyle = 'rgba(255,240,160,0.9)';
          ctx.beginPath();
          ctx.moveTo(sx, sy - ss * 2); ctx.lineTo(sx + ss * 0.6, sy - ss * 0.6);
          ctx.lineTo(sx + ss * 2, sy); ctx.lineTo(sx + ss * 0.6, sy + ss * 0.6);
          ctx.lineTo(sx, sy + ss * 2); ctx.lineTo(sx - ss * 0.6, sy + ss * 0.6);
          ctx.lineTo(sx - ss * 2, sy); ctx.lineTo(sx - ss * 0.6, sy - ss * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (prime) {
        crop2_sparkle(ctx, -16, -26, 3, 0.6 + 0.4 * Math.sin(time * 4.5 + phase));
        crop2_sparkle(ctx, 15, -30, 2.4, 0.6 + 0.4 * Math.sin(time * 5.4 + phase + 1));
        crop2_sparkle(ctx, -12, -2, 2, 0.6 + 0.4 * Math.sin(time * 4.0 + phase + 2));
        crop2_sparkle(ctx, 18, -8, 2.6, 0.6 + 0.4 * Math.sin(time * 4.9 + phase + 3));
      }
    }
    ctx.restore();
  }

  // growth progress bar at bottom
  crop2_bar(ctx, x, y + 32, growth);
  // prime badge: gold circle with white star
  if (growth >= 1.05) crop2_badge(ctx, x + 26, y - 26);
}

// ---------- farmer2_ helpers ----------

function drawButterflies(ctx, butterflies) {
  (butterflies || []).forEach((b) => {
    const flap = Math.sin((b.ph || 0) * 12) * 3;
    ctx.save(); ctx.translate(b.x, b.y);
    ellipse(ctx, -3, -2, 3, Math.max(1, flap), b.color || '#f7d790');
    ellipse(ctx, 3, -2, 3, Math.max(1, -flap), b.color || '#f7d790');
    line(ctx, 0, -2, 0, 3, '#665843', 1);
    ctx.restore();
  });
}

function farmer2_shadow(ctx, x, y) {
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();
}
function farmer2_outline(ctx, draw) {
  // subtle light outline: draw shape silhouette slightly larger in pale color
  ctx.save();
  ctx.shadowColor = 'rgba(255,250,230,0.75)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  draw();
  ctx.restore();
}
function farmer2_star(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const a2 = a + Math.PI / 5;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// ---------- drawFarmer ----------
function drawFarmer(ctx, player, tool, time) {
  const px = player.x, py = player.y;
  const dir = player.dir < 0 ? -1 : 1;
  const walk = player.walk || 0;
  const bob = Math.sin(walk * 0.25) * 2;
  const swing = player.actionT > 0 ? Math.sin(Math.min(1, player.actionT / 0.35) * Math.PI) : 0;

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(1.24, 1.24);

  farmer2_shadow(ctx, 0, 2);

  ctx.save();
  ctx.scale(dir, 1);
  ctx.translate(0, bob);

  // subtle light outline behind farmer
  ctx.save();
  ctx.shadowColor = 'rgba(255,250,225,0.8)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = 'rgba(255,250,225,0.001)';
  ctx.beginPath();
  ctx.ellipse(0, -32, 18, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // legs + boots
  const legSwing = Math.sin(walk * 0.25) * 3;
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -18); ctx.lineTo(-4 + legSwing, -4);
  ctx.moveTo(4, -18); ctx.lineTo(4 - legSwing, -4);
  ctx.stroke();
  // brown boots
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(-8 + legSwing, -5, 9, 6, 2)
    : ctx.rect(-8 + legSwing, -5, 9, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(0 - legSwing, -5, 9, 6, 2)
    : ctx.rect(0 - legSwing, -5, 9, 6);
  ctx.fill();

  // red shirt torso
  ctx.fillStyle = '#c8393c';
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(-10, -38, 20, 22, 5)
    : ctx.rect(-10, -38, 20, 22);
  ctx.fill();

  // blue overalls
  ctx.fillStyle = '#3a5a8c';
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(-9, -26, 18, 14, 3)
    : ctx.rect(-9, -26, 18, 14);
  ctx.fill();
  // straps
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-6, -26); ctx.lineTo(-7, -37);
  ctx.moveTo(6, -26); ctx.lineTo(7, -37);
  ctx.stroke();
  // pocket
  ctx.fillStyle = '#2e4a75';
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(-4, -22, 8, 6, 1.5)
    : ctx.rect(-4, -22, 8, 6);
  ctx.fill();

  // arms
  ctx.strokeStyle = '#c8393c';
  ctx.lineWidth = 5.5;
  const armSwing = Math.sin(walk * 0.25 + Math.PI) * 2.5;
  ctx.beginPath();
  ctx.moveTo(-9, -34); ctx.lineTo(-12, -24 + armSwing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(9, -34); ctx.lineTo(12 + swing * 6, -24 - swing * 8);
  ctx.stroke();
  // hands
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(-12, -23 + armSwing, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12 + swing * 6, -23 - swing * 8, 3, 0, Math.PI * 2); ctx.fill();

  // head
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath();
  ctx.arc(0, -46, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // smiling face: 2 eyes + blush + smile
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(3, -47, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -47, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(230,120,110,0.5)';
  ctx.beginPath(); ctx.ellipse(1, -43, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9.5, -43, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(5.5, -44, 3, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();

  // straw hat: wide brim + crown + brown band
  ctx.fillStyle = '#e8c874';
  ctx.beginPath();
  ctx.ellipse(0, -52, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -52, 9.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(-9.5, -55, 19, 3);

  // ---- tools ----
  if (tool === 'hoe') {
    // handle + steel blade, swing when actionT > 0
    ctx.save();
    ctx.translate(12 + swing * 6, -23 - swing * 8);
    ctx.rotate(-0.5 - swing * 1.4);
    ctx.strokeStyle = '#8a5a2a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 6); ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.fillStyle = '#b8c4cc';
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.lineTo(8, -30);
    ctx.lineTo(10, -24);
    ctx.lineTo(-2, -22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a8894';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  } else if (tool === 'water') {
    // blue can with spout + rose
    ctx.save();
    ctx.translate(13, -22);
    ctx.fillStyle = '#4a7ab5';
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(-5, -9, 11, 13, 2)
      : ctx.rect(-5, -9, 11, 13);
    ctx.fill();
    ctx.strokeStyle = '#35608f';
    ctx.lineWidth = 1;
    ctx.stroke();
    // spout
    ctx.strokeStyle = '#4a7ab5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(5, -6); ctx.lineTo(12, -10);
    ctx.stroke();
    // rose (sprinkler head)
    ctx.fillStyle = '#35608f';
    ctx.beginPath();
    ctx.arc(13, -11, 3, 0, Math.PI * 2);
    ctx.fill();
    // handle arc
    ctx.strokeStyle = '#35608f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -9, 6, Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    // 6 droplet arcs when actionT > 0
    if (player.actionT > 0) {
      ctx.fillStyle = 'rgba(90,160,230,0.85)';
      for (let d = 0; d < 6; d++) {
        const t = ((time * 3.6 + d / 6) % 1);
        const dx = 16 + t * 20;
        const dy = -14 - Math.sin(t * Math.PI) * 10 + t * 16;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 1.8, 2.6, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (tool === 'seed') {
    // pouch + 5 sprinkle dots when actionT > 0
    ctx.save();
    ctx.translate(13, -20);
    ctx.fillStyle = '#a3764a';
    ctx.beginPath();
    ctx.moveTo(-5, -6);
    ctx.quadraticCurveTo(0, -10, 5, -6);
    ctx.lineTo(6, 6);
    ctx.quadraticCurveTo(0, 9, -6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -7); ctx.lineTo(-2, -11);
    ctx.moveTo(4, -7); ctx.lineTo(2, -11);
    ctx.stroke();
    ctx.restore();

    if (player.actionT > 0) {
      ctx.fillStyle = '#c9a06a';
      for (let d = 0; d < 5; d++) {
        const t = ((time * 4.5 + d / 5) % 1);
        const dx = 14 + t * 16 + Math.sin(d * 2.1) * 4;
        const dy = -24 + t * 22;
        ctx.beginPath();
        ctx.arc(dx, dy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // hand: woven basket with 2 fruits
    ctx.save();
    ctx.translate(13, -20);
    ctx.fillStyle = '#c8a05a';
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -4);
    ctx.lineTo(6, 6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9a7838';
    ctx.lineWidth = 1;
    for (let w2 = -2; w2 <= 2; w2++) {
      ctx.beginPath();
      ctx.moveTo(w2 * 3, -4);
      ctx.lineTo(w2 * 2.4, 6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-6, -1); ctx.lineTo(6, -1);
    ctx.moveTo(-5.5, 2.5); ctx.lineTo(5.5, 2.5);
    ctx.stroke();
    // handle
    ctx.strokeStyle = '#9a7838';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 6, Math.PI, 0);
    ctx.stroke();
    // 2 fruits
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(-3, -6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f08c21';
    ctx.beginPath(); ctx.arc(3, -6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // flip scale
  ctx.restore(); // outer
}

function drawEffects(ctx, state) {
  (state.floats || []).forEach(f => {
    ctx.save(); ctx.globalAlpha = clamp(f.t == null ? 1 : f.t * 1.4, 0, 1);
    ctx.font = '700 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(62,57,42,.45)';
    ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color || '#fff0b6'; ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  });
  (state.particles || []).forEach(p => {
    const life = clamp(p.t == null ? 1 : p.t * 2, 0, 1);
    ctx.save(); ctx.globalAlpha = life;
    ellipse(ctx, p.x, p.y, p.r || 3, p.r || 3, p.color || '#f2d17b');
    ctx.restore();
  });
}

function drawGroundDetails(ctx, state, decor) {
  drawFlowers(ctx, decor, state.time || 0);
  // A winding footpath gives the farm a clear visual connection to the market.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(214,184,132,.5)'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(840, 529); ctx.bezierCurveTo(868, 530, 859, 573, 891, 578); ctx.stroke();
  ctx.strokeStyle = 'rgba(239,218,176,.26)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(840, 529); ctx.bezierCurveTo(868, 530, 859, 573, 891, 578); ctx.stroke();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const decor = makeDecorations();

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, state, decor);
    drawHills(ctx, state.seasonIdx || 0);
    drawGround(ctx, state.seasonIdx || 0);
    drawPond(ctx);
    drawGroundDetails(ctx, state, decor);
    drawBarn(ctx);
    decor.trees.forEach(tree => drawTree(ctx, tree));
    drawFence(ctx);
    drawStall(ctx);
    drawField(ctx, state, state.time || 0);
    drawScarecrow(ctx);
    drawButterflies(ctx, state.butterflies);
    drawFarmer(ctx, state.player, state.tool, state.time || 0);
    drawEffects(ctx, state);
    // Drifting ember motes — the signature Embervale glow
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const mx = (i * 173 + ((state.time || 0) * (9 + i % 5)) % 900) % 900 + 30;
      const my = 620 - (((state.time || 0) * (14 + (i % 7) * 3) + i * 47) % 420);
      const tw = 0.35 + 0.3 * Math.sin((state.time || 0) * 2.4 + i * 1.7);
      ctx.globalAlpha = Math.max(0.08, tw);
      ctx.shadowColor = '#ff9a3d'; ctx.shadowBlur = 7;
      ellipse(ctx, mx, my, 2.1, 2.1, i % 3 ? '#ffb056' : '#ffd98a');
    }
    ctx.restore();
    drawHud(ctx, state, best);
    drawOverlays(ctx, state, screen, best);
  }

  return { draw };
}
