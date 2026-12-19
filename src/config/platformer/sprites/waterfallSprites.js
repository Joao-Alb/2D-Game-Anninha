import { ellipseRects } from './shapeRects.js';

const ROCK = '#b3a6b0';
const ROCK_SHADE = '#9c8fa0';
const ROCK_LIGHT = '#d9cdd6';
const STRATA = '#85788f';
const MOSS = '#6fa07a';
const BUSH = '#4f8f66';
const WATER = '#6fc4ee';
const WATER_LIGHT = '#c9ecfb';
const FOAM = '#ffffff';
const POOL = '#3f93c8';
const POOL_EDGE = '#2f78ac';
const POOL_RIPPLE = '#8fd3f0';

const FALL_WIDTH = 144;
const FALL_HEIGHT = 180;
const POOL_HEIGHT = 18;
const POOL_TOP = FALL_HEIGHT - POOL_HEIGHT;
const POOL_EDGE_WIDTH = 3;
const CLIFF_COLUMN_WIDTH = 8;
const CLIFF_TOPS = [60, 44, 30, 20, 14, 10, 8, 18, 18, 18, 18, 8, 12, 18, 30, 42, 54, 66];
const STRATA_FIRST_OFFSET = 8;
const STRATA_SPACING = 10;
const RIM_HEIGHT = 2;
const STREAM = { x: 58, width: 28, top: 18 };
const STREAK_XS = [60, 67, 74, 81];
const STREAK_WIDTH = 3;
const STREAK_LENGTH = 14;
const STREAK_PERIOD = 24;
const STREAK_COLUMN_SHIFT = 7;
const FRAME_SHIFT = 12;
const FOAM_BLOBS = [
  { x: 60, radius: 5 },
  { x: 68, radius: 6 },
  { x: 77, radius: 6 },
  { x: 85, radius: 5 },
];
const FOAM_Y = POOL_TOP - 3;
const FOAM_WOBBLE = 2;
const RIPPLES = [
  { x: 10, y: 4, width: 12 },
  { x: 40, y: 9, width: 16 },
  { x: 90, y: 6, width: 14 },
  { x: 118, y: 11, width: 12 },
];
const RIPPLE_SHIFT = 6;
const MOSS_PATCHES = [
  [12, 74, 10, 3],
  [104, 92, 12, 3],
  [22, 110, 8, 3],
  [112, 126, 9, 3],
];
const BUSHES = [
  { x: 36, y: 22, radiusX: 9, radiusY: 4 },
  { x: 112, y: 22, radiusX: 8, radiusY: 4 },
];

function cliffColumnRects(top, index) {
  const x = index * CLIFF_COLUMN_WIDTH;
  const isShaded = index % 2 === 1;
  const rects = [
    [x, top, CLIFF_COLUMN_WIDTH, POOL_TOP - top, isShaded ? ROCK_SHADE : ROCK],
    [x, top, CLIFF_COLUMN_WIDTH, RIM_HEIGHT, ROCK_LIGHT],
  ];
  for (let y = top + STRATA_FIRST_OFFSET; y < POOL_TOP; y += STRATA_SPACING) {
    rects.push([x, y, CLIFF_COLUMN_WIDTH, 1, STRATA]);
  }
  return rects;
}

function streakRects(x, columnIndex, frameShift) {
  const rects = [];
  const phase = (columnIndex * STREAK_COLUMN_SHIFT + frameShift) % STREAK_PERIOD;
  for (let y = STREAM.top - STREAK_PERIOD + phase; y < POOL_TOP; y += STREAK_PERIOD) {
    const top = Math.max(y, STREAM.top);
    const bottom = Math.min(y + STREAK_LENGTH, POOL_TOP);
    if (bottom > top) {
      rects.push([x, top, STREAK_WIDTH, bottom - top, WATER_LIGHT]);
    }
  }
  return rects;
}

function streamRects(frameShift) {
  return [
    [STREAM.x, STREAM.top, STREAM.width, POOL_TOP - STREAM.top, WATER],
    ...STREAK_XS.flatMap((x, index) => streakRects(x, index, frameShift)),
  ];
}

function foamRects(wobble) {
  return FOAM_BLOBS.flatMap(({ x, radius }, index) => {
    const lift = index % 2 === 0 ? wobble : -wobble;
    return ellipseRects(x, FOAM_Y + lift, radius, radius - 1, FOAM);
  });
}

function poolRects(rippleShift) {
  const ripples = RIPPLES.map(({ x, y, width }) => [x + rippleShift, POOL_TOP + y, width, 1, POOL_RIPPLE]);
  return [
    [0, POOL_TOP, FALL_WIDTH, POOL_HEIGHT, POOL],
    [0, POOL_TOP, FALL_WIDTH, 1, POOL_RIPPLE],
    [0, POOL_TOP, POOL_EDGE_WIDTH, POOL_HEIGHT, POOL_EDGE],
    [FALL_WIDTH - POOL_EDGE_WIDTH, POOL_TOP, POOL_EDGE_WIDTH, POOL_HEIGHT, POOL_EDGE],
    ...ripples,
  ];
}

function bushRects({ x, y, radiusX, radiusY }) {
  return ellipseRects(x, y, radiusX, radiusY, BUSH);
}

function buildWaterfall(frameShift, wobble, rippleShift) {
  return {
    width: FALL_WIDTH,
    height: FALL_HEIGHT,
    rects: [
      ...CLIFF_TOPS.flatMap(cliffColumnRects),
      ...MOSS_PATCHES.map(([x, y, width, height]) => [x, y, width, height, MOSS]),
      ...BUSHES.flatMap(bushRects),
      ...streamRects(frameShift),
      ...foamRects(wobble),
      ...poolRects(rippleShift),
    ],
  };
}

export const WATERFALL_SPRITES = {
  waterfallA: buildWaterfall(0, 0, 0),
  waterfallB: buildWaterfall(FRAME_SHIFT, FOAM_WOBBLE, RIPPLE_SHIFT),
};
