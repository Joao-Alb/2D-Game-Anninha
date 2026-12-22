import {
  BLACK,
  WALL_EDGE,
  WHITE,
  WHITE_SHADE,
  WHITE_DARK,
  GREEN_LED,
  STAGE_WIDTH,
  STAGE_HEIGHT,
  FLOOR_TOP,
  DECK_TOP,
  DECK_THICKNESS,
  TOWER_XS,
  TOWER_WIDTH,
  railingRects,
} from './sabrinaStageShape.js';
import { towerRects } from './sabrinaStageTowerRects.js';
import { lowerWallRects, curtainRects, stairsRects } from './sabrinaStageCenterRects.js';

const GREEN_HALO = 'rgba(61, 255, 122, 0.25)';
const RED = '#d6202f';
const RED_DARK = '#a3141f';

const WALL_X = 8;
const WALL_WIDTH = 272;
const RED_BAND_HEIGHT = 12;
const WAVE_STEP = 12;
const RAIL_TOP = 88;
const POST_STEP = 8;
const FLOOR_FRONT_HEIGHT = 4;
const GREEN_SPOT_XS = [20, 52, 84, 204, 236, 268];
const GREEN_SPOT_Y = 62;

const WAVES = Array.from({ length: WALL_WIDTH / WAVE_STEP }, (_, index) => [
  WALL_X + index * WAVE_STEP + 2,
  3 + (index % 2) * 3,
  8,
  2,
  WHITE,
]);

const WALL_RECTS = [
  [0, 0, STAGE_WIDTH, FLOOR_TOP, WALL_EDGE],
  [WALL_X, 0, WALL_WIDTH, FLOOR_TOP, BLACK],
  [WALL_X, 0, WALL_WIDTH, RED_BAND_HEIGHT, RED],
  [WALL_X, RED_BAND_HEIGHT, WALL_WIDTH, 1, RED_DARK],
  ...WAVES,
];

const FLOOR_RECTS = [
  [0, FLOOR_TOP, STAGE_WIDTH, STAGE_HEIGHT - FLOOR_TOP, WHITE],
  [0, FLOOR_TOP, STAGE_WIDTH, 2, WHITE_SHADE],
  [0, STAGE_HEIGHT - FLOOR_FRONT_HEIGHT, STAGE_WIDTH, FLOOR_FRONT_HEIGHT, WHITE_SHADE],
];

const DECK_WIDTH = TOWER_XS[1] - TOWER_XS[0] - TOWER_WIDTH;
const DECK_X = TOWER_XS[0] + TOWER_WIDTH;

const DECK_RECTS = [
  [DECK_X, DECK_TOP, DECK_WIDTH, DECK_THICKNESS, WHITE],
  [DECK_X, DECK_TOP + DECK_THICKNESS, DECK_WIDTH, 2, WHITE_DARK],
  ...railingRects(DECK_X, DECK_WIDTH - 2, RAIL_TOP, DECK_TOP, POST_STEP),
];

const GREEN_SPOT_RECTS = GREEN_SPOT_XS.flatMap((x) => [
  [x - 2, GREEN_SPOT_Y - 2, 7, 7, GREEN_HALO],
  [x, GREEN_SPOT_Y, 3, 3, GREEN_LED],
]);

const STAGE_RECTS = [
  ...WALL_RECTS,
  ...GREEN_SPOT_RECTS,
  ...lowerWallRects(),
  ...curtainRects(),
  ...stairsRects(),
  ...DECK_RECTS,
  ...TOWER_XS.flatMap(towerRects),
  ...FLOOR_RECTS,
];

export const SABRINA_STAGE_SPRITES = {
  sabrinaStage: { width: STAGE_WIDTH, height: STAGE_HEIGHT, rects: STAGE_RECTS },
};
