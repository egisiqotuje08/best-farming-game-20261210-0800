export const W = 1280;
export const H = 720;

export const COLS = 9;
export const ROWS = 5;
export const PLOT_X = 70;
export const PLOT_Y = 210;
export const PLOT_W = 760;
export const PLOT_H = 380;
export const TILE_W = PLOT_W / COLS;
export const TILE_H = PLOT_H / ROWS;

export const CROPS = Object.freeze([
  Object.freeze({ id: 'sunwheat', name: 'Sunwheat', grow: 26, seedCost: 3, sell: 9, hue: '#f2c14e' }),
  Object.freeze({ id: 'embertomato', name: 'Ember Tomato', grow: 40, seedCost: 5, sell: 16, hue: '#e4572e' }),
  Object.freeze({ id: 'moonmelon', name: 'Moon Melon', grow: 58, seedCost: 8, sell: 27, hue: '#7fb069' }),
  Object.freeze({ id: 'starpumpkin', name: 'Star Pumpkin', grow: 80, seedCost: 12, sell: 44, hue: '#f08c21' }),
]);

export const SEASONS = Object.freeze(['Spring', 'Summer', 'Autumn', 'Winter']);
export const DAYS_PER_SEASON = 4;
export const DAY_LEN = 110;
export const TOOLS = Object.freeze(['hoe', 'seed', 'water', 'hand']);
export const BEST_KEY = 'embervale-best';

export const PALETTE = Object.freeze({
  ink: '#2e3028',
  inkSoft: '#626653',
  cream: '#fff4d8',
  paper: '#f8edcf',
  paperLight: '#fff9e9',
  paperDark: '#e9d8ae',
  bark: '#684733',
  barkDark: '#49382d',
  soil: '#76513b',
  soilDark: '#563b32',
  soilLight: '#9a6c4b',
  grass: '#82a85b',
  grassLight: '#b4c979',
  grassDark: '#527b4b',
  leaf: '#5f914f',
  leafLight: '#91b96b',
  water: '#6bb6b0',
  waterLight: '#a4d5c8',
  gold: '#f2c14e',
  goldLight: '#ffe69a',
  orange: '#e98a3a',
  red: '#d75a3b',
  berry: '#9b5674',
  sky: '#a9d5d0',
  skyDeep: '#668f9b',
  shadow: 'rgba(48, 43, 33, 0.22)',
  shadowSoft: 'rgba(48, 43, 33, 0.12)',
  overlay: 'rgba(32, 38, 31, 0.58)',
  white: '#fffdf5',
});

export const SEASON_TINTS = Object.freeze([
  '#d8edc4',
  '#ffe2a0',
  '#f3bd83',
  '#c5d8dc',
]);
