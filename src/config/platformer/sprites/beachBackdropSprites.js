import { ridgeSprite, RIDGE_COLUMN_WIDTH } from './mountainSprites.js';

const SEA_WIDTH = 288;
const SEA_HEIGHT = 60;
const HORIZON_LINE = '#c4ecf9';
const SEA_BAND_COLORS = ['#6fcbf0', '#58b9ea', '#46a8e2', '#3a97d6'];
const SEA_BAND_HEIGHT = 12;
const SEA_DEEP_TOP = 49;
const SEA_DEEP_COLOR = '#2f86c8';
const SEA_DEEP_HEIGHT = 4;
const SEA_STREAK_COLOR = '#a5dcf5';
const SEA_STREAKS = [
  [10, 6, 14],
  [62, 14, 10],
  [118, 4, 16],
  [172, 20, 12],
  [226, 9, 14],
  [30, 28, 12],
  [92, 34, 16],
  [150, 40, 10],
  [204, 32, 14],
  [260, 24, 12],
  [48, 44, 10],
  [248, 44, 14],
];
const FOAM_TOP = 55;
const FOAM_COLOR = '#ffffff';
const FOAM_EDGE_COLOR = '#d6f2fc';
const FOAM_EDGE_ROWS = 2;
const FOAM_PERIOD = 16;
const FOAM_BUMP = { offset: 4, width: 8, rise: 2 };
const FOAM_SMALL_BUMP = { offset: 12, width: 3, rise: 1 };

function seaBandRects() {
  return SEA_BAND_COLORS.map((color, index) => [0, 1 + index * SEA_BAND_HEIGHT, SEA_WIDTH, SEA_BAND_HEIGHT, color]);
}

function foamRects() {
  const bumps = Array.from({ length: SEA_WIDTH / FOAM_PERIOD }, (_, index) => {
    const x = index * FOAM_PERIOD;
    return [
      [x + FOAM_BUMP.offset, FOAM_TOP - FOAM_BUMP.rise, FOAM_BUMP.width, FOAM_BUMP.rise, FOAM_COLOR],
      [x + FOAM_SMALL_BUMP.offset, FOAM_TOP - FOAM_SMALL_BUMP.rise, FOAM_SMALL_BUMP.width, FOAM_SMALL_BUMP.rise, FOAM_COLOR],
    ];
  }).flat();
  return [
    [0, FOAM_TOP - FOAM_EDGE_ROWS, SEA_WIDTH, FOAM_EDGE_ROWS, FOAM_EDGE_COLOR],
    [0, FOAM_TOP, SEA_WIDTH, SEA_HEIGHT - FOAM_TOP, FOAM_COLOR],
    ...bumps,
  ];
}

function seaRects() {
  return [
    [0, 0, SEA_WIDTH, 1, HORIZON_LINE],
    ...seaBandRects(),
    [0, SEA_DEEP_TOP, SEA_WIDTH, SEA_DEEP_HEIGHT, SEA_DEEP_COLOR],
    ...SEA_STREAKS.map(([x, y, width]) => [x, y, width, 1, SEA_STREAK_COLOR]),
    ...foamRects(),
  ];
}

const HILLS_WIDTH = 288;
const HILLS_HEIGHT = 100;
const HILL_COLOR = '#4a9a78';
const HILL_SHADE_COLOR = '#3f8666';
const HILL_RIM_COLOR = '#6bb88c';
const HILL_RIM_ROWS = 2;
const HILL_TREE_COLOR = '#3a7c5e';
const HILL_TREE_SIZE = 2;
const HILL_TREE_ROWS = [6, 15, 26, 40, 56];
const HILL_TREE_SHIFT_STEP = 3;
const HILL_TREE_SHIFT_COUNT = 7;
const HILL_POINTS = [
  [0, 50],
  [30, 70],
  [60, 88],
  [96, 70],
  [130, 82],
  [160, 60],
  [200, 76],
  [240, 90],
  [270, 66],
  [288, 50],
];

function hillTreeRects(x, top, bottom, index) {
  const shift = (index * HILL_TREE_SHIFT_STEP) % HILL_TREE_SHIFT_COUNT;
  return HILL_TREE_ROWS.map((row) => top + row + shift)
    .filter((y) => y + HILL_TREE_SIZE < bottom)
    .map((y) => [x, y, RIDGE_COLUMN_WIDTH, HILL_TREE_SIZE, HILL_TREE_COLOR]);
}

function paintHillColumn({ x, index, top, bottom, shaded }) {
  return [
    [x, top, RIDGE_COLUMN_WIDTH, bottom - top, shaded ? HILL_SHADE_COLOR : HILL_COLOR],
    ...hillTreeRects(x, top, bottom, index),
    [x, top, RIDGE_COLUMN_WIDTH, HILL_RIM_ROWS, HILL_RIM_COLOR],
  ];
}

const SAND_WIDTH = 36;
const SAND_HEIGHT = 54;
const SAND = '#f2e2ac';
const SAND_LIGHT = '#fbf0c8';
const SAND_GRAIN_DARK = '#d9c488';
const SAND_GRAIN_LIGHT = '#fff6d8';
const SAND_WET = '#e6d198';
const SAND_WET_TOP = 30;
const SAND_RIPPLE = '#e3cf94';
const SAND_TOP_HIGHLIGHT_ROWS = 2;
const SAND_GRAINS_A = {
  dark: [[5, 6, 2], [22, 9, 2], [12, 15, 2], [29, 20, 2], [3, 26, 2], [18, 33, 2], [30, 40, 2], [8, 46, 2]],
  light: [[14, 4], [27, 13], [8, 22], [20, 28], [33, 36], [11, 43], [24, 50]],
  ripples: [[2, 18, 10], [20, 24, 12]],
};
const SAND_GRAINS_B = {
  dark: [[9, 5, 2], [26, 8, 2], [4, 14, 2], [17, 19, 2], [31, 25, 2], [13, 31, 2], [24, 38, 2], [2, 44, 2]],
  light: [[19, 3], [5, 10], [30, 17], [12, 24], [22, 31], [7, 39], [28, 47]],
  ripples: [[6, 20, 12], [24, 16, 8]],
};

function sandSprite(grains) {
  return {
    width: SAND_WIDTH,
    height: SAND_HEIGHT,
    rects: [
      [0, 0, SAND_WIDTH, SAND_HEIGHT, SAND],
      [0, SAND_WET_TOP, SAND_WIDTH, SAND_HEIGHT - SAND_WET_TOP, SAND_WET],
      [0, 0, SAND_WIDTH, SAND_TOP_HIGHLIGHT_ROWS, SAND_LIGHT],
      ...grains.ripples.map(([x, y, width]) => [x, y, width, 1, SAND_RIPPLE]),
      ...grains.dark.map(([x, y, width]) => [x, y, width, 1, SAND_GRAIN_DARK]),
      ...grains.light.map(([x, y]) => [x, y, 1, 1, SAND_GRAIN_LIGHT]),
    ],
  };
}

export const BEACH_BACKDROP_SPRITES = {
  beachSea: { width: SEA_WIDTH, height: SEA_HEIGHT, rects: seaRects() },
  coastHills: ridgeSprite({ width: HILLS_WIDTH, height: HILLS_HEIGHT, points: HILL_POINTS, paintColumn: paintHillColumn }),
  sandStripA: sandSprite(SAND_GRAINS_A),
  sandStripB: sandSprite(SAND_GRAINS_B),
};
