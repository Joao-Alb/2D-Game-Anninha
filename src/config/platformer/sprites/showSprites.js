const WALL = '#2a2050';
const WALL_LIGHT = '#3a2d6a';
const WALL_DARK = '#1a1436';
const TRIM = '#0f0b24';
const PINK = '#ff4fd8';
const PINK_LIGHT = '#ffb0ee';
const PURPLE = '#a85bff';
const CYAN = '#4fe8ff';
const BULB = '#ffe6a0';

const VENUE_WIDTH = 252;
const VENUE_HEIGHT = 126;
const MARQUEE_X = 30;
const MARQUEE_Y = 14;
const MARQUEE_WIDTH = 192;
const MARQUEE_HEIGHT = 36;
const MARQUEE_BORDER = 3;
const MARQUEE_BULB_STEP = 12;
const MARQUEE_TEXT = 'DOJA CAT';
const LETTER_PIXEL = 3;
const LETTER_COLUMNS = 5;
const LETTER_WIDTH = LETTER_COLUMNS * LETTER_PIXEL;
const LETTER_SLOT = LETTER_WIDTH + LETTER_PIXEL;
const LETTER_TOP = 22;
const MARQUEE_TEXT_WIDTH = MARQUEE_TEXT.length * LETTER_SLOT - LETTER_PIXEL;
const LETTER_START_X = MARQUEE_X + Math.round((MARQUEE_WIDTH - MARQUEE_TEXT_WIDTH) / 2);

const LETTER_GLYPHS = {
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  J: ['....#', '....#', '....#', '....#', '#...#', '#...#', '.###.'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
};

function bulbRow(startX, y, step, count) {
  return Array.from({ length: count }, (_, index) => [startX + index * step, y, 3, 2, BULB]);
}

function glyphRects(letter, x, color) {
  const rects = [];
  LETTER_GLYPHS[letter].forEach((glyphRow, rowIndex) => {
    [...glyphRow].forEach((mark, columnIndex) => {
      if (mark === '#') {
        rects.push([x + columnIndex * LETTER_PIXEL, LETTER_TOP + rowIndex * LETTER_PIXEL, LETTER_PIXEL, LETTER_PIXEL, color]);
      }
    });
  });
  return rects;
}

function marqueeTextRects() {
  return [...MARQUEE_TEXT].flatMap((letter, index) => {
    if (letter === ' ') {
      return [];
    }
    const color = index % 2 === 0 ? PINK_LIGHT : CYAN;
    return glyphRects(letter, LETTER_START_X + index * LETTER_SLOT, color);
  });
}

const VENUE_RECTS = [
  [0, 0, VENUE_WIDTH, VENUE_HEIGHT, WALL],
  [0, 0, VENUE_WIDTH, 6, WALL_DARK],
  [0, 6, VENUE_WIDTH, 2, PURPLE],
  [0, 8, 8, 118, WALL_DARK],
  [244, 8, 8, 118, WALL_DARK],
  [8, 8, 2, 118, WALL_LIGHT],
  [242, 8, 2, 118, WALL_LIGHT],
  [9, 10, 2, 116, PINK],
  [241, 10, 2, 116, PINK],
  [MARQUEE_X, MARQUEE_Y, MARQUEE_WIDTH, MARQUEE_HEIGHT, PINK],
  [
    MARQUEE_X + MARQUEE_BORDER,
    MARQUEE_Y + MARQUEE_BORDER,
    MARQUEE_WIDTH - MARQUEE_BORDER * 2,
    MARQUEE_HEIGHT - MARQUEE_BORDER * 2,
    TRIM,
  ],
  ...bulbRow(MARQUEE_X + 6, MARQUEE_Y, MARQUEE_BULB_STEP, 16),
  ...bulbRow(MARQUEE_X + 6, MARQUEE_Y + MARQUEE_HEIGHT - 2, MARQUEE_BULB_STEP, 16),
  ...marqueeTextRects(),
];

function mirrorEarX(x) {
  return 40 - x - 2;
}

function earRects(mirror) {
  const rects = [];
  for (let row = 0; row <= 10; row += 1) {
    const slant = Math.round((10 - row) * 0.6);
    rects.push([2 + slant, row, 2, 1, PINK]);
    rects.push([14 - slant, row, 2, 1, PINK]);
  }
  return mirror ? rects.map(([x, y, width, height, color]) => [mirrorEarX(x), y, width, height, color]) : rects;
}

const NEON_CAT_RECTS = [
  ...earRects(false),
  ...earRects(true),
  [16, 10, 8, 2, PINK],
  [2, 12, 2, 14, PINK],
  [36, 12, 2, 14, PINK],
  [4, 26, 32, 2, PINK],
  [11, 16, 4, 5, PINK_LIGHT],
  [25, 16, 4, 5, PINK_LIGHT],
  [18, 21, 4, 2, PINK_LIGHT],
  [16, 24, 3, 1, PINK_LIGHT],
  [21, 24, 3, 1, PINK_LIGHT],
];

export const SHOW_SPRITES = {
  showVenue: { width: VENUE_WIDTH, height: VENUE_HEIGHT, rects: VENUE_RECTS },
  neonCatSign: { width: 40, height: 28, rects: NEON_CAT_RECTS },
};
