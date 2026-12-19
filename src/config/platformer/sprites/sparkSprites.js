const SPARK_YELLOW = '#ffe14a';
const SPARK_ORANGE = '#ff9a2e';
const SPARK_WHITE = '#ffffff';

const BIG_SPARK_SIZE = 5;
const SMALL_SPARK_SIZE = 3;

const BIG_SPARK_RECTS = [
  [2, 0, 1, 5, SPARK_ORANGE],
  [0, 2, 5, 1, SPARK_ORANGE],
  [1, 1, 3, 3, SPARK_YELLOW],
  [2, 2, 1, 1, SPARK_WHITE],
];

const SMALL_SPARK_RECTS = [
  [1, 0, 1, 3, SPARK_ORANGE],
  [0, 1, 3, 1, SPARK_YELLOW],
  [1, 1, 1, 1, SPARK_WHITE],
];

export const SPARK_SPRITES = {
  sparkBig: { width: BIG_SPARK_SIZE, height: BIG_SPARK_SIZE, rects: BIG_SPARK_RECTS },
  sparkSmall: { width: SMALL_SPARK_SIZE, height: SMALL_SPARK_SIZE, rects: SMALL_SPARK_RECTS },
};
