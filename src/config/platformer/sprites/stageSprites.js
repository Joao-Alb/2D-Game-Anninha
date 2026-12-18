const TRIM = '#0f0b24';
const WALL_DARK = '#1a1436';
const WALL_LIGHT = '#3a2d6a';
const PINK = '#ff4fd8';
const PINK_LIGHT = '#ffb0ee';
const CYAN = '#4fe8ff';
const TRUSS = '#555a86';
const TRUSS_LIGHT = '#8f98ab';
const SPEAKER = '#232033';
const SPEAKER_CONE = '#3a3d57';
const SPEAKER_DUST_CAP = '#8f98ab';
const STAGE_TOP = '#8a5ad0';
const STAGE_FRONT = '#1a1436';
const SPARKLE = '#ffe6ff';

const STAGE_SPRITE_WIDTH = 252;
const STAGE_SPRITE_HEIGHT = 126;
const STAGE_FLOOR_Y = 106;
const STAGE_X = 14;
const STAGE_WIDTH = 224;
const STAGE_TRUSS_Y = 54;
const SCREEN_X = 66;
const SCREEN_Y = 58;
const SCREEN_WIDTH = 120;
const SCREEN_BAND_HEIGHT = 8;
const SCREEN_BANDS = ['#2a1560', '#3d1d7a', '#5a2494', '#7d2aa6', '#a32dab', '#c42fa8'];
const SCREEN_SPARKLES = [
  [74, 66],
  [88, 80],
  [102, 62],
  [150, 70],
  [166, 92],
  [178, 64],
  [80, 98],
  [172, 100],
];
const SPOTLIGHT_XS = [40, 84, 126, 168, 212];
const SPOTLIGHT_COLORS = [PINK, CYAN, PINK_LIGHT, CYAN, PINK];
const BEAM_ROW_HEIGHT = 2;
const BEAM_ROWS = 24;
const BEAM_TOP_HALF_WIDTH = 2;
const BEAM_GROWTH_PER_ROW = 0.45;
const BEAMS = [
  { x: 40, slant: 0.4, color: 'rgba(255, 79, 216, 0.16)' },
  { x: 84, slant: 0.15, color: 'rgba(79, 232, 255, 0.14)' },
  { x: 168, slant: -0.15, color: 'rgba(79, 232, 255, 0.14)' },
  { x: 212, slant: -0.4, color: 'rgba(255, 79, 216, 0.16)' },
];

function beamRects({ x, slant, color }) {
  return Array.from({ length: BEAM_ROWS }, (_, row) => {
    const halfWidth = Math.round(BEAM_TOP_HALF_WIDTH + row * BEAM_GROWTH_PER_ROW);
    const centerX = Math.round(x + row * BEAM_ROW_HEIGHT * slant);
    return [centerX - halfWidth, SCREEN_Y + row * BEAM_ROW_HEIGHT, halfWidth * 2, BEAM_ROW_HEIGHT, color];
  });
}

function screenBandRects() {
  return SCREEN_BANDS.map((color, index) => [
    SCREEN_X,
    SCREEN_Y + index * SCREEN_BAND_HEIGHT,
    SCREEN_WIDTH,
    SCREEN_BAND_HEIGHT,
    color,
  ]);
}

function spotlightRects(x, color) {
  return [
    [x - 5, STAGE_TRUSS_Y + 4, 10, 4, TRIM],
    [x - 3, STAGE_TRUSS_Y + 6, 6, 3, color],
  ];
}

function trussRects() {
  const diagonals = Array.from({ length: 28 }, (_, index) => [STAGE_X + 4 + index * 8, STAGE_TRUSS_Y + 1, 2, 2, TRUSS_LIGHT]);
  return [[STAGE_X, STAGE_TRUSS_Y, STAGE_WIDTH, 4, TRUSS], ...diagonals];
}

function speakerRects(x) {
  const cabinet = (y) => [
    [x, y, 26, 20, TRIM],
    [x + 2, y + 2, 22, 16, SPEAKER],
    [x + 5, y + 3, 16, 14, SPEAKER_CONE],
    [x + 11, y + 8, 4, 4, SPEAKER_DUST_CAP],
  ];
  return [...cabinet(STAGE_FLOOR_Y - 42), ...cabinet(STAGE_FLOOR_Y - 21)];
}

const STAGE_FLOOR_RECTS = [
  [STAGE_X, STAGE_FLOOR_Y, STAGE_WIDTH, 3, STAGE_TOP],
  [STAGE_X, STAGE_FLOOR_Y + 3, STAGE_WIDTH, 17, STAGE_FRONT],
  [STAGE_X, STAGE_FLOOR_Y + 9, STAGE_WIDTH, 2, PINK],
  [STAGE_X, STAGE_FLOOR_Y + 19, STAGE_WIDTH, 1, WALL_LIGHT],
];

const STAGE_RECTS = [
  [STAGE_X, STAGE_TRUSS_Y, STAGE_WIDTH, STAGE_FLOOR_Y - STAGE_TRUSS_Y, WALL_DARK],
  [SCREEN_X - 3, SCREEN_Y - 3, SCREEN_WIDTH + 6, SCREEN_BANDS.length * SCREEN_BAND_HEIGHT + 6, PINK],
  ...screenBandRects(),
  ...SCREEN_SPARKLES.map(([x, y]) => [x, y, 2, 2, SPARKLE]),
  ...trussRects(),
  ...SPOTLIGHT_XS.flatMap((x, index) => spotlightRects(x, SPOTLIGHT_COLORS[index])),
  ...BEAMS.flatMap(beamRects),
  ...speakerRects(STAGE_X + 8),
  ...speakerRects(STAGE_X + STAGE_WIDTH - 34),
  ...STAGE_FLOOR_RECTS,
];

export const STAGE_SPRITES = {
  showStage: { width: STAGE_SPRITE_WIDTH, height: STAGE_SPRITE_HEIGHT, rects: STAGE_RECTS },
};
