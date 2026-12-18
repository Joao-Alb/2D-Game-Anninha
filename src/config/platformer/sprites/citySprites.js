const WINDOW_WIDTH = 4;
const WINDOW_HEIGHT = 5;
const WINDOW_STEP_X = 8;
const WINDOW_STEP_Y = 10;
const WINDOW_MARGIN = 5;
const LEDGE_HEIGHT = 2;
const ANTENNA_HEIGHT = 8;
const ANTENNA_LIGHT = '#ff4a4a';
const LIT_WINDOW_COLORS = ['#ffd36a', '#ffe9a8', '#8fd3ff'];
const WINDOW_COLUMN_WEIGHT = 7;
const WINDOW_ROW_WEIGHT = 13;
const WINDOW_SEED_WEIGHT = 5;
const WINDOW_LIGHT_CYCLE = 5;
const WINDOW_LIT_PER_CYCLE = 2;
const ANTENNA_SEED_INTERVAL = 3;
const ANTENNA_WIDTH = 2;
const ANTENNA_LIGHT_SIZE = 2;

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
  const pattern = column * WINDOW_COLUMN_WEIGHT + row * WINDOW_ROW_WEIGHT + seed * WINDOW_SEED_WEIGHT;
  return pattern % WINDOW_LIGHT_CYCLE < WINDOW_LIT_PER_CYCLE;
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
    [x, top - ANTENNA_HEIGHT, ANTENNA_WIDTH, ANTENNA_HEIGHT, palette.ledge],
    [x, top - ANTENNA_HEIGHT, ANTENNA_WIDTH, ANTENNA_LIGHT_SIZE, ANTENNA_LIGHT],
  ];
}

function buildingRects(building, spriteHeight, palette) {
  const top = spriteHeight - building.height;
  const antenna = building.seed % ANTENNA_SEED_INTERVAL === 0 ? antennaRects(building, top, palette) : [];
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
const ROOF_HEIGHT = 6;
const ROOF_LIGHT_HEIGHT = 2;
const SHUTTER_X = 8;
const SHUTTER_WIDTH = 90;
const SHUTTER_TOP = 6;
const SHUTTER_HEIGHT = 48;
const SHUTTER_LINE_STEP = 4;
const SHUTTER_LINE_COUNT = 11;
const POST_TOP = 6;
const POST_HEIGHT = 48;
const LEFT_POST = { x: 3, width: 5 };
const RIGHT_POST = { x: 100, width: 4 };
const LED_PANEL = { x: 60, y: 9, width: 28, height: 8 };
const LED_DIGIT = { y: 11, width: 3, height: 4 };
const LED_DIGIT_XS = [63, 68, 75, 80];
const LED_DASH = { x: 74, width: 1, height: 1 };
const LED_DASH_YS = [12, 14];
const CLOSED_SIGN = { x: 30, y: 20, width: 22, height: 14 };
const CLOSED_BAR = { x: 34, y: 26, width: 14, height: 3 };
const BENCH_SEAT = { x: 16, y: 40, width: 42, height: 3 };
const BENCH_SEAT_SHADE_HEIGHT = 1;
const BENCH_LEG = { y: 44, width: 3, height: 10 };
const BENCH_LEG_XS = [19, 52];
const BUS_SIGN = { x: 92, y: 14, width: 16, height: 14 };
const BUS_SIGN_WINDOW = { x: 95, y: 17, width: 10, height: 6 };
const BUS_SIGN_WHEEL = { y: 24, width: 3, height: 3 };
const BUS_SIGN_WHEEL_XS = [96, 101];

function shutterLine(_, index) {
  return [SHUTTER_X, SHUTTER_TOP + SHUTTER_LINE_STEP + index * SHUTTER_LINE_STEP, SHUTTER_WIDTH, 1, SHUTTER_LINE];
}

function ledDigitRect(x) {
  return [x, LED_DIGIT.y, LED_DIGIT.width, LED_DIGIT.height, LED_RED];
}

function ledDashRect(y) {
  return [LED_DASH.x, y, LED_DASH.width, LED_DASH.height, LED_RED];
}

function benchLegRect(x) {
  return [x, BENCH_LEG.y, BENCH_LEG.width, BENCH_LEG.height, BENCH_WOOD_DARK];
}

function busSignWheelRect(x) {
  return [x, BUS_SIGN_WHEEL.y, BUS_SIGN_WHEEL.width, BUS_SIGN_WHEEL.height, SIGN_WHITE];
}

const BUS_STOP_RECTS = [
  [0, 0, BUS_STOP_WIDTH, ROOF_HEIGHT, SHELTER_ROOF],
  [0, 0, BUS_STOP_WIDTH, ROOF_LIGHT_HEIGHT, SHELTER_ROOF_LIGHT],
  [SHUTTER_X, SHUTTER_TOP, SHUTTER_WIDTH, SHUTTER_HEIGHT, SHUTTER],
  ...Array.from({ length: SHUTTER_LINE_COUNT }, shutterLine),
  [LEFT_POST.x, POST_TOP, LEFT_POST.width, POST_HEIGHT, SHELTER_POST],
  [RIGHT_POST.x, POST_TOP, RIGHT_POST.width, POST_HEIGHT, SHELTER_POST],
  [LED_PANEL.x, LED_PANEL.y, LED_PANEL.width, LED_PANEL.height, LED_DARK],
  ...LED_DIGIT_XS.map(ledDigitRect),
  ...LED_DASH_YS.map(ledDashRect),
  [CLOSED_SIGN.x, CLOSED_SIGN.y, CLOSED_SIGN.width, CLOSED_SIGN.height, CLOSED_RED],
  [CLOSED_BAR.x, CLOSED_BAR.y, CLOSED_BAR.width, CLOSED_BAR.height, SIGN_WHITE],
  [BENCH_SEAT.x, BENCH_SEAT.y, BENCH_SEAT.width, BENCH_SEAT.height, BENCH_WOOD],
  [BENCH_SEAT.x, BENCH_SEAT.y + BENCH_SEAT.height, BENCH_SEAT.width, BENCH_SEAT_SHADE_HEIGHT, BENCH_WOOD_DARK],
  ...BENCH_LEG_XS.map(benchLegRect),
  [BUS_SIGN.x, BUS_SIGN.y, BUS_SIGN.width, BUS_SIGN.height, SIGN_BLUE],
  [BUS_SIGN_WINDOW.x, BUS_SIGN_WINDOW.y, BUS_SIGN_WINDOW.width, BUS_SIGN_WINDOW.height, SIGN_WHITE],
  ...BUS_SIGN_WHEEL_XS.map(busSignWheelRect),
];

export const CITY_SPRITES = {
  cityFar: skylineSprite(FAR_SKYLINE_WIDTH, FAR_SKYLINE_HEIGHT, FAR_BUILDINGS, FAR_PALETTE),
  cityNear: skylineSprite(NEAR_SKYLINE_WIDTH, NEAR_SKYLINE_HEIGHT, NEAR_BUILDINGS, NEAR_PALETTE),
  busStop: { width: BUS_STOP_WIDTH, height: BUS_STOP_HEIGHT, rects: BUS_STOP_RECTS },
};
