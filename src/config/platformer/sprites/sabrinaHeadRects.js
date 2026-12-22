import { ellipseRects } from './shapeRects.js';

export const OUTLINE = '#2a1a2e';
export const SKIN = '#f6d4b8';
export const SKIN_SHADE = '#d9a98a';
const HAIR = '#f2d06b';
const HAIR_SHADE = '#d8a93f';
const HAIR_LIGHT = '#fff0a8';
const EYE = '#2a1620';
const BLUSH = '#f08aa0';
const LIPS = '#e0457a';

const HEAD = { centerX: 14, centerY: 9, radiusX: 5, radiusY: 6 };

export const HAIR_BACK_RECTS = [
  [7, 1, 14, 1, HAIR],
  [6, 2, 16, 5, HAIR],
  [4, 5, 5, 9, HAIR],
  [3, 12, 6, 8, HAIR],
  [4, 19, 5, 5, HAIR],
  [19, 5, 4, 8, HAIR],
  [4, 8, 1, 10, HAIR_SHADE],
  [6, 14, 1, 8, HAIR_SHADE],
  [3, 15, 1, 4, HAIR_SHADE],
  [21, 6, 1, 5, HAIR_SHADE],
  [9, 2, 6, 1, HAIR_LIGHT],
  [5, 7, 1, 3, HAIR_LIGHT],
];

const BANGS_RECTS = [
  [12, 2, 4, 2, HAIR],
  [8, 3, 5, 3, HAIR],
  [8, 6, 4, 3, HAIR],
  [8, 9, 2, 3, HAIR],
  [15, 3, 5, 3, HAIR],
  [16, 6, 4, 2, HAIR],
  [18, 8, 2, 3, HAIR],
  [9, 3, 3, 1, HAIR_LIGHT],
  [16, 3, 3, 1, HAIR_LIGHT],
];

const FACE_RECTS = [
  [11, 9, 2, 2, EYE],
  [16, 9, 2, 2, EYE],
  [14, 11, 1, 1, SKIN_SHADE],
  [10, 12, 2, 1, BLUSH],
  [17, 12, 2, 1, BLUSH],
  [13, 13, 3, 1, LIPS],
];

export function headRects() {
  const { centerX, centerY, radiusX, radiusY } = HEAD;
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, SKIN),
    ...BANGS_RECTS,
    ...FACE_RECTS,
  ];
}
