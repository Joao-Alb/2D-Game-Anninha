const HILL_COLUMN_WIDTH = 6;
const HILL_SPRITE_HEIGHT = 100;
const FAR_HILL_COLOR = '#18274f';
const FAR_HILL_RIM_COLOR = '#2a3f78';
const HILL_RIM_HEIGHT = 2;

const FAR_HILL_HEIGHTS = [
  67, 70, 71, 71, 70, 69, 68, 67, 67, 68, 69, 72, 76, 79, 82, 84,
  84, 83, 80, 76, 70, 65, 59, 54, 49, 46, 45, 45, 46, 47, 48, 49,
  49, 48, 47, 44, 40, 37, 34, 32, 32, 33, 36, 40, 46, 51, 57, 62,
];

function hillColumn(height, index) {
  return [index * HILL_COLUMN_WIDTH, HILL_SPRITE_HEIGHT - height, HILL_COLUMN_WIDTH, height, FAR_HILL_COLOR];
}

function hillRim(height, index) {
  return [index * HILL_COLUMN_WIDTH, HILL_SPRITE_HEIGHT - height, HILL_COLUMN_WIDTH, HILL_RIM_HEIGHT, FAR_HILL_RIM_COLOR];
}

export const HILL_SPRITES = {
  farHills: {
    width: FAR_HILL_HEIGHTS.length * HILL_COLUMN_WIDTH,
    height: HILL_SPRITE_HEIGHT,
    rects: [...FAR_HILL_HEIGHTS.map(hillColumn), ...FAR_HILL_HEIGHTS.map(hillRim)],
  },
};
