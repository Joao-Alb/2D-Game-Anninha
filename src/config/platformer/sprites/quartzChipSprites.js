const CHIP_WIDTH = 6;
const CHIP_HEIGHT = 4;
const CHIP_BODY = '#e9dcc0';
const CHIP_LIGHT = '#fbf3df';
const CHIP_DARK = '#b9a780';

const CHIP_RECTS = [
  [1, 0, 4, 1, CHIP_BODY],
  [0, 1, 6, 2, CHIP_BODY],
  [1, 1, 3, 1, CHIP_LIGHT],
  [1, 3, 4, 1, CHIP_DARK],
  [4, 2, 2, 1, CHIP_DARK],
];

export const QUARTZ_CHIP_SPRITES = {
  quartzChip: { width: CHIP_WIDTH, height: CHIP_HEIGHT, rects: CHIP_RECTS },
};
