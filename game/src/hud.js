import { CROPS, SEASONS } from './config.js';

const TITLE = 0;
const PLAY = 1;
const PAUSED = 2;
const OVER = 3;

const INK = '#263b31';
const MUTED = '#738174';
const PAPER = '#fff8e8';
const GOLD = '#efb84a';
const GREEN = '#4f7951';

function roundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function text(ctx, value, x, y, size = 14, color = INK, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
}

function card(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(35, 47, 35, 0.17)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundedRect(ctx, x, y, w, h, 15, PAPER, 'rgba(75, 87, 61, 0.15)');
  ctx.restore();
}

function drawCoin(ctx, x, y, radius = 10) {
  ctx.save();
  ctx.fillStyle = '#e9a936';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff0a7';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff0a7';
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.53, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '✦', x, y + 0.5, radius + 3, '#b87920', 800, 'center');
  ctx.restore();
}

function drawStar(ctx, x, y, radius, color = GOLD) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? radius * 0.44 : radius;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCropIcon(ctx, cropIndex, x, y, scale = 1, muted = false) {
  const crop = CROPS[cropIndex] || CROPS[0];
  const color = muted ? '#a9aa8c' : crop.hue;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#54804c';
  ctx.beginPath();
  ctx.ellipse(-5, -4, 6, 3.5, -0.55, 0, Math.PI * 2);
  ctx.ellipse(5, -6, 6, 3.5, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(91, 71, 40, 0.28)';
  ctx.lineWidth = 1.2;
  if (cropIndex === 0) {
    ctx.beginPath();
    ctx.ellipse(0, 3, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropIndex === 1) {
    ctx.beginPath();
    ctx.arc(0, 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7c75a';
    ctx.beginPath();
    ctx.arc(-2, 0, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropIndex === 2) {
    ctx.beginPath();
    ctx.ellipse(0, 2, 8, 6, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d9e3bc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, -3);
    ctx.lineTo(-3, 7);
    ctx.moveTo(2, -4);
    ctx.lineTo(2, 8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffd781';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 8);
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeed(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.55);
  ctx.fillStyle = '#b79151';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e4c987';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawToolGlyph(ctx, tool, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  if (tool === 'hoe') {
    ctx.beginPath();
    ctx.moveTo(-7, 8);
    ctx.lineTo(6, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -7);
    ctx.lineTo(11, -7);
    ctx.lineTo(7, -1);
    ctx.stroke();
  } else if (tool === 'seed') {
    drawSeed(ctx, -4, 2);
    drawSeed(ctx, 5, -4);
    ctx.beginPath();
    ctx.moveTo(-9, 8);
    ctx.quadraticCurveTo(0, 2, 9, 7);
    ctx.stroke();
  } else if (tool === 'water') {
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(-1, -5, -8, 1, -8, 5);
    ctx.arc(0, 5, 8, Math.PI, 0);
    ctx.bezierCurveTo(8, 1, 1, -5, 0, -10);
    ctx.fill();
    ctx.fillStyle = '#bfe6dc';
    ctx.beginPath();
    ctx.arc(0, 5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(-4, -6);
    ctx.lineTo(0, 1);
    ctx.lineTo(4, -7);
    ctx.lineTo(8, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTopHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(33, 54, 43, 0.96)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 62, 1280, 2);

  text(ctx, '✦', 29, 31, 25, '#f2bf57', 800, 'center');
  text(ctx, 'EMBERVALE', 48, 29, 20, '#fff4d7', 800);
  text(ctx, 'A YEAR OF EMBER CROPS', 49, 48, 8, '#b9c6a9', 700);

  const season = SEASONS[state.seasonIdx] || SEASONS[0];
  roundedRect(ctx, 258, 12, 158, 40, 12, '#3b5b46', 'rgba(255,255,255,0.13)');
  text(ctx, `Day ${state.day}  ·  ${season}`, 337, 32, 14, '#fff4d7', 750, 'center');

  const dayT = Math.max(0, Math.min(1, state.dayT || 0));
  const cx = 488;
  const cy = 34;
  ctx.strokeStyle = 'rgba(229, 229, 180, 0.55)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 17, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 17, Math.PI, Math.PI + Math.PI * dayT);
  ctx.stroke();
  const sunA = Math.PI + Math.PI * dayT;
  ctx.fillStyle = dayT > 0.72 ? '#e7d6a1' : '#ffd46a';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(sunA) * 17, cy + 4 + Math.sin(sunA) * 17, 5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'DAYLIGHT', 517, 25, 9.5, '#e6efc8', 800);
  const hour = Math.floor(dayT * 12) + 6;
  const displayHour = hour > 12 ? hour - 12 : hour;
  text(ctx, `${displayHour}:00 ${hour >= 12 ? 'PM' : 'AM'}`, 517, 42, 13, '#fff4d7', 750);

  drawCoin(ctx, 688, 31, 11);
  text(ctx, state.coins ?? 0, 707, 32, 16, '#fff4d7', 800);

  text(ctx, 'ENERGY', 794, 20, 9.5, '#e6efc8', 800);
  roundedRect(ctx, 794, 28, 122, 15, 7, '#1d3329', 'rgba(255,244,215,0.35)', 1);
  const energy = Math.max(0, Math.min(100, state.energy ?? 0));
  if (energy > 0) roundedRect(ctx, 796, 30, 118 * energy / 100, 11, 5, energy < 25 ? '#e07a52' : '#a5d68a');
  text(ctx, `${Math.round(energy)}%`, 923, 36, 11, '#fff4d7', 750);

  drawStar(ctx, 1001, 31, 12, '#f3c35d');
  text(ctx, state.stars ?? 0, 1021, 32, 16, '#fff4d7', 800);
  roundedRect(ctx, 1080, 15, 166, 34, 11, 'rgba(255,255,255,0.08)');
  text(ctx, 'YEAR 1  ·  FIELD NOTES', 1163, 32, 10, '#d6ddc4', 750, 'center');
  ctx.restore();
}

function drawSectionHeading(ctx, label, x, y, rightLabel = '') {
  text(ctx, label, x, y, 12, '#31483a', 800);
  if (rightLabel) text(ctx, rightLabel, x + 356, y, 9, MUTED, 700, 'right');
}

function drawInventory(ctx, state) {
  const x = 860, y = 78, w = 390, h = 237;
  card(ctx, x, y, w, h);
  drawSectionHeading(ctx, 'INVENTORY', x + 17, y + 20, 'SEEDS & HARVEST');
  ctx.fillStyle = 'rgba(68, 91, 67, 0.12)';
  ctx.fillRect(x + 15, y + 37, w - 30, 1);

  text(ctx, 'SEEDS', x + 20, y + 52, 9, MUTED, 800);
  text(ctx, 'HARVEST', x + 207, y + 52, 9, MUTED, 800);

  const seeds = state.seeds || [];
  const harvest = state.harvest || [];
  for (let i = 0; i < CROPS.length; i++) {
    const rowY = y + 76 + i * 31;
    drawSeed(ctx, x + 25, rowY);
    drawCropIcon(ctx, i, x + 45, rowY, 0.72);
    text(ctx, CROPS[i].name, x + 58, rowY, 10, INK, 700);
    roundedRect(ctx, x + 148, rowY - 10, 31, 20, 7, '#f0ead6');
    text(ctx, seeds[i] ?? 0, x + 163.5, rowY, 11, '#405840', 800, 'center');
    text(ctx, `¢${CROPS[i].seedCost}`, x + 182, rowY, 9, MUTED, 700, 'right');

    drawCropIcon(ctx, i, x + 215, rowY, 0.8);
    text(ctx, CROPS[i].name, x + 229, rowY, 10, INK, 700);
    roundedRect(ctx, x + 318, rowY - 10, 31, 20, 7, '#f0ead6');
    text(ctx, harvest[i] ?? 0, x + 333.5, rowY, 11, '#405840', 800, 'center');
    text(ctx, `¢${CROPS[i].sell}`, x + 369, rowY, 9, MUTED, 700, 'right');
  }

  const sellY = y + 207;
  roundedRect(ctx, x + 16, sellY, 358, 22, 8, '#e8f0dc', 'rgba(67, 103, 66, 0.12)');
  text(ctx, 'E', x + 28, sellY + 11, 9, '#fff', 800, 'center');
  roundedRect(ctx, x + 21, sellY + 4, 14, 14, 4, '#668753');
  text(ctx, 'SELL ALL HARVEST', x + 47, sellY + 11, 9, '#496547', 800);
  text(ctx, 'Turn your haul into coins', x + 365, sellY + 11, 9, MUTED, 600, 'right');
}

function drawOrder(ctx, state) {
  const x = 860, y = 326, w = 390, h = 145;
  card(ctx, x, y, w, h);
  drawSectionHeading(ctx, 'MARKET ORDER', x + 17, y + 20, 'TODAY’S REQUEST');
  const order = state.order || {};
  const cropIndex = Math.max(0, Math.min(CROPS.length - 1, order.crop ?? 0));
  const crop = CROPS[cropIndex];
  const qty = Math.max(1, order.qty || 1);
  const have = Math.max(0, Math.min(qty, order.have ?? (state.harvest?.[cropIndex] || 0)));
  drawCropIcon(ctx, cropIndex, x + 31, y + 61, 1.3);
  text(ctx, crop.name, x + 52, y + 59, 15, INK, 800);
  text(ctx, `${have} / ${qty} crates`, x + 52, y + 79, 10, MUTED, 700);

  roundedRect(ctx, x + 20, y + 96, 235, 12, 6, '#e6e6d3');
  if (have > 0) roundedRect(ctx, x + 22, y + 98, 231 * have / qty, 8, 4, '#80a968');
  roundedRect(ctx, x + 270, y + 49, 101, 62, 12, '#f5edcf', 'rgba(186, 145, 53, 0.2)');
  drawCoin(ctx, x + 290, y + 69, 8);
  text(ctx, `¢${order.reward ?? qty * crop.sell * 2}`, x + 307, y + 69, 15, '#755622', 800);
  text(ctx, 'REWARD', x + 320, y + 94, 9, '#9a8050', 800, 'center');

  if (order.done) {
    text(ctx, 'ORDER COMPLETE  ✦', x + 195, y + 127, 9, '#4d8050', 800, 'center');
  } else {
    text(ctx, 'Fill the crate, then sell your harvest', x + 195, y + 128, 9, MUTED, 600, 'center');
  }
}

function drawSeason(ctx, state) {
  const x = 860, y = 482, w = 390, h = 132;
  card(ctx, x, y, w, h);
  const season = SEASONS[state.seasonIdx] || SEASONS[0];
  drawSectionHeading(ctx, 'SEASON', x + 17, y + 20, 'THE YEAR IN EMBERS');
  text(ctx, season, x + 20, y + 49, 17, INK, 800);
  text(ctx, `Day ${state.day} of 16`, x + 20, y + 70, 10, MUTED, 700);
  const current = Math.max(0, Math.min(15, (state.day || 1) - 1));
  for (let i = 0; i < 16; i++) {
    const px = x + 20 + i * 21.8;
    const activeSeason = Math.floor(i / 4) === (state.seasonIdx || 0);
    ctx.beginPath();
    ctx.arc(px + 5, y + 99, i === current ? 6.5 : 5, 0, Math.PI * 2);
    ctx.fillStyle = i < current ? '#74965b' : i === current ? '#f0ba4b' : '#e2e2d1';
    ctx.fill();
    if (i === current) {
      ctx.strokeStyle = '#fff3cc';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (activeSeason && i !== current) {
      ctx.strokeStyle = 'rgba(84, 118, 75, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  const labels = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
  for (let i = 0; i < labels.length; i++) {
    text(ctx, labels[i], x + 64 + i * 82, y + 119, 8, i === (state.seasonIdx || 0) ? '#526f49' : '#9a9d87', 800, 'center');
  }
}

function drawToolbar(ctx, state) {
  const x = 70, y = 638, w = 760, h = 72;
  ctx.save();
  ctx.shadowColor = 'rgba(31, 44, 33, 0.2)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  roundedRect(ctx, x, y, w, h, 16, 'rgba(255, 248, 232, 0.97)', 'rgba(73, 88, 62, 0.2)');
  ctx.restore();

  const tools = [
    { id: 'hoe', label: 'Hoe', hint: '1', desc: 'Till soil' },
    { id: 'seed', label: 'Plant seeds', hint: '2 · Q', desc: '' },
    { id: 'water', label: 'Water', hint: '3', desc: 'Moisten crops' },
    { id: 'hand', label: 'Harvest', hint: '4', desc: 'Gather ripe crops' }
  ];
  const selected = state.tool || 'hoe';
  const buttonW = 180;
  for (let i = 0; i < tools.length; i++) {
    const bx = x + 9 + i * 187;
    const active = tools[i].id === selected;
    if (active) {
      roundedRect(ctx, bx, y + 8, buttonW, 56, 12, '#e5efd9', '#82a36e', 1.5);
      roundedRect(ctx, bx + 8, y + 13, 4, 45, 2, '#719458');
    } else {
      roundedRect(ctx, bx, y + 8, buttonW, 56, 12, 'rgba(245, 242, 224, 0.72)', 'rgba(82, 92, 69, 0.08)');
    }
    const glyphColor = active ? '#4d7248' : '#73806b';
    drawToolGlyph(ctx, tools[i].id, bx + 29, y + 35, glyphColor);
    text(ctx, tools[i].label, bx + 52, y + 25, 12, active ? '#35513a' : INK, 800);
    if (tools[i].id === 'seed') {
      const crop = CROPS[state.seedIdx || 0] || CROPS[0];
      drawCropIcon(ctx, state.seedIdx || 0, bx + 58, y + 47, 0.62);
      text(ctx, crop.name, bx + 70, y + 47, 9, '#6b7d61', 700);
    } else {
      text(ctx, tools[i].desc, bx + 52, y + 47, 9, '#7c8678', 600);
    }
    roundedRect(ctx, bx + 151, y + 13, 20, 17, 6, active ? '#73945d' : '#e4e5d6');
    text(ctx, tools[i].hint, bx + 161, y + 21.5, 8, active ? '#fff9e8' : '#687461', 800, 'center');
  }
}

function drawBanner(ctx, banner) {
  if (!banner || !banner.text || banner.t <= 0) return;
  const alpha = Math.min(1, banner.t > 0.35 ? 1 : banner.t / 0.35);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(42, 47, 31, 0.2)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundedRect(ctx, 416, 78, 448, 58, 16, '#fff5d8', '#e2c879', 1);
  ctx.shadowColor = 'transparent';
  text(ctx, banner.text, 640, 99, 15, '#4d653f', 800, 'center');
  if (banner.sub) text(ctx, banner.sub, 640, 120, 10, '#8a7951', 650, 'center');
  ctx.restore();
}

export function drawHud(ctx, state, best) {
  ctx.save();
  drawTopHud(ctx, state);
  drawInventory(ctx, state);
  drawOrder(ctx, state);
  drawSeason(ctx, state);
  drawToolbar(ctx, state);

  if (state.msg) {
    roundedRect(ctx, 70, 608, 760, 23, 8, 'rgba(37, 59, 44, 0.84)');
    text(ctx, state.msg, 450, 619.5, 10, '#fff4d7', 700, 'center');
  } else {
    text(ctx, 'WASD / arrows move   ·   Click a plot to work   ·   E sell   ·   P pause', 450, 622, 9, '#f8f1dc', 700, 'center');
  }
  drawBanner(ctx, state.banner);
  ctx.restore();
}

function overlayPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(11, 25, 18, 0.32)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  roundedRect(ctx, x, y, w, h, 24, '#fff8e8', 'rgba(255,255,255,0.58)', 1);
  ctx.restore();
}

function drawLogo(ctx, x, y, size, color = '#fff0ca') {
  text(ctx, '✦', x - size * 2.35, y, size * 1.15, '#f4be55', 800, 'center');
  text(ctx, 'EMBERVALE', x, y, size, color, 900, 'center');
  text(ctx, '✦', x + size * 2.35, y, size * 1.15, '#f4be55', 800, 'center');
}

function drawTitle(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(17, 34, 26, 0.40)';
  ctx.fillRect(0, 0, 1280, 720);

  drawLogo(ctx, 640, 152, 52);
  text(ctx, 'a year of ember crops', 640, 198, 18, '#f4e8c9', 650, 'center');
  roundedRect(ctx, 548, 222, 184, 27, 13, 'rgba(235, 192, 98, 0.2)', 'rgba(255, 238, 184, 0.34)');
  text(ctx, 'A COZY FARMING ADVENTURE', 640, 235.5, 9, '#f8d888', 800, 'center');

  overlayPanel(ctx, 86, 196, 386, 306);
  text(ctx, 'A little patch of earth.', 279, 230, 14, '#455944', 700, 'center');
  text(ctx, 'A whole year to make it bloom.', 279, 250, 14, '#455944', 700, 'center');

  const controls = [
    ['MOVE', 'WASD  /  Arrow keys'],
    ['TOOLS', '1–4  ·  Q cycles seeds'],
    ['WORK', 'Click a plot to till, plant, water or harvest'],
    ['SELL', 'E  ·  Sell your gathered harvest']
  ];
  for (let i = 0; i < controls.length; i++) {
    const yy = 288 + i * 36;
    roundedRect(ctx, 110, yy - 11, 67, 21, 7, '#e8efdc');
    text(ctx, controls[i][0], 143.5, yy, 8, '#587450', 800, 'center');
    text(ctx, controls[i][1], 190, yy, 10.5, '#4f5d4b', 650);
  }
  roundedRect(ctx, 110, 440, 338, 30, 10, '#55784d');
  text(ctx, 'PRESS ENTER OR CLICK TO START', 279, 455, 11, '#fff6dd', 800, 'center');

  text(ctx, 'Tend your crops, fulfill market orders,', 279, 528, 11, '#f4e8c9', 650, 'center');
  text(ctx, 'and follow the seasons.', 279, 546, 11, '#f4e8c9', 650, 'center');
  text(ctx, 'A fresh year is waiting.', 279, 568, 10, 'rgba(255,244,216,0.76)', 600, 'center');
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 34, 27, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  overlayPanel(ctx, 430, 245, 420, 222);
  drawStar(ctx, 640, 292, 17, '#eab54f');
  text(ctx, 'PAUSED', 640, 333, 31, '#344b39', 900, 'center');
  text(ctx, 'The fields can wait a moment.', 640, 369, 13, '#71806e', 600, 'center');
  roundedRect(ctx, 499, 405, 282, 35, 11, '#577b4f');
  text(ctx, 'PRESS P OR ENTER TO RETURN', 640, 422.5, 10, '#fff5df', 800, 'center');
  ctx.restore();
}

function gradeFor(score) {
  if (score >= 1000) return 'S';
  if (score >= 650) return 'A';
  if (score >= 350) return 'B';
  return 'C';
}

function drawOver(ctx, state, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 34, 27, 0.44)';
  ctx.fillRect(0, 0, 1280, 720);

  overlayPanel(ctx, 86, 116, 388, 492);
  roundedRect(ctx, 187, 140, 186, 28, 13, '#e9efdc');
  text(ctx, 'YEAR 1 COMPLETE', 280, 154, 9, '#627953', 800, 'center');
  text(ctx, 'A year well grown', 280, 204, 27, '#344b39', 900, 'center');
  text(ctx, 'Your fields have carried you', 280, 228, 11, '#788272', 600, 'center');
  text(ctx, 'through every season.', 280, 244, 11, '#788272', 600, 'center');

  const score = Number(state.score || 0);
  const grade = gradeFor(score);
  ctx.save();
  ctx.shadowColor = 'rgba(71, 83, 45, 0.13)';
  ctx.shadowBlur = 10;
  roundedRect(ctx, 110, 258, 340, 86, 17, '#f4edcf', '#e7d69e');
  ctx.restore();
  text(ctx, 'FINAL FARM SCORE', 280, 278, 9, '#8c7950', 800, 'center');
  text(ctx, score.toLocaleString(), 280, 312, 38, '#4d693f', 900, 'center');
  roundedRect(ctx, 392, 272, 42, 42, 14, '#e4b650');
  text(ctx, grade, 413, 293, 22, '#fff7df', 900, 'center');

  const rows = [
    ['Coins earned', `¢${state.coins ?? 0}`, 'coin'],
    ['Stars collected', `${state.stars ?? 0}`, 'star'],
    ['Market orders filled', `${state.ordersDone ?? 0}`, 'best'],
    ['Prime harvests', `${state.primeHarvests ?? 0}`, 'star'],
    ['Best farm score', `${Math.max(Number(best) || 0, score).toLocaleString()}`, 'best']
  ];
  for (let i = 0; i < rows.length; i++) {
    const yy = 378 + i * 33;
    if (i > 0) {
      ctx.strokeStyle = 'rgba(80, 93, 67, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(116, yy - 16);
      ctx.lineTo(444, yy - 16);
      ctx.stroke();
    }
    if (rows[i][2] === 'coin') drawCoin(ctx, 133, yy, 8);
    else if (rows[i][2] === 'star') drawStar(ctx, 133, yy, 10, '#eab54f');
    else text(ctx, '✦', 133, yy, 17, '#769066', 800, 'center');
    text(ctx, rows[i][0], 154, yy, 12, '#687565', 650);
    text(ctx, rows[i][1], 444, yy, 13, '#3d553d', 800, 'right');
  }

  roundedRect(ctx, 110, 532, 340, 43, 12, '#55784d');
  text(ctx, 'PRESS ENTER OR CLICK TO GROW ANOTHER YEAR', 280, 553.5, 9.5, '#fff6df', 800, 'center');
  text(ctx, 'Thank you for making Embervale bloom.', 280, 591, 10, '#8a8972', 600, 'center');
  ctx.restore();
}

export function drawOverlays(ctx, state, screen, best) {
  if (screen === TITLE) drawTitle(ctx);
  else if (screen === PAUSED) drawPaused(ctx);
  else if (screen === OVER || state.over) drawOver(ctx, state, best);
}
