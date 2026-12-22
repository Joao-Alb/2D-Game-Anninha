import { WHITE, WHITE_SHADE, WHITE_DARK, FLOOR_TOP, TOWER_WIDTH, railingRects } from './sabrinaStageShape.js';

const GLASS = '#3d5f86';
const GLASS_SHINE = '#86aed4';
const GLASS_DARK = '#24384f';

const TOWER_ROOF_TOP = 104;
const TOWER_RAIL_TOP = 90;
const TOWER_POST_STEP = 6;
const WINDOW_WIDTH = 12;
const WINDOW_STEP = 15;
const WINDOWS_PER_FLOOR = 3;
const FLOOR_DIVIDER_Y = 130;
const UPPER_WINDOW = { y: 112, height: 16 };
const LOWER_WINDOW = { y: 138, height: 24 };

function windowRects(x, { y, height }) {
  return Array.from({ length: WINDOWS_PER_FLOOR }, (_, index) => {
    const windowX = x + 5 + index * WINDOW_STEP;
    return [
      [windowX - 1, y - 1, WINDOW_WIDTH + 2, height + 2, WHITE_DARK],
      [windowX, y, WINDOW_WIDTH, height, GLASS],
      [windowX, y + height - 4, WINDOW_WIDTH, 4, GLASS_DARK],
      [windowX + 2, y, 3, height - 4, GLASS_SHINE],
    ];
  }).flat();
}

export function towerRects(x) {
  return [
    [x, TOWER_ROOF_TOP, TOWER_WIDTH, FLOOR_TOP - TOWER_ROOF_TOP, WHITE],
    [x, TOWER_ROOF_TOP, 3, FLOOR_TOP - TOWER_ROOF_TOP, WHITE_SHADE],
    [x + TOWER_WIDTH - 3, TOWER_ROOF_TOP, 3, FLOOR_TOP - TOWER_ROOF_TOP, WHITE_SHADE],
    [x - 2, TOWER_ROOF_TOP, TOWER_WIDTH + 4, 4, WHITE],
    [x - 2, TOWER_ROOF_TOP + 4, TOWER_WIDTH + 4, 2, WHITE_DARK],
    ...railingRects(x, TOWER_WIDTH - 2, TOWER_RAIL_TOP, TOWER_ROOF_TOP, TOWER_POST_STEP),
    ...windowRects(x, UPPER_WINDOW),
    [x, FLOOR_DIVIDER_Y, TOWER_WIDTH, 4, WHITE_SHADE],
    ...windowRects(x, LOWER_WINDOW),
  ];
}
