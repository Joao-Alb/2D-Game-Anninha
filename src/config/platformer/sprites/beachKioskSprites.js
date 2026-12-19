import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#3a2418';
const WOOD = '#b07a48';
const WOOD_DARK = '#7a4f2c';
const WOOD_LIGHT = '#d09a62';
const STRAW = '#e6c36a';
const STRAW_DARK = '#c29a44';
const STRAW_LIGHT = '#f4dc8e';
const WALL = '#f3e4c0';
const WALL_SHADE = '#d9c698';
const SHELF = '#8a5a34';
const BUOY_RED = '#e8433a';
const BUOY_WHITE = '#fff8ea';
const BUOY_HOLE = '#d09a62';
const BOTTLE_COLORS = ['#2f86d8', '#e8433a', '#4fb04a', '#f2b632'];

const KIOSK_WIDTH = 80;
const KIOSK_HEIGHT = 67;
const ROOF_ROWS = 20;
const ROOF_TOP_HALF_WIDTH = 14;
const ROOF_GROWTH_PER_ROW = 1.3;
const ROOF_CENTER_X = 40;
const ROOF_BAND_ROWS = 4;
const ROOF_FRINGE_PERIOD = 4;
const POST_XS = [8, 68];
const POST = { top: 22, width: 5 };
const BACK_WALL = { x: 13, y: 22, width: 54, height: 26 };
const SHELVES = [
  { y: 31, bottleXs: [18, 25, 32, 39, 46, 53, 60] },
  { y: 40, bottleXs: [20, 28, 36, 44, 52, 58] },
];
const SHELF_HEIGHT = 2;
const BOTTLE = { width: 3, height: 6 };
const COUNTER = { x: 4, y: 46, width: 72, topHeight: 3, frontHeight: 17 };
const PLANK_WIDTH = 6;
const BUOY = { centerX: 40, centerY: 56, radiusX: 7, radiusY: 7 };
const BUOY_HOLE_RADIUS = 3;
const BUOY_BLOCK_SIZE = 3;

function roofRows() {
  return Array.from({ length: ROOF_ROWS }, (_, row) => {
    const halfWidth = Math.round(ROOF_TOP_HALF_WIDTH + row * ROOF_GROWTH_PER_ROW);
    return { y: row, left: ROOF_CENTER_X - halfWidth, width: halfWidth * 2, bandIndex: Math.floor(row / ROOF_BAND_ROWS) };
  });
}

function roofRects() {
  const outlines = roofRows().map(({ y, left, width }) => [left - 1, y, width + 2, 1, OUTLINE]);
  const straw = roofRows().map(({ y, left, width, bandIndex }) => [left, y, width, 1, bandIndex % 2 === 0 ? STRAW : STRAW_DARK]);
  const bandTops = roofRows()
    .filter(({ y }) => y % ROOF_BAND_ROWS === 0)
    .map(({ y, left, width }) => [left, y, width, 1, STRAW_LIGHT]);
  const lastRow = roofRows().at(-1);
  const fringe = Array.from({ length: Math.floor(lastRow.width / ROOF_FRINGE_PERIOD) }, (_, index) => [
    lastRow.left + index * ROOF_FRINGE_PERIOD,
    ROOF_ROWS,
    ROOF_FRINGE_PERIOD - 1,
    2,
    STRAW_DARK,
  ]);
  return [...outlines, ...straw, ...bandTops, ...fringe];
}

function postRects(x) {
  return [
    [x - 1, POST.top, POST.width + 2, COUNTER.y - POST.top, OUTLINE],
    [x, POST.top, POST.width, COUNTER.y - POST.top, WOOD],
    [x, POST.top, 1, COUNTER.y - POST.top, WOOD_LIGHT],
  ];
}

function shelfRects({ y, bottleXs }) {
  return [
    ...bottleXs.map((x, index) => [x, y - BOTTLE.height, BOTTLE.width, BOTTLE.height, BOTTLE_COLORS[index % BOTTLE_COLORS.length]]),
    [BACK_WALL.x, y, BACK_WALL.width, SHELF_HEIGHT, SHELF],
  ];
}

function counterRects() {
  const planks = Array.from({ length: COUNTER.width / PLANK_WIDTH }, (_, index) => [
    COUNTER.x + index * PLANK_WIDTH,
    COUNTER.y + COUNTER.topHeight,
    1,
    COUNTER.frontHeight,
    WOOD_DARK,
  ]);
  return [
    [COUNTER.x - 1, COUNTER.y - 1, COUNTER.width + 2, COUNTER.topHeight + COUNTER.frontHeight + 2, OUTLINE],
    [COUNTER.x, COUNTER.y + COUNTER.topHeight, COUNTER.width, COUNTER.frontHeight, WOOD],
    ...planks,
    [COUNTER.x, COUNTER.y, COUNTER.width, COUNTER.topHeight, WOOD_LIGHT],
  ];
}

function buoyRects() {
  const { centerX, centerY, radiusX, radiusY } = BUOY;
  const blocks = [
    [centerX - 1, centerY - radiusY],
    [centerX - 1, centerY + radiusY - BUOY_BLOCK_SIZE],
    [centerX - radiusX, centerY - 1],
    [centerX + radiusX - BUOY_BLOCK_SIZE, centerY - 1],
  ];
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, BUOY_RED),
    ...blocks.map(([x, y]) => [x, y, BUOY_BLOCK_SIZE, BUOY_BLOCK_SIZE, BUOY_WHITE]),
    ...ellipseRects(centerX, centerY, BUOY_HOLE_RADIUS, BUOY_HOLE_RADIUS, BUOY_HOLE),
  ];
}

export const BEACH_KIOSK_SPRITES = {
  beachKiosk: {
    width: KIOSK_WIDTH,
    height: KIOSK_HEIGHT,
    rects: [
      ...POST_XS.flatMap(postRects),
      [BACK_WALL.x, BACK_WALL.y, BACK_WALL.width, BACK_WALL.height, WALL],
      [BACK_WALL.x, BACK_WALL.y + BACK_WALL.height - 3, BACK_WALL.width, 3, WALL_SHADE],
      ...SHELVES.flatMap(shelfRects),
      ...counterRects(),
      ...buoyRects(),
      ...roofRects(),
    ],
  },
};
