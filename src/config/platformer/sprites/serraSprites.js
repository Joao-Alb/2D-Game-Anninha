import { ridgeSprite, ridgeHeightAt, RIDGE_COLUMN_WIDTH } from './mountainSprites.js';
import { distantHouseRects } from './distantHouseRects.js';

const SERRA_WIDTH = 288;
const SERRA_HEIGHT = 110;
const SERRA_COLOR = '#7a6fae';
const SERRA_SHADE_COLOR = '#6a5fa0';
const SERRA_RIM_COLOR = '#9d90c8';
const RIM_ROWS = 2;
const SERRA_POINTS = [
  [0, 60],
  [26, 74],
  [52, 96],
  [80, 82],
  [110, 100],
  [140, 70],
  [170, 84],
  [200, 106],
  [232, 80],
  [262, 90],
  [288, 60],
];

const TOWN_WIDTH = 240;
const TOWN_HEIGHT = 90;
const TOWN_ROCK_COLOR = '#8c6f93';
const TOWN_ROCK_SHADE_COLOR = '#7a5f84';
const TOWN_ROCK_RIM_COLOR = '#a68aa8';
const TOWN_POINTS = [
  [0, 40],
  [30, 52],
  [60, 60],
  [96, 46],
  [130, 56],
  [170, 66],
  [205, 52],
  [240, 40],
];
const TOWN_HOUSES = [
  { x: 12, width: 12, height: 9, wall: '#e58a7a', roof: '#8a3f4a' },
  { x: 34, width: 14, height: 10, wall: '#f3e2c4', roof: '#a85a3a' },
  { x: 66, width: 12, height: 8, wall: '#4fb3a8', roof: '#8a3f4a' },
  { x: 84, width: 13, height: 11, wall: '#e9b84a', roof: '#a85a3a' },
  { x: 112, width: 12, height: 9, wall: '#a98ad0', roof: '#6a3f6a' },
  { x: 140, width: 14, height: 10, wall: '#e58a7a', roof: '#a85a3a' },
  { x: 168, width: 12, height: 8, wall: '#f3e2c4', roof: '#8a3f4a' },
  { x: 188, width: 13, height: 10, wall: '#4fb3a8', roof: '#a85a3a' },
  { x: 214, width: 12, height: 9, wall: '#e9b84a', roof: '#8a3f4a' },
];

function paintRidgeColumn(colors) {
  return ({ x, top, bottom, shaded }) => [
    [x, top, RIDGE_COLUMN_WIDTH, bottom - top, shaded ? colors.shade : colors.body],
    [x, top, RIDGE_COLUMN_WIDTH, RIM_ROWS, colors.rim],
  ];
}

function townHouseRects(house) {
  const leftGround = TOWN_HEIGHT - ridgeHeightAt(TOWN_POINTS, house.x);
  const rightGround = TOWN_HEIGHT - ridgeHeightAt(TOWN_POINTS, house.x + house.width);
  return distantHouseRects({ ...house, baseY: Math.max(leftGround, rightGround) });
}

function buildTownSprite() {
  const ridge = ridgeSprite({
    width: TOWN_WIDTH,
    height: TOWN_HEIGHT,
    points: TOWN_POINTS,
    paintColumn: paintRidgeColumn({ body: TOWN_ROCK_COLOR, shade: TOWN_ROCK_SHADE_COLOR, rim: TOWN_ROCK_RIM_COLOR }),
  });
  return { ...ridge, rects: [...ridge.rects, ...TOWN_HOUSES.flatMap(townHouseRects)] };
}

export const SERRA_SPRITES = {
  serraFar: ridgeSprite({
    width: SERRA_WIDTH,
    height: SERRA_HEIGHT,
    points: SERRA_POINTS,
    paintColumn: paintRidgeColumn({ body: SERRA_COLOR, shade: SERRA_SHADE_COLOR, rim: SERRA_RIM_COLOR }),
  }),
  hillTown: buildTownSprite(),
};
