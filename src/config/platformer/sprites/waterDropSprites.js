const DROP_WIDTH = 7;
const DROP_HEIGHT = 5;
const DROP_EDGE = '#3f9ee0';
const DROP_BODY = '#aee2fb';
const DROP_SHINE = '#ffffff';

const DROP_RECTS = [
  [1, 0, 3, 1, DROP_EDGE],
  [0, 1, 5, 3, DROP_EDGE],
  [5, 2, 2, 1, DROP_EDGE],
  [1, 4, 3, 1, DROP_EDGE],
  [1, 1, 3, 1, DROP_BODY],
  [1, 2, 4, 1, DROP_BODY],
  [1, 3, 3, 1, DROP_BODY],
  [1, 1, 1, 1, DROP_SHINE],
];

export const WATER_DROP_SPRITES = {
  waterDrop: { width: DROP_WIDTH, height: DROP_HEIGHT, rects: DROP_RECTS },
};
