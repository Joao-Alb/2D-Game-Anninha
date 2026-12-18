const PEBBLE_WIDTH = 5;
const PEBBLE_HEIGHT = 4;
const PEBBLE_BODY = '#8d939e';
const PEBBLE_LIGHT = '#c9ced6';
const PEBBLE_DARK = '#5d626b';

const PEBBLE_RECTS = [
  [1, 0, 3, 1, PEBBLE_BODY],
  [0, 1, 5, 2, PEBBLE_BODY],
  [1, 1, 2, 1, PEBBLE_LIGHT],
  [1, 3, 3, 1, PEBBLE_DARK],
  [3, 2, 2, 1, PEBBLE_DARK],
];

export const SLING_SPRITES = {
  slingPebble: { width: PEBBLE_WIDTH, height: PEBBLE_HEIGHT, rects: PEBBLE_RECTS },
};
