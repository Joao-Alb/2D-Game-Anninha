import { ANDEAN_COLORS, RAINBOW_BANDS } from './andeanPalette.js';
import { ellipseRects, bandedEllipseRects } from './shapeRects.js';

const EYE_WHITE = '#ffffff';
const EYE_GLOW = '#fff27a';
const TONGUE = '#ff3b5c';
const FANG = '#ffffff';
const NOSTRIL = ANDEAN_COLORS.outline;

const BODY_SIZE = 32;
const BODY_RADIUS = BODY_SIZE / 2;

const HEAD_WIDTH = 48;
const HEAD_HEIGHT = 34;
const HEAD_TOP = 7;
const HEAD_BAND_HEIGHT = 24;
const SKULL = { centerX: 13, centerY: 19, radiusX: 12, radiusY: 12 };
const SNOUT = { centerX: 26, centerY: 22, radiusX: 14, radiusY: 7 };
const OUTLINE_GROWTH = 1;

const BODY_BANDS = { colors: RAINBOW_BANDS, top: 0, height: BODY_SIZE };
const HEAD_BANDS = { colors: RAINBOW_BANDS, top: HEAD_TOP, height: HEAD_BAND_HEIGHT };

function outlineOf({ centerX, centerY, radiusX, radiusY }) {
  return ellipseRects(centerX, centerY, radiusX + OUTLINE_GROWTH, radiusY + OUTLINE_GROWTH, ANDEAN_COLORS.outline);
}

function fillOf({ centerX, centerY, radiusX, radiusY }) {
  return bandedEllipseRects(centerX, centerY, radiusX, radiusY, HEAD_BANDS);
}

function hornRects(x) {
  return [
    [x + 2, 0, 1, 1, ANDEAN_COLORS.outline],
    [x + 1, 1, 3, 1, ANDEAN_COLORS.outline],
    [x + 2, 1, 1, 1, ANDEAN_COLORS.ochre],
    [x, 2, 5, 6, ANDEAN_COLORS.outline],
    [x + 1, 2, 3, 6, ANDEAN_COLORS.ochre],
  ];
}

const EYE_RECTS = [
  [16, 13, 9, 6, ANDEAN_COLORS.outline],
  [17, 14, 7, 4, EYE_GLOW],
  [20, 14, 2, 4, ANDEAN_COLORS.outline],
  [17, 14, 2, 1, EYE_WHITE],
  [15, 11, 4, 2, ANDEAN_COLORS.outline],
  [19, 12, 3, 2, ANDEAN_COLORS.outline],
  [22, 13, 3, 1, ANDEAN_COLORS.outline],
];

const MOUTH_RECTS = [
  [20, 26, 21, 1, ANDEAN_COLORS.outline],
  [35, 27, 2, 4, FANG],
  [27, 27, 2, 3, FANG],
  [36, 31, 1, 1, FANG],
  [40, 26, 3, 2, TONGUE],
  [43, 24, 3, 2, TONGUE],
  [43, 28, 3, 2, TONGUE],
  [46, 23, 1, 1, TONGUE],
  [46, 30, 1, 1, TONGUE],
  [36, 20, 2, 2, NOSTRIL],
];

const HEAD_RECTS = [
  ...hornRects(6),
  ...hornRects(14),
  ...outlineOf(SKULL),
  ...outlineOf(SNOUT),
  ...fillOf(SKULL),
  ...fillOf(SNOUT),
  ...EYE_RECTS,
  ...MOUTH_RECTS,
];

const BODY_RECTS = [
  ...ellipseRects(BODY_RADIUS, BODY_RADIUS, BODY_RADIUS, BODY_RADIUS, ANDEAN_COLORS.outline),
  ...bandedEllipseRects(BODY_RADIUS, BODY_RADIUS, BODY_RADIUS - OUTLINE_GROWTH, BODY_RADIUS - OUTLINE_GROWTH, BODY_BANDS),
];

export const AMARU_SPRITES = {
  amaruHead: { width: HEAD_WIDTH, height: HEAD_HEIGHT, rects: HEAD_RECTS },
  amaruBody: { width: BODY_SIZE, height: BODY_SIZE, rects: BODY_RECTS },
};
