import { ANDEAN_COLORS } from './andeanPalette.js';
import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#4a3326';
const DARK = '#3a2a22';
const EYE_SHINE = '#ffffff';
const BLANKET_COLORS = [ANDEAN_COLORS.red, ANDEAN_COLORS.ochre, ANDEAN_COLORS.turquoise, ANDEAN_COLORS.lavender];
const CREAM_WOOL = { wool: '#f3e8d2', shade: '#d9c6a3' };
const BROWN_WOOL = { wool: '#a8744a', shade: '#855830' };

const ALPACA_WIDTH = 34;
const ALPACA_HEIGHT = 36;
const LEG_TOP = 28;
const LEG_HEIGHT = 8;
const HOOF_HEIGHT = 2;
const LEG_WIDTH = 4;
const LEG_XS = [8, 12, 22, 26];
const BODY = { centerX: 17, centerY: 23, radiusX: 13, radiusY: 8 };
const NECK = { x: 22, y: 9, width: 7, height: 14 };
const HEAD = { centerX: 27, centerY: 9, radiusX: 5, radiusY: 4 };
const EAR_XS = [24, 28];
const EAR_TOP = 1;
const EAR_HEIGHT = 5;
const EAR_WIDTH = 2;
const NOSE = [31, 9, 2, 2, DARK];
const EYE = [28, 7, 1, 1, DARK];
const EYE_GLINT = [28, 7, 1, 1, EYE_SHINE];
const TAIL = [2, 17, 4, 4];
const BLANKET = { x: 11, y: 15, width: 12, height: 8, stripeHeight: 2 };

function legRects(x, colors) {
  return [
    [x - 1, LEG_TOP - 1, LEG_WIDTH + 2, LEG_HEIGHT + 1, OUTLINE],
    [x, LEG_TOP, LEG_WIDTH, LEG_HEIGHT - HOOF_HEIGHT, colors.shade],
    [x, ALPACA_HEIGHT - HOOF_HEIGHT, LEG_WIDTH, HOOF_HEIGHT, DARK],
  ];
}

function earRects(x, colors) {
  return [
    [x - 1, EAR_TOP - 1, EAR_WIDTH + 2, EAR_HEIGHT + 1, OUTLINE],
    [x, EAR_TOP, EAR_WIDTH, EAR_HEIGHT, colors.shade],
  ];
}

function blanketRects() {
  return Array.from({ length: BLANKET.height / BLANKET.stripeHeight }, (_, index) => [
    BLANKET.x,
    BLANKET.y + index * BLANKET.stripeHeight,
    BLANKET.width,
    BLANKET.stripeHeight,
    BLANKET_COLORS[index % BLANKET_COLORS.length],
  ]);
}

function buildAlpacaRects(colors) {
  const { centerX, centerY, radiusX, radiusY } = BODY;
  return [
    ...LEG_XS.flatMap((x) => legRects(x, colors)),
    [TAIL[0] - 1, TAIL[1] - 1, TAIL[2] + 2, TAIL[3] + 2, OUTLINE],
    [...TAIL, colors.shade],
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, colors.wool),
    [NECK.x - 1, NECK.y, NECK.width + 2, NECK.height, OUTLINE],
    [NECK.x, NECK.y, NECK.width, NECK.height, colors.wool],
    ...EAR_XS.flatMap((x) => earRects(x, colors)),
    ...ellipseRects(HEAD.centerX, HEAD.centerY, HEAD.radiusX + 1, HEAD.radiusY + 1, OUTLINE),
    ...ellipseRects(HEAD.centerX, HEAD.centerY, HEAD.radiusX, HEAD.radiusY, colors.wool),
    NOSE,
    EYE,
    EYE_GLINT,
    ...blanketRects(),
  ];
}

export const ALPACA_SPRITES = {
  alpacaCream: { width: ALPACA_WIDTH, height: ALPACA_HEIGHT, rects: buildAlpacaRects(CREAM_WOOL) },
  alpacaBrown: { width: ALPACA_WIDTH, height: ALPACA_HEIGHT, rects: buildAlpacaRects(BROWN_WOOL) },
};
