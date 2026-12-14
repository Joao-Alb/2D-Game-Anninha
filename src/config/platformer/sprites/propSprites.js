const HOUSE_WALL = '#8f86a8';
const HOUSE_WALL_SHADOW = '#766e92';
const HOUSE_TRIM = '#b0a8c8';
const HOUSE_DARK = '#2b2236';
const HOUSE_ROOF = '#4a2f4f';
const HOUSE_ROOF_LINE = '#3f2744';
const WINDOW_LIT = '#ffd36a';
const WINDOW_LIT_SHADE = '#f0a63c';

const ROOF_STEP_START_X = [26, 23, 20, 18, 15, 12, 9, 6, 3, 0];
const HOUSE_WIDTH = 176;

function roofStep(startX, stepIndex) {
  const color = stepIndex % 2 === 0 ? HOUSE_ROOF : HOUSE_ROOF_LINE;
  return [startX, 20 + stepIndex * 4, HOUSE_WIDTH - startX * 2, 4, color];
}

const HOUSE_RECTS = [
  [126, 0, 20, 4, '#3a2f46'],
  [128, 4, 16, 28, '#5b4a66'],
  ...ROOF_STEP_START_X.map(roofStep),
  [0, 60, 176, 4, '#2e1f36'],
  [8, 64, 160, 56, HOUSE_WALL],
  [8, 108, 160, 12, HOUSE_WALL_SHADOW],
  [4, 118, 168, 8, '#5d5570'],
  [22, 106, 38, 4, HOUSE_TRIM],
  [116, 106, 38, 4, HOUSE_TRIM],
  [24, 78, 34, 28, HOUSE_DARK],
  [27, 81, 28, 22, WINDOW_LIT],
  [27, 94, 28, 9, WINDOW_LIT_SHADE],
  [40, 81, 2, 22, HOUSE_DARK],
  [27, 91, 28, 2, HOUSE_DARK],
  [118, 78, 34, 28, HOUSE_DARK],
  [121, 81, 28, 22, WINDOW_LIT],
  [121, 94, 28, 9, WINDOW_LIT_SHADE],
  [134, 81, 2, 22, HOUSE_DARK],
  [121, 91, 28, 2, HOUSE_DARK],
  [74, 72, 30, 48, HOUSE_DARK],
  [77, 75, 24, 45, '#5a3a46'],
  [80, 79, 8, 16, '#4a2e3a'],
  [90, 79, 8, 16, '#4a2e3a'],
  [80, 99, 8, 16, '#4a2e3a'],
  [90, 99, 8, 16, '#4a2e3a'],
  [96, 98, 3, 3, WINDOW_LIT],
  [70, 118, 38, 8, '#9a92b0'],
];

const BENCH_WOOD = '#a06c42';
const BENCH_WOOD_DARK = '#6a4429';

const BENCH_RECTS = [
  [4, 0, 3, 18, BENCH_WOOD_DARK],
  [47, 0, 3, 18, BENCH_WOOD_DARK],
  [4, 1, 46, 3, BENCH_WOOD],
  [4, 6, 46, 3, BENCH_WOOD],
  [0, 11, 54, 4, BENCH_WOOD],
  [0, 15, 54, 2, BENCH_WOOD_DARK],
  [5, 17, 4, 5, BENCH_WOOD_DARK],
  [45, 17, 4, 5, BENCH_WOOD_DARK],
];

const TABLE_RECTS = [
  [0, 4, 50, 4, '#a8794a'],
  [3, 8, 44, 2, BENCH_WOOD_DARK],
  [4, 10, 4, 16, BENCH_WOOD_DARK],
  [42, 10, 4, 16, BENCH_WOOD_DARK],
  [8, 18, 34, 2, BENCH_WOOD_DARK],
  [10, 0, 9, 4, '#d8d8e8'],
  [30, 1, 8, 3, '#c4622d'],
  [22, 0, 3, 4, '#e8ecff'],
];

const FIRE_PIT_RECTS = [
  [0, 4, 30, 4, '#6a6480'],
  [2, 8, 26, 8, '#4a4458'],
  [4, 16, 22, 2, '#38334a'],
  [4, 1, 22, 4, '#ff7a2a'],
  [8, 0, 6, 3, '#ffd84a'],
  [18, 0, 5, 2, '#ffb43a'],
  [6, 10, 4, 2, '#5d5870'],
  [18, 12, 4, 2, '#5d5870'],
];

const FLAME_PALETTE = { r: '#d83a1a', o: '#ff7a1a', y: '#ffd84a' };

const FLAME_A_GRID = [
  '.......r......',
  '.......rr.....',
  '......rorr....',
  '......roorr...',
  '.....rooorr...',
  '.r...rooyorr..',
  '.rr.roooyoorr.',
  '.ror.rooyyorr.',
  '.rooroooyyoor.',
  '..roooooyyoor.',
  '..rooooyyyoor.',
  '..rooooyyyoor.',
  '...rooyyyyor..',
  '...rroyyyyor..',
  '....rroyyorr..',
  '.....rrrrrr...',
];

const FLAME_B_GRID = [
  '.....r........',
  '.....rr.......',
  '.....ror......',
  '....rroor.....',
  '....roooorr...',
  '...rroooyorr..',
  '...rooooyyorr.',
  '..rrooooyyoor.',
  '.rroooooyyoor.',
  '.rooooooyyoor.',
  '.rooooyyyyoor.',
  '.rooooyyyyoor.',
  '..roooyyyyor..',
  '..rroyyyyorr..',
  '...rroyyorr...',
  '....rrrrrr....',
];

const SKEWER_RECTS = [
  [0, 2, 16, 1, '#b07a43'],
  [14, 1, 2, 3, '#cfd6e8'],
  [3, 1, 3, 3, '#c4622d'],
  [7, 1, 3, 3, '#9c3f1a'],
  [11, 1, 2, 3, '#c4622d'],
];

export const PROP_SPRITES = {
  house: { width: 176, height: 126, rects: HOUSE_RECTS },
  bench: { width: 54, height: 22, rects: BENCH_RECTS },
  table: { width: 50, height: 26, rects: TABLE_RECTS },
  firePit: { width: 30, height: 18, rects: FIRE_PIT_RECTS },
  flameA: { palette: FLAME_PALETTE, grid: FLAME_A_GRID },
  flameB: { palette: FLAME_PALETTE, grid: FLAME_B_GRID },
  skewer: { width: 16, height: 5, rects: SKEWER_RECTS },
};
