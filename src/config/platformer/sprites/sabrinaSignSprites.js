import { glyphRects, getGlyphSlot } from './pixelFont.js';

const SIGN_PIXEL = 5;
const SIGN_PADDING = 8;
const SIGN_TEXT = 'SC';
const SIGN_GAP = 6;
const SIGN_PANEL = '#16161f';
const SIGN_PANEL_RIM = '#2b2b3a';
const BULB_RIM = '#8a8575';
const BULB_GLOW = '#fff7da';
const GLYPH_ROWS = 7;
const GLYPH_COLUMNS = 5;
const GLYPH_POSITIONS_ONLY_COLOR = BULB_RIM;
const PANEL_BORDER = 2;
const SIGN_LETTER_SLOT = getGlyphSlot(SIGN_PIXEL) - SIGN_PIXEL + SIGN_GAP;
const SIGN_TEXT_WIDTH = (SIGN_TEXT.length - 1) * SIGN_LETTER_SLOT + GLYPH_COLUMNS * SIGN_PIXEL;
const SIGN_WIDTH = SIGN_TEXT_WIDTH + SIGN_PADDING * 2;
const SIGN_HEIGHT = GLYPH_ROWS * SIGN_PIXEL + SIGN_PADDING * 2;

function bulbRects(x, y) {
  return [
    [x, y, SIGN_PIXEL, SIGN_PIXEL, BULB_RIM],
    [x + 1, y + 1, SIGN_PIXEL - 2, SIGN_PIXEL - 2, BULB_GLOW],
  ];
}

function getLetterBulbPositions(letter, x) {
  return glyphRects(letter, x, SIGN_PADDING, SIGN_PIXEL, GLYPH_POSITIONS_ONLY_COLOR).map(([bulbX, bulbY]) => [bulbX, bulbY]);
}

function signLetterRects(letter, index) {
  const x = SIGN_PADDING + index * SIGN_LETTER_SLOT;
  return getLetterBulbPositions(letter, x).flatMap(([bulbX, bulbY]) => bulbRects(bulbX, bulbY));
}

const SIGN_RECTS = [
  [0, 0, SIGN_WIDTH, SIGN_HEIGHT, SIGN_PANEL_RIM],
  [PANEL_BORDER, PANEL_BORDER, SIGN_WIDTH - PANEL_BORDER * 2, SIGN_HEIGHT - PANEL_BORDER * 2, SIGN_PANEL],
  ...[...SIGN_TEXT].flatMap(signLetterRects),
];

export const SABRINA_SIGN_SPRITES = {
  sabrinaSign: { width: SIGN_WIDTH, height: SIGN_HEIGHT, rects: SIGN_RECTS },
};
