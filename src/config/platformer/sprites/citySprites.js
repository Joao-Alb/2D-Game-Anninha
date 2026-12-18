const WINDOW_WIDTH = 4;
const WINDOW_HEIGHT = 5;
const WINDOW_STEP_X = 8;
const WINDOW_STEP_Y = 10;
const WINDOW_MARGIN = 5;
const LEDGE_HEIGHT = 2;
const ANTENNA_HEIGHT = 8;
const ANTENNA_LIGHT = '#ff4a4a';
const LIT_WINDOW_COLORS = ['#ffd36a', '#ffe9a8', '#8fd3ff'];

const FAR_SKYLINE_WIDTH = 288;
const FAR_SKYLINE_HEIGHT = 144;
const FAR_PALETTE = { wall: '#1d2850', ledge: '#2d3c72', darkWindow: '#172044' };
const FAR_BUILDINGS = [
  { x: 0, width: 34, height: 92, seed: 1 },
  { x: 36, width: 26, height: 124, seed: 2 },
  { x: 64, width: 40, height: 76, seed: 3 },
  { x: 106, width: 30, height: 108, seed: 4 },
  { x: 138, width: 44, height: 134, seed: 5 },
  { x: 184, width: 28, height: 84, seed: 6 },
  { x: 214, width: 36, height: 112, seed: 7 },
  { x: 252, width: 34, height: 96, seed: 8 },
];

const NEAR_SKYLINE_WIDTH = 240;
const NEAR_SKYLINE_HEIGHT = 128;
const NEAR_PALETTE = { wall: '#0d1330', ledge: '#18214a', darkWindow: '#0a0f26' };
const NEAR_BUILDINGS = [
  { x: 0, width: 40, height: 96, seed: 11 },
  { x: 42, width: 32, height: 70, seed: 12 },
  { x: 76, width: 46, height: 118, seed: 13 },
  { x: 124, width: 30, height: 60, seed: 14 },
  { x: 156, width: 42, height: 104, seed: 15 },
  { x: 200, width: 38, height: 84, seed: 16 },
];

function isLitWindow(column, row, seed) {
  return (column * 7 + row * 13 + seed * 5) % 5 < 2;
}

function windowColor(column, row, seed, palette) {
  if (!isLitWindow(column, row, seed)) {
    return palette.darkWindow;
  }
  return LIT_WINDOW_COLORS[(column + row + seed) % LIT_WINDOW_COLORS.length];
}

function windowRects(building, top, palette) {
  const columns = Math.floor((building.width - WINDOW_MARGIN * 2 + WINDOW_STEP_X - WINDOW_WIDTH) / WINDOW_STEP_X);
  const rows = Math.floor((building.height - WINDOW_MARGIN * 2) / WINDOW_STEP_Y);
  const rects = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = building.x + WINDOW_MARGIN + column * WINDOW_STEP_X;
      const y = top + WINDOW_MARGIN + LEDGE_HEIGHT + row * WINDOW_STEP_Y;
      rects.push([x, y, WINDOW_WIDTH, WINDOW_HEIGHT, windowColor(column, row, building.seed, palette)]);
    }
  }
  return rects;
}

function antennaRects(building, top, palette) {
  const x = building.x + Math.floor(building.width / 2) - 1;
  return [
    [x, top - ANTENNA_HEIGHT, 2, ANTENNA_HEIGHT, palette.ledge],
    [x, top - ANTENNA_HEIGHT, 2, 2, ANTENNA_LIGHT],
  ];
}

function buildingRects(building, spriteHeight, palette) {
  const top = spriteHeight - building.height;
  const antenna = building.seed % 3 === 0 ? antennaRects(building, top, palette) : [];
  return [
    [building.x, top, building.width, building.height, palette.wall],
    [building.x, top, building.width, LEDGE_HEIGHT, palette.ledge],
    ...windowRects(building, top, palette),
    ...antenna,
  ];
}

function skylineSprite(width, height, buildings, palette) {
  return { width, height, rects: buildings.flatMap((building) => buildingRects(building, height, palette)) };
}

const SHELTER_ROOF = '#3a4160';
const SHELTER_ROOF_LIGHT = '#6a7298';
const SHELTER_POST = '#4a5170';
const SHUTTER = '#4a5068';
const SHUTTER_LINE = '#383d52';
const BENCH_WOOD = '#a06c42';
const BENCH_WOOD_DARK = '#6a4429';
const SIGN_BLUE = '#2a6fd6';
const SIGN_WHITE = '#f4f4f4';
const CLOSED_RED = '#c43a3a';
const LED_DARK = '#0a0f1a';
const LED_RED = '#ff4a3a';

const BUS_STOP_WIDTH = 108;
const BUS_STOP_HEIGHT = 54;
const SHUTTER_TOP = 6;
const SHUTTER_HEIGHT = 48;
const SHUTTER_LINE_STEP = 4;

function shutterLine(_, index) {
  return [8, SHUTTER_TOP + SHUTTER_LINE_STEP + index * SHUTTER_LINE_STEP, 90, 1, SHUTTER_LINE];
}

const BUS_STOP_RECTS = [
  [0, 0, BUS_STOP_WIDTH, 6, SHELTER_ROOF],
  [0, 0, BUS_STOP_WIDTH, 2, SHELTER_ROOF_LIGHT],
  [8, SHUTTER_TOP, 90, SHUTTER_HEIGHT, SHUTTER],
  ...Array.from({ length: 11 }, shutterLine),
  [3, 6, 5, 48, SHELTER_POST],
  [100, 6, 4, 48, SHELTER_POST],
  [60, 9, 28, 8, LED_DARK],
  [63, 11, 3, 4, LED_RED],
  [68, 11, 3, 4, LED_RED],
  [75, 11, 3, 4, LED_RED],
  [80, 11, 3, 4, LED_RED],
  [74, 12, 1, 1, LED_RED],
  [74, 14, 1, 1, LED_RED],
  [30, 20, 22, 14, CLOSED_RED],
  [34, 26, 14, 3, SIGN_WHITE],
  [16, 40, 42, 3, BENCH_WOOD],
  [16, 43, 42, 1, BENCH_WOOD_DARK],
  [19, 44, 3, 10, BENCH_WOOD_DARK],
  [52, 44, 3, 10, BENCH_WOOD_DARK],
  [92, 14, 16, 14, SIGN_BLUE],
  [95, 17, 10, 6, SIGN_WHITE],
  [96, 24, 3, 3, SIGN_WHITE],
  [101, 24, 3, 3, SIGN_WHITE],
];

export const CITY_SPRITES = {
  cityFar: skylineSprite(FAR_SKYLINE_WIDTH, FAR_SKYLINE_HEIGHT, FAR_BUILDINGS, FAR_PALETTE),
  cityNear: skylineSprite(NEAR_SKYLINE_WIDTH, NEAR_SKYLINE_HEIGHT, NEAR_BUILDINGS, NEAR_PALETTE),
  busStop: { width: BUS_STOP_WIDTH, height: BUS_STOP_HEIGHT, rects: BUS_STOP_RECTS },
};
