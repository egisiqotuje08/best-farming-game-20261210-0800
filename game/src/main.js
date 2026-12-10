import { BEST_KEY } from './config.js';
import {
  createWorld,
  EVENT_DAY,
  EVENT_HARVEST,
  EVENT_COIN,
  EVENT_OVER,
  EVENT_PLANT,
  EVENT_WATER,
  EVENT_TILL,
} from './world.js';
import {
  createRenderer,
  SCREEN_TITLE,
  SCREEN_PLAY,
  SCREEN_PAUSED,
  SCREEN_OVER,
} from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';
import { createRandom } from './random.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Expected a canvas element with id="game".');
}

const params = new URLSearchParams(window.location.search);
const seed = params.get('seed') ?? 'embervale';
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();

let screen = SCREEN_TITLE;
let best = readBest();
let previousTime = 0;
let accumulator = 0;
let pending = emptyOneShots();
let lastStatus = '';

function emptyOneShots() {
  return {
    click: null,
    tool: null,
    seedCycle: false,
    sell: false,
  };
}

function readBest() {
  try {
    const value = Number(window.localStorage.getItem(BEST_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  if (!Number.isFinite(score) || score <= best) return;

  best = score;
  try {
    window.localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // The game remains playable when storage is unavailable.
  }
}

function setStatus(message) {
  if (!status || message === lastStatus) return;
  lastStatus = message;
  status.textContent = message;
}

function mergeOneShots(poll) {
  if (poll.click) pending.click = poll.click;
  if (poll.tool) pending.tool = poll.tool;
  pending.seedCycle ||= Boolean(poll.seedCycle);
  pending.sell ||= Boolean(poll.sell);
}

function playEvents(events) {
  if (events & EVENT_TILL) audio.play('till');
  if (events & EVENT_PLANT) audio.play('plant');
  if (events & EVENT_WATER) audio.play('water');
  if (events & EVENT_HARVEST) audio.play('harvest');
  if (events & EVENT_COIN) audio.play('coin');
  if (events & EVENT_DAY) audio.play('day');
  if (events & EVENT_OVER) audio.play('win');
}

function beginPlay() {
  screen = SCREEN_PLAY;
  accumulator = 0;
  pending = emptyOneShots();
  audio.play('click');
  setStatus('Embervale begins. Tend your crops and make it through the year.');
}

function finishRun() {
  screen = SCREEN_OVER;
  saveBest(world.state.score);
  setStatus(`Year complete. Final score: ${world.state.score}.`);
}

function draw() {
  renderer.draw(world.state, screen, best);
}

function frame(now) {
  const dt = previousTime ? Math.min((now - previousTime) / 1000, MAX_FRAME) : 0;
  previousTime = now;
  const controls = input.poll();

  if (screen === SCREEN_TITLE) {
    if (controls.confirm || controls.click) beginPlay();
  } else if (screen === SCREEN_PLAY) {
    if (controls.pause) {
      screen = SCREEN_PAUSED;
      accumulator = 0;
      pending = emptyOneShots();
      setStatus('Game paused.');
    } else {
      mergeOneShots(controls);
      accumulator += dt;

      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const action = pending;
        pending = emptyOneShots();

        const events = world.step(STEP, {
          mx: controls.mx,
          my: controls.my,
          click: action.click,
          tool: action.tool,
          seedCycle: action.seedCycle,
          sell: action.sell,
          confirm: false,
        });

        playEvents(events);
        accumulator -= STEP;

        if ((events & EVENT_OVER) || world.state.over) {
          finishRun();
          break;
        }
      }
    }
  } else if (screen === SCREEN_PAUSED) {
    if (controls.pause || controls.confirm || controls.click) {
      screen = SCREEN_PLAY;
      accumulator = 0;
      setStatus('Back to the farm.');
    }
  } else if (screen === SCREEN_OVER && (controls.confirm || controls.click)) {
    world.reset();
    screen = SCREEN_TITLE;
    accumulator = 0;
    pending = emptyOneShots();
    audio.play('click');
    setStatus('A new year awaits. Press Enter or click to begin.');
  }

  draw();
  window.requestAnimationFrame(frame);
}

const shotName = params.get('shot');

if (shotName) {
  const shot = stageShot(shotName, world);
  screen = shot.screen;
  best = shot.best;

  window.requestAnimationFrame(() => {
    draw();
    window.requestAnimationFrame(() => {
      draw();
      window.__shotReady = true;
    });
  });
} else {
  setStatus('Welcome to Embervale. Press Enter or click to begin.');
  window.requestAnimationFrame(frame);
}
