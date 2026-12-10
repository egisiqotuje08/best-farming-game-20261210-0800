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
    if (p.crop >= 0 && p.crop != null) drawCrop(ctx, x + TW / 2, y + TH / 2 + 8, p.crop, p.growth || 0, p, time, i);
  }
}

function drawLeaf(ctx, x, y, rx, ry, rot, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  line(ctx, -rx * .55, 0, rx * .65, 0, 'rgba(233,239,176,.45)', 1);
  ctx.restore();
}

function drawCrop(ctx, x, y, id, growth, plot, time, index) {
  const stage = growth >= 1.05 ? 5 : growth >= .72 ? 4 : growth >= .50 ? 3 : growth >= .29 ? 2 : growth >= .11 ? 1 : 0;
  const c = CROP_COLORS[id] || CROP_COLORS[0];
  const sway = Math.sin((time || 0) * 2 + index * .73) * 1.6;
  const prime = stage === 5;
  if (prime) {
    const glow = ctx.createRadialGradient(x, y - 15, 2, x, y - 15, 36);
    glow.addColorStop(0, 'rgba(255,220,104,.34)'); glow.addColorStop(1, 'rgba(255,211,93,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 15, 36, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 0) {
    for (let n = 0; n < 3; n++) {
      ellipse(ctx, x - 8 + n * 8, y + 1 + (n % 2) * 4, 2.2, 1.8, '#e4c387');
      if (plot.moist > .5) ellipse(ctx, x - 8 + n * 8, y - 1 + (n % 2) * 4, 1, 1, '#b9ddd0');
    }
    return;
  }
  const height = [0, 11, 20, 28, 34, 37][stage];
  ellipse(ctx, x, y + 4, 17 + stage * 2, 5, 'rgba(52,54,35,.22)');
  if (id === 0) {
    line(ctx, x, y + 2, x + sway * .25, y - height, '#6c8a46', 3);
    if (stage === 1) {
      drawLeaf(ctx, x - 5, y - 5, 7, 3, -.45, '#72a552'); drawLeaf(ctx, x + 5, y - 7, 7, 3, .48, '#86b45b');
    } else {
      for (let n = 0; n < (stage > 2 ? 4 : 3); n++) {
        const yy = y - 7 - n * 6;
        drawLeaf(ctx, x - 5, yy, 7, 2.7, -.45, n % 2 ? '#82a74a' : '#759b42');
        drawLeaf(ctx, x + 5, yy - 2, 7, 2.7, .48, '#89ad50');
      }
      if (stage >= 3) {
        for (let n = 0; n < (stage >= 4 ? 4 : 2); n++) {
          const fx = x + (n - 1.5) * 5;
          line(ctx, fx, y - 18 - n % 2 * 5, fx + sway * .2, y - 30, '#b89a45', 2);
          ellipse(ctx, fx + sway * .2, y - 31, 3.1, 7, c);
          if (stage === 5) ellipse(ctx, fx, y - 31, 1.2, 4, '#ffe797');
        }
      }
    }
  } else {
    const bush = stage >= 2;
    const leafCount = id === 2 ? 6 : 8;
    if (bush) {
      for (let n = 0; n < leafCount; n++) {
        const a = n * Math.PI * 2 / leafCount;
        const lx = x + Math.cos(a) * (id === 2 ? 15 : 13);
        const ly = y - 7 + Math.sin(a) * 10;
        drawLeaf(ctx, lx, ly, id === 2 ? 10 : 9, 5, a, n % 2 ? '#6e9851' : '#84aa5b');
      }
    } else {
      line(ctx, x, y + 3, x + sway * .3, y - height, '#65864c', 3);
      drawLeaf(ctx, x - 5, y - 7, 8, 3, -.5, '#78a553');
      drawLeaf(ctx, x + 5, y - 10, 8, 3, .5, '#8ab260');
    }
    if (stage >= 3) {
      if (id === 1) {
        const count = stage >= 4 ? 4 : 2;
        for (let n = 0; n < count; n++) {
          const fx = x + (n % 2 ? 10 : -9), fy = y - 11 - Math.floor(n / 2) * 9;
          ellipse(ctx, fx, fy, stage >= 4 ? 6 : 3.5, stage >= 4 ? 7 : 4, stage >= 4 ? c : '#efb44f');
          ellipse(ctx, fx - 2, fy - 2, 1.8, 1.4, 'rgba(255,226,159,.72)');
        }
      } else if (id === 2) {
        for (let n = 0; n < (stage >= 4 ? 3 : 2); n++) {
          const mx = x + (n - 1) * 11, my = y - 10 - (n % 2) * 8;
          ellipse(ctx, mx, my, 7, 5, stage >= 4 ? '#d8e5a1' : '#e6dba0');
          line(ctx, mx, my - 4, mx + 3, my - 7, '#71874d', 2);
          line(ctx, mx, my, mx + 3, my - 2, 'rgba(255,255,232,.7)', 1);
        }
      } else {
        const count = stage >= 4 ? 3 : 2;
        for (let n = 0; n < count; n++) {
          const px = x + (n - 1) * 12, py = y - 10 - (n % 2) * 8;
          ellipse(ctx, px, py, stage >= 4 ? 8 : 4, stage >= 4 ? 7 : 4, stage >= 4 ? c : '#f0b54e');
          line(ctx, px, py - 6, px + 2, py - 10, '#69834b', 2);
          if (stage >= 4) {
            line(ctx, px - 2, py, px + 2, py, 'rgba(255,232,162,.8)', 1);
            line(ctx, px, py - 2, px, py + 2, 'rgba(255,232,162,.8)', 1);
          }
        }
      }
    } else if (stage === 2) {
      drawLeaf(ctx, x, y - 18, 7, 4, -.5, '#88ae61');
      if (id === 1) ellipse(ctx, x + 3, y - 20, 2, 2, '#edbc5b');
    }
  }
  if (prime) {
    const phase = (time || 0) * 2 + index;
    for (let n = 0; n < 3; n++) {
      const a = phase + n * 2.1, sx = x + Math.cos(a) * (18 + n * 2), sy = y - 17 + Math.sin(a) * 17;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(255,242,174,.9)'; ctx.fillRect(-1, -3.5, 2, 7); ctx.fillRect(-3.5, -1, 7, 2); ctx.restore();
    }
  }
}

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

function drawFarmer(ctx, player, tool, time) {
  if (!player) return;
  const moving = Math.hypot((player.tx || player.x) - player.x, (player.ty || player.y) - player.y) > 4;
  const bob = moving ? Math.sin((player.walk || 0) * 12) * 2.2 : Math.sin((time || 0) * 2) * .7;
  const x = player.x, y = player.y + bob;
  const action = (player.actionT || 0) > 0;
  const swing = action ? Math.sin((player.actionT || 0) * 12) * .55 : 0;
  ctx.save();
  ellipse(ctx, x, y + 17, 18, 6, 'rgba(50,54,38,.25)');
  const dir = player.dir || 1;
  if (moving && Math.sin((player.walk || 0) * 12) > 0) {
    line(ctx, x - 5, y + 8, x - 8, y + 16, '#694c3a', 4);
    line(ctx, x + 5, y + 8, x + 7, y + 16, '#694c3a', 4);
  } else {
    rr(ctx, x - 10, y + 7, 8, 10, 3, '#694c3a');
    rr(ctx, x + 2, y + 7, 8, 10, 3, '#694c3a');
  }
  rr(ctx, x - 11, y - 10, 22, 22, 7, '#547b72');
  rr(ctx, x - 8, y - 4, 16, 12, 4, '#6c9b8b');
  line(ctx, x - 7, y - 7, x - 3, y + 1, '#d8c47f', 2);
  line(ctx, x + 7, y - 7, x + 3, y + 1, '#d8c47f', 2);
  ellipse(ctx, x, y - 16, 11, 12, '#e9b987');
  ellipse(ctx, x + dir * 4, y - 16, 1.5, 2, '#533f32');
  line(ctx, x + dir * 2, y - 10, x + dir * 6, y - 10, '#a66d55', 1);
  ellipse(ctx, x, y - 25, 17, 5, '#bd8c43');
  ctx.beginPath(); ctx.moveTo(x - 12, y - 27); ctx.quadraticCurveTo(x, y - 42, x + 13, y - 27);
  ctx.closePath(); ctx.fillStyle = '#d6aa59'; ctx.fill();
  line(ctx, x - 8, y - 30, x + 8, y - 30, 'rgba(255,238,181,.6)', 2);

  const handX = x + dir * 12, handY = y - 1;
  ellipse(ctx, handX, handY, 4, 4, '#e9b987');
  ctx.save(); ctx.translate(handX, handY); ctx.rotate(swing + (dir < 0 ? Math.PI : 0));
  if (tool === 'hoe') {
    line(ctx, 0, 0, 8, -24, '#76553c', 3);
    line(ctx, 1, -21, 15, -24, '#9aa49a', 4);
  } else if (tool === 'water') {
    rr(ctx, 1, -18, 14, 13, 3, '#6eabb0');
    line(ctx, 2, -18, 15, -18, '#d5e8d4', 2);
    line(ctx, 4, -5, 4, 0, '#6eabb0', 3);
    line(ctx, 13, -18, 17, -22, '#6eabb0', 2);
  } else if (tool === 'seed') {
    rr(ctx, 2, -16, 12, 12, 3, '#b88451');
    ellipse(ctx, 8, -10, 2, 2, '#efcf73');
  } else {
    line(ctx, 2, -4, 12, -18, '#8c6847', 2);
    ellipse(ctx, 13, -19, 5, 3, '#f1d68d');
  }
  ctx.restore(); ctx.restore();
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
    drawHud(ctx, state, best);
    drawOverlays(ctx, state, screen, best);
  }

  return { draw };
}
