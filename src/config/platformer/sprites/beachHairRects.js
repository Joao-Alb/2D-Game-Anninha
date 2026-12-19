export const DUDA_HAIR = { color: '#4a2a1c', shine: '#6e4430', longBack: true };
export const REINALDO_HAIR = { color: '#1d1520', shine: '#3d2f45', longBack: false };
export const RODRIGO_HAIR = { color: '#3b2a1e', shine: '#5e4533', longBack: false };

const CAP_RECTS = [
  [7, 2, 8, 1],
  [5, 3, 12, 3],
  [5, 6, 3, 3],
];
const SHINE_RECT = [8, 3, 4, 1];
const FRINGE_RECT = [13, 6, 3, 1];
const LONG_BACK_RECTS = [
  [3, 4, 4, 9],
  [3, 13, 4, 6],
  [4, 19, 3, 1],
];
const SHORT_BACK_RECTS = [[5, 6, 3, 3]];

export function hairBackRects(hair) {
  const backRects = hair.longBack ? LONG_BACK_RECTS : SHORT_BACK_RECTS;
  return backRects.map(([x, y, width, height]) => [x, y, width, height, hair.color]);
}

export function hairFrontRects(hair) {
  return [
    ...CAP_RECTS.map(([x, y, width, height]) => [x, y, width, height, hair.color]),
    [...FRINGE_RECT, hair.color],
    [...SHINE_RECT, hair.shine],
  ];
}
