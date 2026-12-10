const W = 1280;
const H = 720;
const COLS = 9;
const ROWS = 5;
const PLOT_X = 70;
const PLOT_Y = 210;
const PLOT_W = 760;
const PLOT_H = 380;
const TILE_W = PLOT_W / COLS;
const TILE_H = PLOT_H / ROWS;

const CROPS = [
  { id: 'sunwheat', name: 'Sunwheat', grow: 26, seedCost: 3, sell: 9, hue: '#f2c14e' },
  { id: 'embertomato', name: 'Ember Tomato', grow: 40, seedCost: 5, sell: 16, hue: '#e4572e' },
  { id: 'moonmelon', name: 'Moon Melon', grow: 58, seedCost: 8, sell: 27, hue: '#7fb069' },
  { id: 'starpumpkin', name: 'Star Pumpkin', grow: 80, seedCost: 12, sell: 44, hue: '#f08c21' }
];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const DAYS_PER_SEASON = 4;
const DAY_LEN = 110;
const TOOLS = ['hoe', 'seed', 'water', 'hand'];
const EVENT_DAY = 1;
const EVENT_HARVEST = 2;
const EVENT_COIN = 4;
const EVENT_OVER = 8;
const EVENT_PLANT = 16;
const EVENT_WATER = 32;
const EVENT_TILL = 64;

