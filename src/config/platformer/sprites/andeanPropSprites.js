import { ANDEAN_COLORS } from './andeanPalette.js';
import { glyphRects, getGlyphSlot, getTextWidth } from './pixelFont.js';

const OUTLINE = '#3a2a30';
const STONE_COLORS = ['#8a8f99', '#a1a6ae', '#7d828c', '#b3b8c0', '#959aa4', '#c4c8ce'];
const STONES = [
  { x: 1, y: 27, width: 22, height: 6 },
  { x: 4, y: 21, width: 16, height: 6 },
  { x: 6, y: 15, width: 12, height: 6 },
  { x: 8, y: 10, width: 8, height: 5 },
  { x: 10, y: 5, width: 5, height: 5 },
  { x: 11, y: 2, width: 3, height: 3 },
];
const CAIRN_WIDTH = 28;
const CAIRN_HEIGHT = 34;
const FLAG_POLE = [20, 12, 1, 15, '#6b4a2a'];
const FLAG_CLOTH = [21, 12, 5, 4, ANDEAN_COLORS.red];
const FLAG_STRIPE = [21, 14, 5, 1, ANDEAN_COLORS.ochre];

function stoneRects(stone, index) {
  return [
    [stone.x - 1, stone.y - 1, stone.width + 2, stone.height + 2, OUTLINE],
    [stone.x, stone.y, stone.width, stone.height, STONE_COLORS[index % STONE_COLORS.length]],
  ];
}

const SIGN_WIDTH = 72;
const SIGN_HEIGHT = 56;
const SIGN_WOOD = '#b07a48';
const SIGN_WOOD_DARK = '#6a4429';
const SIGN_BOARD = { x: 2, y: 2, width: 68, height: 32 };
const SIGN_BORDER = 2;
const SIGN_POST_WIDTH = 5;
const SIGN_POST_XS = [10, 57];
const SIGN_POST_TOP = 34;
const SIGN_LETTER_PIXEL = 1;
const SIGN_LETTER_COLOR = '#fff6dc';
const SIGN_SPACE = ' ';
const SIGN_TITLE = 'VINICUNCA';
const SIGN_ALTITUDE = '5200 m';
const SIGN_TITLE_Y = 7;
const SIGN_ALTITUDE_Y = 19;

function centeredTextRects(text, y) {
  const startX = SIGN_BOARD.x + Math.round((SIGN_BOARD.width - getTextWidth(text, SIGN_LETTER_PIXEL)) / 2);
  return [...text].flatMap((character, index) => {
    if (character === SIGN_SPACE) {
      return [];
    }
    const x = startX + index * getGlyphSlot(SIGN_LETTER_PIXEL);
    return glyphRects(character, x, y, SIGN_LETTER_PIXEL, SIGN_LETTER_COLOR);
  });
}

function signPostRects(x) {
  return [
    [x - 1, SIGN_POST_TOP, SIGN_POST_WIDTH + 2, SIGN_HEIGHT - SIGN_POST_TOP, OUTLINE],
    [x, SIGN_POST_TOP, SIGN_POST_WIDTH, SIGN_HEIGHT - SIGN_POST_TOP, SIGN_WOOD_DARK],
  ];
}

const SIGN_RECTS = [
  ...SIGN_POST_XS.flatMap(signPostRects),
  [SIGN_BOARD.x - 1, SIGN_BOARD.y - 1, SIGN_BOARD.width + 2, SIGN_BOARD.height + 2, OUTLINE],
  [SIGN_BOARD.x, SIGN_BOARD.y, SIGN_BOARD.width, SIGN_BOARD.height, SIGN_WOOD_DARK],
  [
    SIGN_BOARD.x + SIGN_BORDER,
    SIGN_BOARD.y + SIGN_BORDER,
    SIGN_BOARD.width - SIGN_BORDER * 2,
    SIGN_BOARD.height - SIGN_BORDER * 2,
    SIGN_WOOD,
  ],
  ...centeredTextRects(SIGN_TITLE, SIGN_TITLE_Y),
  ...centeredTextRects(SIGN_ALTITUDE, SIGN_ALTITUDE_Y),
];

export const ANDEAN_PROP_SPRITES = {
  apacheta: {
    width: CAIRN_WIDTH,
    height: CAIRN_HEIGHT,
    rects: [FLAG_POLE, FLAG_CLOTH, FLAG_STRIPE, ...STONES.flatMap(stoneRects)],
  },
  summitSign: { width: SIGN_WIDTH, height: SIGN_HEIGHT, rects: SIGN_RECTS },
};
