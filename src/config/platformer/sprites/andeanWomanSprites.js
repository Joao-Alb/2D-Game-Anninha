import { ANDEAN_COLORS } from './andeanPalette.js';
import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#2a1a2e';
const SKIN = '#c98b5f';
const MOUTH = '#7a3a2a';
const HAT_CREAM = '#f2ead8';
const HAT_BAND = ANDEAN_COLORS.red;
const BRAID = '#1d1520';
const RIBBON = '#d02a82';
const CARDIGAN = ANDEAN_COLORS.turquoise;
const SKIRT_TOP = '#c2287a';
const SKIRT_HEM_COLORS = [ANDEAN_COLORS.ochre, ANDEAN_COLORS.turquoise, ANDEAN_COLORS.red];
const SHOE = '#4a3020';
const BOTTLE = '#4fa86a';
const BOTTLE_CAP = '#6b4a2a';
const EYE = '#1d1520';
const MANTA_COLORS = [ANDEAN_COLORS.red, ANDEAN_COLORS.ochre, '#d02a82', ANDEAN_COLORS.turquoise];

const WOMAN_WIDTH = 26;
const WOMAN_HEIGHT = 30;
const MANTA = { x: 0, y: 13, width: 10, height: 12, stripeHeight: 2 };
const MANTA_KNOT = [7, 11, 4, 3, ANDEAN_COLORS.ochre];
const SKIRT_TOP_Y = 19;
const SKIRT_ROW_INSETS = [7, 6, 6, 5, 4, 3, 2, 1];
const SKIRT_CENTER_X = 13;
const SKIRT_HALF_WIDTH = 11;
const SKIRT_HEM_FIRST_ROW = 4;
const FOOT_TOP = 27;
const FOOT_WIDTH = 4;
const FOOT_HEIGHT = 2;
const FEET = { backX: 8, frontX: 15 };
const LIFTED_FOOT_DROP = 1;
const TORSO = { x: 9, y: 13, width: 10, height: 7 };
const FRONT_ARM = { x: 18, y: 15, width: 3, height: 5 };
const BOTTLE_RECT = { x: 20, y: 15, width: 4, height: 5 };
const BOTTLE_CAP_RECT = { x: 21, y: 13, width: 2, height: 2 };
const HEAD = { centerX: 14, centerY: 9, radiusX: 5, radiusY: 5 };
const MOUTH_RECT = [13, 12, 2, 1, MOUTH];
const EYE_RECTS = [
  [13, 9, 1, 2, EYE],
  [17, 9, 1, 2, EYE],
];
const BRAID_RECTS = [
  [7, 9, 3, 9, BRAID],
  [18, 9, 3, 9, BRAID],
  [7, 17, 3, 1, RIBBON],
  [18, 17, 3, 1, RIBBON],
];
const HAT_BRIM = { centerX: 14, centerY: 5, radiusX: 10, radiusY: 2 };
const HAT_CROWN = { x: 9, y: 0, width: 10, height: 5 };
const HAT_BAND_RECT = [9, 3, 10, 1, HAT_BAND];

function mantaRects() {
  const stripes = Array.from({ length: MANTA.height / MANTA.stripeHeight }, (_, index) => [
    MANTA.x + 1,
    MANTA.y + 1 + index * MANTA.stripeHeight,
    MANTA.width - 2,
    MANTA.stripeHeight,
    MANTA_COLORS[index % MANTA_COLORS.length],
  ]);
  return [[MANTA.x, MANTA.y, MANTA.width, MANTA.height + 2, OUTLINE], ...stripes, MANTA_KNOT];
}

function skirtRowColor(rowIndex) {
  if (rowIndex < SKIRT_HEM_FIRST_ROW) {
    return SKIRT_TOP;
  }
  return SKIRT_HEM_COLORS[Math.min(rowIndex - SKIRT_HEM_FIRST_ROW, SKIRT_HEM_COLORS.length - 1)];
}

function skirtRects(sway) {
  return SKIRT_ROW_INSETS.flatMap((inset, rowIndex) => {
    const y = SKIRT_TOP_Y + rowIndex;
    const left = SKIRT_CENTER_X - SKIRT_HALF_WIDTH + inset - 1 + sway;
    const width = (SKIRT_HALF_WIDTH - inset + 1) * 2;
    return [
      [left, y, width, 1, OUTLINE],
      [left + 1, y, width - 2, 1, skirtRowColor(rowIndex)],
    ];
  });
}

function footRects(x, lift) {
  const top = FOOT_TOP - lift;
  return [
    [x - 1, top, FOOT_WIDTH + 2, FOOT_HEIGHT + LIFTED_FOOT_DROP, OUTLINE],
    [x, top, FOOT_WIDTH, FOOT_HEIGHT, SHOE],
  ];
}

function headRects() {
  const { centerX, centerY, radiusX, radiusY } = HEAD;
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, SKIN),
    MOUTH_RECT,
    ...EYE_RECTS,
  ];
}

function hatRects() {
  const { centerX, centerY, radiusX, radiusY } = HAT_BRIM;
  return [
    [HAT_CROWN.x - 1, HAT_CROWN.y, HAT_CROWN.width + 2, HAT_CROWN.height, OUTLINE],
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    [HAT_CROWN.x, HAT_CROWN.y + 1, HAT_CROWN.width, HAT_CROWN.height, HAT_CREAM],
    ...ellipseRects(centerX, centerY, radiusX, radiusY, HAT_CREAM),
    HAT_BAND_RECT,
  ];
}

function torsoRects() {
  return [
    [TORSO.x - 1, TORSO.y, TORSO.width + 2, TORSO.height, OUTLINE],
    [TORSO.x, TORSO.y, TORSO.width, TORSO.height, CARDIGAN],
    [FRONT_ARM.x - 1, FRONT_ARM.y - 1, FRONT_ARM.width + 2, FRONT_ARM.height + 2, OUTLINE],
    [FRONT_ARM.x, FRONT_ARM.y, FRONT_ARM.width, FRONT_ARM.height, SKIN],
    [BOTTLE_RECT.x - 1, BOTTLE_RECT.y - 1, BOTTLE_RECT.width + 2, BOTTLE_RECT.height + 2, OUTLINE],
    [BOTTLE_RECT.x, BOTTLE_RECT.y, BOTTLE_RECT.width, BOTTLE_RECT.height, BOTTLE],
    [BOTTLE_CAP_RECT.x, BOTTLE_CAP_RECT.y, BOTTLE_CAP_RECT.width, BOTTLE_CAP_RECT.height, BOTTLE_CAP],
  ];
}

function buildWomanRects({ backFootLift, frontFootLift, sway }) {
  return [
    ...mantaRects(),
    ...footRects(FEET.backX, backFootLift),
    ...footRects(FEET.frontX, frontFootLift),
    ...skirtRects(sway),
    ...BRAID_RECTS,
    ...torsoRects(),
    ...headRects(),
    ...hatRects(),
  ];
}

const STEP_A_POSE = { backFootLift: 1, frontFootLift: 0, sway: 0 };
const STEP_B_POSE = { backFootLift: 0, frontFootLift: 1, sway: 1 };

export const ANDEAN_WOMAN_SPRITES = {
  andeanWomanStepA: { width: WOMAN_WIDTH, height: WOMAN_HEIGHT, rects: buildWomanRects(STEP_A_POSE) },
  andeanWomanStepB: { width: WOMAN_WIDTH, height: WOMAN_HEIGHT, rects: buildWomanRects(STEP_B_POSE) },
};
