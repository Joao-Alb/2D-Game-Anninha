import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#3a2a30';
const POLE = '#8a6a4a';
const POLE_LIGHT = '#b08a60';
const CANVAS_WHITE = '#fff8ea';

const UMBRELLA_WIDTH = 46;
const UMBRELLA_HEIGHT = 62;
const UMBRELLA_CENTER_X = 23;
const CANOPY_BASE_Y = 18;
const CANOPY_RADIUS = { x: 22, y: 14 };
const CANOPY_STRIPE_WIDTH = 6;
const POLE_WIDTH = 2;
const FINIAL = { y: 1, height: 3 };
const SCALLOP_WIDTH = 6;
const SCALLOP_DEPTH = 2;

function canopyRowSpans() {
  return Array.from({ length: CANOPY_RADIUS.y }, (_, row) => {
    const heightAboveBase = CANOPY_RADIUS.y - row - 0.5;
    const ratio = heightAboveBase / CANOPY_RADIUS.y;
    const halfWidth = Math.round(CANOPY_RADIUS.x * Math.sqrt(1 - ratio * ratio));
    return { y: CANOPY_BASE_Y - CANOPY_RADIUS.y + row, left: UMBRELLA_CENTER_X - halfWidth, right: UMBRELLA_CENTER_X + halfWidth };
  });
}

function canopyStripeRects(color) {
  const canopyLeft = UMBRELLA_CENTER_X - CANOPY_RADIUS.x;
  const stripeCount = Math.ceil((CANOPY_RADIUS.x * 2) / CANOPY_STRIPE_WIDTH);
  return canopyRowSpans().flatMap(({ y, left, right }) =>
    Array.from({ length: stripeCount }, (_, index) => {
      const stripeLeft = Math.max(left, canopyLeft + index * CANOPY_STRIPE_WIDTH);
      const stripeRight = Math.min(right, canopyLeft + (index + 1) * CANOPY_STRIPE_WIDTH);
      return [stripeLeft, y, stripeRight - stripeLeft, 1, index % 2 === 0 ? color : CANVAS_WHITE];
    }).filter(([, , width]) => width > 0),
  );
}

function canopyOutlineRects() {
  return canopyRowSpans().map(({ y, left, right }) => [left - 1, y, right - left + 2, 1, OUTLINE]);
}

function scallopRects(color) {
  const left = UMBRELLA_CENTER_X - CANOPY_RADIUS.x;
  const count = Math.floor((CANOPY_RADIUS.x * 2) / SCALLOP_WIDTH);
  return Array.from({ length: count }, (_, index) => [
    left + index * SCALLOP_WIDTH,
    CANOPY_BASE_Y,
    SCALLOP_WIDTH - 1,
    SCALLOP_DEPTH,
    index % 2 === 0 ? color : CANVAS_WHITE,
  ]);
}

function umbrellaSprite(color) {
  const poleTop = CANOPY_BASE_Y;
  return {
    width: UMBRELLA_WIDTH,
    height: UMBRELLA_HEIGHT,
    rects: [
      [UMBRELLA_CENTER_X - 1, poleTop, POLE_WIDTH + 2, UMBRELLA_HEIGHT - poleTop, OUTLINE],
      [UMBRELLA_CENTER_X, poleTop, POLE_WIDTH, UMBRELLA_HEIGHT - poleTop, POLE],
      [UMBRELLA_CENTER_X, poleTop, 1, UMBRELLA_HEIGHT - poleTop, POLE_LIGHT],
      [UMBRELLA_CENTER_X, FINIAL.y, POLE_WIDTH, FINIAL.height, OUTLINE],
      ...canopyOutlineRects(),
      ...canopyStripeRects(color),
      ...scallopRects(color),
    ],
  };
}

const TOWEL_WIDTH = 30;
const TOWEL_HEIGHT = 4;
const TOWEL_STRIPE_WIDTH = 3;
const TOWEL_COLORS = ['#e8546a', '#fff8ea'];

function towelRects() {
  const stripeCount = TOWEL_WIDTH / TOWEL_STRIPE_WIDTH;
  return [
    [0, 0, TOWEL_WIDTH, TOWEL_HEIGHT, OUTLINE],
    ...Array.from({ length: stripeCount }, (_, index) => [
      index * TOWEL_STRIPE_WIDTH,
      1,
      TOWEL_STRIPE_WIDTH,
      TOWEL_HEIGHT - 2,
      TOWEL_COLORS[index % TOWEL_COLORS.length],
    ]),
  ];
}

