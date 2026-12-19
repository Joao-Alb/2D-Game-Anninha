const TRUNK = '#9a6a3a';
const TRUNK_LIGHT = '#bc8850';
const TRUNK_RING = '#6f4a28';
const TRUNK_OUTLINE = '#3a2418';
const FROND_DARK = '#2a7a3a';
const FROND_LIGHT = '#4fb04a';
const FROND_TIP = '#7fd060';
const COCONUT = '#6b4a2a';
const COCONUT_LIGHT = '#8f6a40';

const TRUNK_BASE_WIDTH = 6;
const TRUNK_TOP_WIDTH = 4;
const TRUNK_RING_SPACING = 5;
const TRUNK_LEAN_EXPONENT = 1.7;
const FROND_STEP_PIXELS = 2;
const FROND_PIECE = { width: 5, baseHeight: 5, tipHeight: 3 };
const FROND_HIGHLIGHT = { inset: 1, width: 3, height: 1 };
const COCONUT_SIZE = 3;

const FRONDS = [
  { dx: -30, rise: 4, droop: 26 },
  { dx: -26, rise: 18, droop: 20 },
  { dx: -12, rise: 28, droop: 14 },
  { dx: 6, rise: 28, droop: 24 },
  { dx: 16, rise: 26, droop: 16 },
  { dx: 28, rise: 14, droop: 22 },
  { dx: 30, rise: 2, droop: 28 },
];

function trunkCenterX(shape, rowFromBottom) {
  const progress = rowFromBottom / shape.trunkHeight;
  return shape.baseX + Math.round(shape.lean * progress ** TRUNK_LEAN_EXPONENT);
}

function trunkWidth(shape, rowFromBottom) {
  const progress = rowFromBottom / shape.trunkHeight;
  return Math.round(TRUNK_BASE_WIDTH + (TRUNK_TOP_WIDTH - TRUNK_BASE_WIDTH) * progress);
}

function trunkRows(shape) {
  return Array.from({ length: shape.trunkHeight }, (_, rowFromBottom) => ({
    y: shape.height - 1 - rowFromBottom,
    centerX: trunkCenterX(shape, rowFromBottom),
    width: trunkWidth(shape, rowFromBottom),
    isRing: rowFromBottom % TRUNK_RING_SPACING === 0,
  }));
}

function trunkRects(shape) {
  const rows = trunkRows(shape);
  const outlines = rows.map(({ y, centerX, width }) => [centerX - Math.floor(width / 2) - 1, y, width + 2, 1, TRUNK_OUTLINE]);
  const fills = rows.map(({ y, centerX, width, isRing }) => [
    centerX - Math.floor(width / 2),
    y,
    width,
    1,
    isRing ? TRUNK_RING : TRUNK,
  ]);
  const lights = rows.filter((row) => !row.isRing).map(({ y, centerX, width }) => [centerX - Math.floor(width / 2), y, 1, 1, TRUNK_LIGHT]);
  return [...outlines, ...fills, ...lights];
}

function frondRects(crown, frond, scale) {
  const dx = Math.round(frond.dx * scale);
  const rise = Math.round(frond.rise * scale);
  const droop = Math.round(frond.droop * scale);
  const longestSide = Math.max(Math.abs(dx), Math.abs(droop - rise));
  const stepCount = Math.max(1, Math.ceil(longestSide / FROND_STEP_PIXELS));
  return Array.from({ length: stepCount + 1 }, (_, step) => {
    const progress = step / stepCount;
    const x = crown.x + Math.round(dx * progress) - Math.floor(FROND_PIECE.width / 2);
    const y = crown.y + Math.round(-rise * progress + droop * progress * progress);
    const height = Math.round(FROND_PIECE.baseHeight + (FROND_PIECE.tipHeight - FROND_PIECE.baseHeight) * progress);
    const light = step === stepCount ? FROND_TIP : FROND_LIGHT;
    return [
      [x, y, FROND_PIECE.width, height, FROND_DARK],
      [x + FROND_HIGHLIGHT.inset, y, FROND_HIGHLIGHT.width, FROND_HIGHLIGHT.height, light],
    ];
  }).flat();
}

function coconutRects(crown) {
  return [
    [crown.x - COCONUT_SIZE, crown.y + 2, COCONUT_SIZE, COCONUT_SIZE, COCONUT],
    [crown.x, crown.y + 3, COCONUT_SIZE, COCONUT_SIZE, COCONUT],
    [crown.x - COCONUT_SIZE, crown.y + 2, 1, 1, COCONUT_LIGHT],
    [crown.x, crown.y + 3, 1, 1, COCONUT_LIGHT],
  ];
}

function palmSprite(shape, scale) {
  const crown = { x: trunkCenterX(shape, shape.trunkHeight), y: shape.height - shape.trunkHeight };
  return {
    width: shape.width,
    height: shape.height,
    rects: [...trunkRects(shape), ...FRONDS.flatMap((frond) => frondRects(crown, frond, scale)), ...coconutRects(crown)],
  };
}

const TALL_PALM = { width: 70, height: 108, baseX: 26, lean: 10, trunkHeight: 70 };
const SHORT_PALM = { width: 60, height: 80, baseX: 22, lean: 8, trunkHeight: 52 };
const SHORT_PALM_SCALE = 0.8;
const TALL_PALM_SCALE = 1;

export const PALM_SPRITES = {
  coconutPalmTall: palmSprite(TALL_PALM, TALL_PALM_SCALE),
  coconutPalmShort: palmSprite(SHORT_PALM, SHORT_PALM_SCALE),
};
