import {
  WHITE,
  WHITE_SHADE,
  WHITE_DARK,
  GREEN_LED,
  FLOOR_TOP,
  DECK_THICKNESS,
  TOWER_XS,
  TOWER_WIDTH,
  CURTAIN_TOP,
} from './sabrinaStageShape.js';

const LOWER_WALL = '#cfd4e4';
const STAIRS_BACKING = '#59607a';

const CURTAIN_X = 96;
const CURTAIN_WIDTH = 120;
const FOLD_WIDTH = 6;
const LED_STEP = 12;

const STAIRS_X = 66;
const STAIRS_WIDTH = 24;
const STAIR_POLE_OFFSET = 11;
const STAIR_STEP_HEIGHT = 5;
const STAIR_COUNT = 11;
const STAIR_SHIFTS = [0, 3, 5, 3];

export function lowerWallRects() {
  const firstX = TOWER_XS[0] + TOWER_WIDTH;
  return [
    [firstX, CURTAIN_TOP, TOWER_XS[1] - firstX, FLOOR_TOP - CURTAIN_TOP, LOWER_WALL],
    [STAIRS_X, CURTAIN_TOP, STAIRS_WIDTH, FLOOR_TOP - CURTAIN_TOP, STAIRS_BACKING],
  ];
}

export function curtainRects() {
  const foldCount = CURTAIN_WIDTH / FOLD_WIDTH;
  const folds = Array.from({ length: foldCount }, (_, index) => [
    CURTAIN_X + index * FOLD_WIDTH,
    CURTAIN_TOP,
    FOLD_WIDTH,
    FLOOR_TOP - CURTAIN_TOP,
    index % 2 === 0 ? WHITE : WHITE_SHADE,
  ]);
  const leds = Array.from({ length: CURTAIN_WIDTH / LED_STEP }, (_, index) => [
    CURTAIN_X + 4 + index * LED_STEP,
    FLOOR_TOP - 6,
    2,
    2,
    GREEN_LED,
  ]);
  return [...folds, ...leds];
}

export function stairsRects() {
  const poleHeight = STAIR_COUNT * STAIR_STEP_HEIGHT + DECK_THICKNESS;
  const steps = Array.from({ length: STAIR_COUNT }, (_, index) => {
    const shift = STAIR_SHIFTS[index % STAIR_SHIFTS.length];
    const y = FLOOR_TOP - STAIR_STEP_HEIGHT * (index + 1);
    return [
      [STAIRS_X + shift, y, STAIRS_WIDTH - shift, 3, WHITE],
      [STAIRS_X + shift, y + 3, STAIRS_WIDTH - shift, 1, WHITE_DARK],
    ];
  }).flat();
  return [[STAIRS_X + STAIR_POLE_OFFSET, FLOOR_TOP - poleHeight, 3, poleHeight, WHITE_DARK], ...steps];
}