const CHAIR_WIDTH = 26;
const CHAIR_HEIGHT = 24;
const CHAIR_BACK_ROWS = 14;
const CHAIR_BACK_WIDTH = 6;
const CHAIR_BACK_SLOPE = 0.45;
const CHAIR_BACK_BASE_X = 9;
const CHAIR_SEAT = { x: 9, y: 14, width: 14, height: 3 };
const CHAIR_LEG_XS = [10, 20];
const CHAIR_LEG = { y: 17, width: 2, height: 7 };
const CHAIR_STRIPES = ['#3a9ad8', '#fff8ea'];
const CHAIR_STRIPE_ROWS = 2;

function chairBackRects() {
  return Array.from({ length: CHAIR_BACK_ROWS }, (_, row) => {
    const x = CHAIR_BACK_BASE_X - Math.round((CHAIR_BACK_ROWS - 1 - row) * CHAIR_BACK_SLOPE);
    const color = CHAIR_STRIPES[Math.floor(row / CHAIR_STRIPE_ROWS) % CHAIR_STRIPES.length];
    return [
      [x - 1, row, CHAIR_BACK_WIDTH + 2, 1, OUTLINE],
      [x, row, CHAIR_BACK_WIDTH, 1, color],
    ];
  }).flat();
}

function chairRects() {
  return [
    ...CHAIR_LEG_XS.map((x) => [x, CHAIR_LEG.y, CHAIR_LEG.width, CHAIR_LEG.height, POLE]),
    ...chairBackRects(),
    [CHAIR_SEAT.x - 1, CHAIR_SEAT.y - 1, CHAIR_SEAT.width + 2, CHAIR_SEAT.height + 2, OUTLINE],
    [CHAIR_SEAT.x, CHAIR_SEAT.y, CHAIR_SEAT.width, CHAIR_SEAT.height, CHAIR_STRIPES[0]],
    [CHAIR_SEAT.x, CHAIR_SEAT.y + 1, CHAIR_SEAT.width, 1, CHAIR_STRIPES[1]],
  ];
}

const ROCK_WIDTH = 76;
const ROCK_HEIGHT = 40;
const ROCK_OUTLINE = '#4a4048';
const ROCK_BODY = '#8f8486';
const ROCK_LIGHT = '#bcb2b8';
const ROCK_SHADE = '#6f6568';
const ROCK_ALGAE = '#5f9a5a';
const ROCK_BLOBS = [
  { x: 22, y: 24, radiusX: 20, radiusY: 14 },
  { x: 48, y: 22, radiusX: 24, radiusY: 16 },
  { x: 62, y: 28, radiusX: 11, radiusY: 10 },
];
const BARNACLES = [
  [14, 30],
  [34, 33],
  [52, 31],
  [64, 34],
];
const CRACKS = [
  [28, 14, 1, 6],
  [29, 20, 1, 4],
  [48, 10, 1, 7],
  [49, 17, 1, 5],
];
const ALGAE_PATCHES = [
  [6, 32, 8, 2],
  [30, 35, 10, 2],
  [56, 34, 9, 2],
];

function rockRects() {
  const outlines = ROCK_BLOBS.flatMap((blob) => ellipseRects(blob.x, blob.y, blob.radiusX + 1, blob.radiusY + 1, ROCK_OUTLINE));
  const bodies = ROCK_BLOBS.flatMap((blob) => ellipseRects(blob.x, blob.y, blob.radiusX, blob.radiusY, ROCK_BODY));
  const lights = ROCK_BLOBS.flatMap((blob) => ellipseRects(blob.x - 3, blob.y - blob.radiusY / 2, blob.radiusX / 2, 2, ROCK_LIGHT));
  const shades = ROCK_BLOBS.flatMap((blob) => ellipseRects(blob.x, blob.y + blob.radiusY - 3, blob.radiusX - 4, 2, ROCK_SHADE));
  const barnacles = BARNACLES.map(([x, y]) => [x, y, 2, 1, ROCK_LIGHT]);
  const cracks = CRACKS.map(([x, y, width, height]) => [x, y, width, height, ROCK_SHADE]);
  const algae = ALGAE_PATCHES.map(([x, y, width, height]) => [x, y, width, height, ROCK_ALGAE]);
  return [...outlines, ...bodies, ...lights, ...shades, ...cracks, ...barnacles, ...algae];
}

export const BEACH_SPRITES = {
  beachUmbrellaRed: umbrellaSprite('#e8433a'),
  beachUmbrellaBlue: umbrellaSprite('#2f86d8'),
  beachUmbrellaYellow: umbrellaSprite('#f2b632'),
  beachTowel: { width: TOWEL_WIDTH, height: TOWEL_HEIGHT, rects: towelRects() },
  beachChair: { width: CHAIR_WIDTH, height: CHAIR_HEIGHT, rects: chairRects() },
  beachRock: { width: ROCK_WIDTH, height: ROCK_HEIGHT, rects: rockRects() },
};