function plotAt(x, y) {
  if (x < PLOT_X || y < PLOT_Y || x >= PLOT_X + PLOT_W || y >= PLOT_Y + PLOT_H) {
    return -1;
  }
  const col = Math.floor((x - PLOT_X) / TILE_W);
  const row = Math.floor((y - PLOT_Y) / TILE_H);
  return row * COLS + col;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function makePlot() {
  return { tilled: false, crop: -1, growth: 0, moist: 0, prime: false };
}

function createWorld(random = Math.random) {
  const rand = () => {
    const value = Number(random());
    return Number.isFinite(value) ? clamp(value, 0, 0.999999999) : 0;
  };

  const state = {
    day: 1,
    seasonIdx: 0,
    dayT: 0.12,
    coins: 40,
    energy: 100,
    score: 0,
    stars: 0,
    over: false,
    plots: Array.from({ length: COLS * ROWS }, makePlot),
    seeds: [8, 4, 2, 1],
    harvest: [0, 0, 0, 0],
    tool: 'hoe',
    seedIdx: 0,
    player: { x: 448, y: 536, tx: 448, ty: 536, dir: 1, walk: 0, actionT: 0, action: '' },
    order: { crop: 0, qty: 5, have: 0, reward: 90, done: false },
    floats: [],
    particles: [],
    butterflies: [],
    clouds: [],
    banner: null,
    msg: '',
    time: 0
  };

  let pendingPlot = -1;

  function makeOrder() {
    const crop = Math.floor(rand() * CROPS.length);
    const qty = 3 + Math.floor(rand() * 5);
    return { crop, qty, have: 0, reward: qty * CROPS[crop].sell * 2, done: false };
  }

  function addFloat(x, y, text, color = '#fff4cc') {
    state.floats.push({ x, y, text, color, t: 1.25 });
  }

  function burst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const speed = 22 + rand() * 74;
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        t: 0.5 + rand() * 0.65,
        color,
        r: 2 + rand() * 3
      });
    }
  }

  function resetPlots() {
    state.plots = Array.from({ length: COLS * ROWS }, makePlot);
  }

  function reset() {
    state.day = 1;
    state.seasonIdx = 0;
    state.dayT = 0.12;
    state.coins = 40;
    state.energy = 100;
    state.score = 0;
    state.stars = 0;
    state.over = false;
    resetPlots();
    state.seeds = [8, 4, 2, 1];
    state.harvest = [0, 0, 0, 0];
    state.tool = 'hoe';
    state.seedIdx = 0;
    state.player = { x: 448, y: 536, tx: 448, ty: 536, dir: 1, walk: 0, actionT: 0, action: '' };
    state.order = makeOrder();
    state.floats = [];
    state.particles = [];
    state.butterflies = [];
    state.clouds = [];
    state.banner = null;
    state.msg = '';
    state.time = 0;
    pendingPlot = -1;

    for (let i = 0; i < 5; i++) {
      state.clouds.push({
        x: rand() * W,
        y: 78 + rand() * 82,
        s: 0.65 + rand() * 1.1,
        v: 4 + rand() * 9
      });
    }
    for (let i = 0; i < 7; i++) {
      state.butterflies.push({
        x: 42 + rand() * 790,
        y: 245 + rand() * 330,
        ph: rand() * Math.PI * 2,
        color: ['#f6b85c', '#f08a83', '#c2a2e8', '#f5e9a6'][Math.floor(rand() * 4)]
      });
    }

    stage('start');
  }

  function showBanner(text, sub = '', duration = 2.8) {
    state.banner = { text, sub, t: duration };
  }

  function trySpend(amount) {
    if (state.energy < amount) {
      state.msg = 'Tired — sleep comes at day end';
      return false;
    }
    state.energy = Math.max(0, state.energy - amount);
    return true;
  }

  function completeOrderIfReady() {
    const order = state.order;
    if (!order || order.done || state.harvest[order.crop] < order.qty) return 0;

    state.harvest[order.crop] -= order.qty;
    order.have = order.qty;
    order.done = true;
    state.coins += order.reward;
    state.stars += 1;
    state.ordersDone = (state.ordersDone || 0) + 1;
    showBanner('Order delivered!', `+${order.reward} coins  •  A star for your good work`);
    addFloat(1050, 356, `+${order.reward} ✦`, '#ffe18a');
    burst(1050, 355, '#ffd66b', 18);
    return EVENT_COIN;
  }

  function applyTool(index) {
    const plot = state.plots[index];
    if (!plot) return 0;

    const col = index % COLS;
    const row = Math.floor(index / COLS);
    const x = PLOT_X + col * TILE_W + TILE_W * 0.5;
    const y = PLOT_Y + row * TILE_H + TILE_H * 0.62;
    let events = 0;

    state.player.actionT = 0.36;
    state.player.action = state.tool;
    state.msg = '';

    if (state.tool === 'hoe') {
      if (!plot.tilled && trySpend(2)) {
        plot.tilled = true;
        plot.moist = Math.max(plot.moist, 0.08);
        events |= EVENT_TILL;
        burst(x, y, '#9a6740', 7);
        addFloat(x, y - 8, 'Tilled', '#e8c99b');
      } else if (plot.tilled) {
        state.msg = 'This soil is ready for a seed';
      }
    } else if (state.tool === 'seed') {
      if (!plot.tilled) {
        state.msg = 'Till the soil first';
      } else if (plot.crop !== -1) {
        state.msg = 'A crop is already growing here';
      } else {
        const cropIndex = state.seedIdx;
        const crop = CROPS[cropIndex];
        if (state.seeds[cropIndex] <= 0) {
          if (state.coins >= crop.seedCost) {
            state.coins -= crop.seedCost;
            state.seeds[cropIndex] += 1;
            events |= EVENT_COIN;
            addFloat(x, y - 12, `-${crop.seedCost} coins`, '#ffe3a6');
          } else {
            state.msg = `Need ${crop.seedCost} coins for a ${crop.name} seed`;
          }
        }
        if (state.seeds[cropIndex] > 0 && trySpend(1)) {
          state.seeds[cropIndex] -= 1;
          plot.crop = cropIndex;
          plot.growth = 0;
          plot.moist = Math.max(plot.moist, 0.12);
          plot.prime = false;
          events |= EVENT_PLANT;
          burst(x, y, '#d8bd83', 5);
          addFloat(x, y - 8, `${crop.name} planted`, '#fff0bf');
        } else if (state.seeds[cropIndex] <= 0 && !state.msg) {
          state.msg = 'No seeds to plant';
        }
      }
    } else if (state.tool === 'water') {
      if (!plot.tilled) {
        state.msg = 'Till the soil before watering';
      } else if (!trySpend(1)) {
        // The tired message is set by trySpend.
      } else {
        plot.moist = 1;
        events |= EVENT_WATER;
        burst(x, y, '#8dd7e8', 9);
        addFloat(x, y - 8, 'Watered', '#c7f2ff');
      }
    } else if (state.tool === 'hand') {
      if (plot.crop === -1 || plot.growth < 0.92) {
        state.msg = 'This crop is not ripe yet';
      } else if (trySpend(1)) {
        const cropIndex = plot.crop;
        const crop = CROPS[cropIndex];
        const prime = plot.growth >= 1.05 && plot.moist > 0.5;
        const amount = prime ? 2 : 1;
        state.harvest[cropIndex] += amount;
        state.stars += prime ? 1 : 0;
        plot.crop = -1;
        plot.growth = 0;
        plot.prime = false;
        events |= EVENT_HARVEST;
        burst(x, y, prime ? '#ffe37a' : crop.hue, prime ? 18 : 11);
        if (prime) state.primeHarvests = (state.primeHarvests || 0) + 1;
        addFloat(x, y - 15, prime ? `Prime! +${amount}` : `+${amount} ${crop.name}`, prime ? '#ffe88a' : '#fff0bf');
        events |= completeOrderIfReady();
      }
    }

    return events;
  }

  function stage(name) {
    pendingPlot = -1;
    state.banner = null;
    state.msg = '';
    state.floats = [];
    state.particles = [];
    state.plots = Array.from({ length: COLS * ROWS }, makePlot);

    if (name === 'start') {
      state.day = 1;
      state.seasonIdx = 0;
      state.dayT = 0.12;
      state.coins = 40;
      state.energy = 100;
      state.score = 0;
      state.stars = 0;
      state.over = false;
      state.seeds = [8, 4, 2, 1];
      state.harvest = [0, 0, 0, 0];
      state.tool = 'hoe';
      state.seedIdx = 0;
      state.order = { crop: 0, qty: 5, have: 0, reward: 90, done: false };
      state.player = { x: 648, y: 500, tx: 648, ty: 500, dir: -1, walk: 0.3, actionT: 0.3, action: 'hoe' };

      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const index = row * COLS + col;
          const plot = state.plots[index];
          const stageIndex = (col + row * 2) % 6;
          plot.tilled = !(row === 0 && col === 8) && !(row === 4 && col === 0);
          if (!plot.tilled) continue;
          plot.moist = stageIndex >= 3 ? 0.57 : 0.32;
          if ((row === 0 && col === 0) || (row === 4 && col === 8)) continue;
          plot.crop = (col + row) % CROPS.length;
          plot.growth = [0.035, 0.18, 0.39, 0.63, 0.91, 1.08][stageIndex];
          plot.prime = plot.growth >= 1.05 && plot.moist > 0.5;
        }
      }
    } else if (name === 'play') {
      state.day = 6;
      state.seasonIdx = 1;
      state.dayT = 0.52;
      state.coins = 128;
      state.energy = 68;
      state.score = 0;
      state.stars = 2;
      state.over = false;
      state.seeds = [3, 2, 1, 1];
      state.harvest = [6, 3, 1, 0];
      state.tool = 'water';
      state.seedIdx = 1;
      state.order = { crop: 0, qty: 6, have: 5, reward: 108, done: false };
      state.player = { x: 522, y: 522, tx: 522, ty: 522, dir: -1, walk: 0.4, actionT: 0.3, action: 'water' };

      for (let i = 0; i < state.plots.length; i++) {
        const row = Math.floor(i / COLS);
        const col = i % COLS;
        const plot = state.plots[i];
        plot.tilled = true;
        plot.moist = (col + row) % 3 === 0 ? 0.83 : 0.38;
        if ((row === 0 && col === 0) || (row === 4 && col === 8) || (row === 2 && col === 4)) continue;
        plot.crop = (col + row * 2) % CROPS.length;
        plot.growth = [0.45, 0.73, 0.94, 1.075, 0.58][(col + row) % 5];
        if (plot.growth >= 1.05) plot.moist = 0.82;
        plot.prime = plot.growth >= 1.05 && plot.moist > 0.5;
      }
      state.butterflies = [
        { x: 156, y: 323, ph: 1.2, color: '#f6b85c' },
        { x: 744, y: 452, ph: 3.1, color: '#f08a83' },
        { x: 389, y: 282, ph: 4.4, color: '#c2a2e8' }
      ];
      burst(520, 490, '#8dd7e8', 12);
      burst(318, 300, '#ffd75e', 16);
      addFloat(424, 452, 'Watering…', '#bfe9f2');
      addFloat(322, 272, '★ Prime!', '#ffe88a');
      addFloat(642, 352, '+2 Sunwheat', '#fff0bf');
    } else if (name === 'harvest') {
      state.day = 10;
      state.seasonIdx = 2;
      state.dayT = 0.78;
      state.coins = 264;
      state.energy = 42;
      state.score = 0;
      state.stars = 3;
      state.over = false;
      state.seeds = [1, 1, 0, 0];
      state.harvest = [2, 4, 1, 3];
      state.tool = 'hand';
      state.seedIdx = 3;
      state.order = { crop: 3, qty: 6, have: 3, reward: 528, done: false };
      state.player = { x: 656, y: 538, tx: 656, ty: 538, dir: 1, walk: 0.8, actionT: 0.34, action: 'hand' };

      for (let i = 0; i < state.plots.length; i++) {
        const row = Math.floor(i / COLS);
        const col = i % COLS;
        const plot = state.plots[i];
        plot.tilled = true;
        plot.moist = 0.72;
        if ((row === 0 && col === 1) || (row === 3 && col === 0) || (row === 4 && col === 7)) continue;
        plot.crop = (col + row * 2 + 1) % CROPS.length;
        plot.growth = [0.55, 0.78, 0.94, 1.08, 1.12][(col + row) % 5];
        plot.prime = plot.growth >= 1.05;
        if (plot.prime) plot.moist = 0.88;
      }
      state.plots[3 * COLS + 6].crop = 3;
      state.plots[3 * COLS + 6].growth = 1.12;
      state.plots[3 * COLS + 6].moist = 0.9;
      state.plots[3 * COLS + 6].prime = true;
      burst(632, 458, '#ffd75e', 26);
      addFloat(636, 437, '+44', '#ffe58d');
      addFloat(684, 474, 'Prime harvest!', '#fff0b4');
      showBanner('Golden harvest', 'The autumn fields are shining', 3.2);
    } else if (name === 'end') {
      state.day = 16;
      state.seasonIdx = 3;
      state.dayT = 0.9;
      state.coins = 516;
      state.energy = 26;
      state.stars = 7;
      state.ordersDone = 6;
      state.primeHarvests = 9;
      state.over = true;
      state.seeds = [1, 0, 1, 0];
      state.harvest = [5, 3, 2, 4];
      state.tool = 'hand';
      state.seedIdx = 2;
      state.order = { crop: 2, qty: 6, have: 6, reward: 324, done: true };
      state.player = { x: 700, y: 512, tx: 700, ty: 512, dir: -1, walk: 0.2, actionT: 0.3, action: 'hand' };

      for (let i = 0; i < state.plots.length; i++) {
        const row = Math.floor(i / COLS);
        const col = i % COLS;
        const plot = state.plots[i];
        plot.tilled = true;
        plot.moist = (col + row) % 2 ? 0.38 : 0.7;
        if ((row === 0 && col === 8) || (row === 4 && col === 0)) continue;
        plot.crop = (col + row) % CROPS.length;
        plot.growth = [0.32, 0.61, 0.84, 0.96, 1.08][(col * 2 + row) % 5];
        plot.prime = plot.growth >= 1.05 && plot.moist > 0.5;
      }
      state.score = state.coins
        + state.harvest.reduce((sum, count, i) => sum + count * CROPS[i].sell, 0)
        + state.stars * 50;
      showBanner('A year well grown', 'Thank you for making Embervale bloom', 4);
    }

    return undefined;
  }

  function step(dt, input = {}) {
    if (!Number.isFinite(dt) || dt <= 0) return 0;
    if (state.over) return 0;

    dt = Math.min(dt, 0.25);
    state.time += dt;
    let events = 0;

    if (input.tool && TOOLS.includes(input.tool)) state.tool = input.tool;
    if (input.seedCycle) state.seedIdx = (state.seedIdx + 1) % CROPS.length;

    if (input.sell) {
      let earned = 0;
      for (let i = 0; i < CROPS.length; i++) {
        earned += state.harvest[i] * CROPS[i].sell;
        state.harvest[i] = 0;
      }
      if (earned > 0) {
        state.coins += earned;
        events |= EVENT_COIN;
        addFloat(1030, 278, `+${earned} coins`, '#ffe28a');
        showBanner('Harvest sold', `Your market basket earned ${earned} coins`, 2.2);
      } else {
        state.msg = 'Your harvest basket is empty';
      }
    }

    if (input.click && Number.isFinite(input.click.x) && Number.isFinite(input.click.y)) {
      const index = plotAt(input.click.x, input.click.y);
      if (index >= 0) {
        const col = index % COLS;
        const row = Math.floor(index / COLS);
        const targetX = PLOT_X + col * TILE_W + TILE_W * 0.5;
        const targetY = PLOT_Y + row * TILE_H + TILE_H * 0.7;
        state.player.tx = targetX;
        state.player.ty = targetY;
        pendingPlot = index;
      }
    }

    const player = state.player;
    let dx = input.mx || 0;
    let dy = input.my || 0;
    if (Number.isFinite(dx) && Number.isFinite(dy) && (dx !== 0 || dy !== 0)) {
      pendingPlot = -1;
      const length = Math.hypot(dx, dy) || 1;
      dx /= length;
      dy /= length;
      player.x = clamp(player.x + dx * 230 * dt, 40, 860);
      player.y = clamp(player.y + dy * 230 * dt, 190, 620);
      player.tx = player.x;
      player.ty = player.y;
      if (dx !== 0) player.dir = dx < 0 ? -1 : 1;
      player.walk += dt * 10;
    } else {
      const moveX = player.tx - player.x;
      const moveY = player.ty - player.y;
      const distance = Math.hypot(moveX, moveY);
      if (distance > 2) {
        const stride = Math.min(distance, 230 * dt);
        player.x += (moveX / distance) * stride;
        player.y += (moveY / distance) * stride;
        player.dir = moveX < 0 ? -1 : 1;
        player.walk += dt * 10;
      } else {
        player.x = player.tx;
        player.y = player.ty;
        if (pendingPlot >= 0) {
          events |= applyTool(pendingPlot);
          pendingPlot = -1;
        }
      }
    }
    player.x = clamp(player.x, 40, 860);
    player.y = clamp(player.y, 190, 620);
    player.actionT = Math.max(0, player.actionT - dt);

    const seasonFactor = state.seasonIdx === 3 ? 0.55 : state.seasonIdx === 1 ? 1.15 : 1;
    for (const plot of state.plots) {
      if (plot.moist > 0) plot.moist = Math.max(0, plot.moist - dt * 0.008);
      if (plot.crop < 0) continue;
      const crop = CROPS[plot.crop];
      plot.growth = Math.min(
        1.15,
        plot.growth + (dt / crop.grow) * (0.35 + 0.85 * plot.moist) * seasonFactor
      );
      plot.prime = plot.growth >= 1.05 && plot.moist > 0.5;
    }

    for (let i = state.floats.length - 1; i >= 0; i--) {
      const item = state.floats[i];
      item.t -= dt;
      item.y -= dt * 26;
      if (item.t <= 0) state.floats.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const item = state.particles[i];
      item.t -= dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.vy += 100 * dt;
      item.vx *= Math.max(0, 1 - dt * 1.6);
      if (item.t <= 0) state.particles.splice(i, 1);
    }
    for (const cloud of state.clouds) {
      cloud.x += cloud.v * dt;
      if (cloud.x > W + 90) cloud.x = -100;
    }
    for (const butterfly of state.butterflies) {
      butterfly.ph += dt * 2;
      butterfly.x += Math.sin(butterfly.ph * 0.7) * dt * 8;
      butterfly.y += Math.cos(butterfly.ph) * dt * 5;
    }
    if (state.banner) {
      state.banner.t -= dt;
      if (state.banner.t <= 0) state.banner = null;
    }

    state.dayT += dt / DAY_LEN;
    while (state.dayT >= 1 && !state.over) {
      state.dayT -= 1;
      state.day += 1;
      state.energy = 100;
      state.seasonIdx = Math.floor((state.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
      state.order = makeOrder();
      events |= EVENT_DAY;
      showBanner(`Day ${state.day}`, `${SEASONS[state.seasonIdx]} • A fresh morning in Embervale`, 2.5);
      if (state.day > 16) {
        state.over = true;
        state.score = state.coins
          + state.harvest.reduce((sum, count, i) => sum + count * CROPS[i].sell, 0)
          + state.stars * 50;
        events |= EVENT_OVER;
      } else {
        state.dayT = 0.06;
      }
    }

    return events;
  }

  reset();

  return { state, reset, step, stage };
}

export {
  createWorld,
  EVENT_DAY,
  EVENT_HARVEST,
  EVENT_COIN,
  EVENT_OVER,
  EVENT_PLANT,
  EVENT_WATER,
  EVENT_TILL
};
