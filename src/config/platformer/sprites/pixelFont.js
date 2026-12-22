export const FONT_COLUMNS = 5;
export const FONT_ROWS = 7;
const FILLED_MARK = '#';
const EMPTY_ROW = '.....';

const GLYPHS = {
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  J: ['....#', '....#', '....#', '....#', '#...#', '#...#', '.###.'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  m: [EMPTY_ROW, EMPTY_ROW, '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
};

export function glyphRects(character, x, y, pixel, color) {
  const rects = [];
  GLYPHS[character].forEach((glyphRow, rowIndex) => {
    [...glyphRow].forEach((mark, columnIndex) => {
      if (mark === FILLED_MARK) {
        rects.push([x + columnIndex * pixel, y + rowIndex * pixel, pixel, pixel, color]);
      }
    });
  });
  return rects;
}

export function getGlyphSlot(pixel) {
  return (FONT_COLUMNS + 1) * pixel;
}

export function getTextWidth(text, pixel) {
  return text.length * getGlyphSlot(pixel) - pixel;
}
