import { ridgeSprite, ridgeHeightAt, RIDGE_COLUMN_WIDTH } from './mountainSprites.js';
import { distantHouseRects } from './distantHouseRects.js';

const HILL_WIDTH = 288;
const HILL_HEIGHT = 200;
const ROCK_COLOR = '#b3a6b0';
const ROCK_SHADE_COLOR = '#9c8fa0';
const ROCK_RIM_COLOR = '#d9cdd6';
const STRATA_COLOR = '#85788f';
const STRATA_FIRST_OFFSET = 8;
const STRATA_SPACING = 11;
const STRATA_THICKNESS = 1;
const RIM_ROWS = 2;
const HILL_POINTS = [
  [0, 40],
  [30, 70],
  [64, 100],
  [96, 128],
  [120, 150],
  [140, 172],
  [150, 176],
  [158, 172],
  [176, 150],
  [200, 120],
  [232, 92],
  [262, 64],
  [288, 44],
];

const CROSS_X = 150;
const CROSS_COLOR = '#f6efe6';
const CROSS_SHADE = '#cfc3d0';
const CROSS_STEM = { width: 3, height: 24 };
const CROSS_ARM = { width: 13, height: 3, fromTop: 5 };
const CROSS_SINK = 2;

const HILL_HOUSES = [
  { x: 40, width: 12, height: 9, wall: '#e58a7a', roof: '#8a3f4a' },
  { x: 62, width: 14, height: 10, wall: '#f3e2c4', roof: '#a85a3a' },
  { x: 86, width: 12, height: 9, wall: '#4fb3a8', roof: '#8a3f4a' },
  { x: 108, width: 13, height: 10, wall: '#e9b84a', roof: '#a85a3a' },
  { x: 170, width: 12, height: 9, wall: '#a98ad0', roof: '#6a3f6a' },
  { x: 190, width: 14, height: 10, wall: '#e58a7a', roof: '#a85a3a' },
  { x: 214, width: 12, height: 9, wall: '#f3e2c4', roof: '#8a3f4a' },
  { x: 238, width: 13, height: 10, wall: '#4fb3a8', roof: '#a85a3a' },
  { x: 14, width: 12, height: 9, wall: '#e9b84a', roof: '#8a3f4a' },
];

function strataRects({ x, top, bottom }) {
  const rects = [];
  for (let y = top + STRATA_FIRST_OFFSET; y < bottom; y += STRATA_SPACING) {
    rects.push([x, y, RIDGE_COLUMN_WIDTH, STRATA_THICKNESS, STRATA_COLOR]);
  }
  return rects;
}

function paintRockColumn(column) {
  const { x, top, bottom, shaded } = column;
  return [
    [x, top, RIDGE_COLUMN_WIDTH, bottom - top, shaded ? ROCK_SHADE_COLOR : ROCK_COLOR],
    ...strataRects(column),
    [x, top, RIDGE_COLUMN_WIDTH, RIM_ROWS, ROCK_RIM_COLOR],
  ];
}

function hillHouseRects(house) {
  const leftGround = HILL_HEIGHT - ridgeHeightAt(HILL_POINTS, house.x);
  const rightGround = HILL_HEIGHT - ridgeHeightAt(HILL_POINTS, house.x + house.width);
  return distantHouseRects({ ...house, baseY: Math.max(leftGround, rightGround) });
}

function crossRects() {
  const peakY = HILL_HEIGHT - ridgeHeightAt(HILL_POINTS, CROSS_X) + CROSS_SINK;
  const stemTop = peakY - CROSS_STEM.height;
  return [
    [CROSS_X, stemTop, CROSS_STEM.width, CROSS_STEM.height, CROSS_COLOR],
    [CROSS_X + CROSS_STEM.width - 1, stemTop, 1, CROSS_STEM.height, CROSS_SHADE],
    [CROSS_X - (CROSS_ARM.width - CROSS_STEM.width) / 2, stemTop + CROSS_ARM.fromTop, CROSS_ARM.width, CROSS_ARM.height, CROSS_COLOR],
  ];
}

function buildCrossHillSprite() {
  const rock = ridgeSprite({ width: HILL_WIDTH, height: HILL_HEIGHT, points: HILL_POINTS, paintColumn: paintRockColumn });
  return { ...rock, rects: [...rock.rects, ...HILL_HOUSES.flatMap(hillHouseRects), ...crossRects()] };
}

export const CROSS_HILL_SPRITES = {
  crossHill: buildCrossHillSprite(),
};
