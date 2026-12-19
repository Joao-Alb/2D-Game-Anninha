import { ellipseRects } from './shapeRects.js';

const WALL = '#f2c14e';
const WALL_SHADE = '#d9a233';
const TRIM = '#fbf3e4';
const TRIM_SHADE = '#d8cfe0';
const DARK = '#3a2a3e';
const LIT_GLASS = '#ffd98a';
const DOOR = '#6a3f2e';
const DOOR_DARK = '#4a2a20';
const GOLD = '#f5d36a';
const STEP = '#b9aeb6';
const STEP_LIGHT = '#d9cdd6';

const CHURCH_WIDTH = 144;
const CHURCH_HEIGHT = 210;
const CENTER_X = 72;
const TOWER = { width: 32, top: 64, leftX: 2, rightX: 110 };
const TOWER_SHADE_WIDTH = 4;
const TOWER_TRIM_WIDTH = 3;
const CORNICE = { top: 60, height: 6, overhang: 2 };
const FACADE = { x: 34, top: 104, width: 76, trimWidth: 4 };
const PLINTH_HEIGHT = 10;
const PEDIMENT = { top: 82, rows: 18, firstHalfWidth: 3, border: 3 };
const ROSE_WINDOW = { centerY: 92, radius: 6 };
const DOME_BASE = { y: 56, width: 24, height: 4 };
const DOME_LAYERS = [
  { centerY: 50, radiusX: 15, radiusY: 10 },
  { centerY: 38, radiusX: 9, radiusY: 9 },
  { centerY: 28, radiusX: 4, radiusY: 6 },
];
const CROSS = { top: 4, height: 18, armWidth: 8, armTop: 8 };
const BELFRY_WINDOW = { y: 76, width: 12, height: 22 };
const TOWER_WINDOW = { y: 124, width: 8, height: 16 };
const FACADE_WINDOWS = [
  { x: 44, y: 130, width: 10, height: 28 },
  { x: 90, y: 130, width: 10, height: 28 },
];
const DOOR_SHAPE = { top: 172, halfWidth: 8, frameMargin: 3 };
const STEPS = [
  [56, 206, 32, 4, STEP],
  [60, 202, 24, 4, STEP_LIGHT],
];

function archWindowRects({ x, y, width, height }) {
  const centerX = x + width / 2;
  const radius = width / 2;
  return [
    ...ellipseRects(centerX, y, radius + 2, radius + 2, TRIM),
    [x - 2, y, width + 4, height, TRIM],
    ...ellipseRects(centerX, y, radius, radius, LIT_GLASS),
    [x, y, width, height - 2, LIT_GLASS],
    [centerX - 1, y - radius, 2, height + radius, DARK],
  ];
}

function towerRects(x) {
  const centerX = x + TOWER.width / 2;
  const height = CHURCH_HEIGHT - TOWER.top;
  const belfry = { x: centerX - BELFRY_WINDOW.width / 2, ...BELFRY_WINDOW };
  const lowerWindow = { x: centerX - TOWER_WINDOW.width / 2, ...TOWER_WINDOW };
  return [
    [x, TOWER.top, TOWER.width, height, WALL],
    [x + TOWER.width - TOWER_SHADE_WIDTH, TOWER.top, TOWER_SHADE_WIDTH, height, WALL_SHADE],
    [x, TOWER.top, TOWER_TRIM_WIDTH, height, TRIM],
    [x + TOWER.width - TOWER_TRIM_WIDTH, TOWER.top, TOWER_TRIM_WIDTH, height, TRIM],
    [x - CORNICE.overhang, CORNICE.top, TOWER.width + CORNICE.overhang * 2, CORNICE.height, TRIM],
    [x - CORNICE.overhang, CORNICE.top + CORNICE.height - 1, TOWER.width + CORNICE.overhang * 2, 1, TRIM_SHADE],
    ...archWindowRects(belfry),
    ...archWindowRects(lowerWindow),
    [x, CHURCH_HEIGHT - PLINTH_HEIGHT, TOWER.width, PLINTH_HEIGHT, TRIM_SHADE],
  ];
}

function domeRects(centerX) {
  return [
    [centerX - DOME_BASE.width / 2, DOME_BASE.y, DOME_BASE.width, DOME_BASE.height, TRIM_SHADE],
    ...DOME_LAYERS.flatMap(({ centerY, radiusX, radiusY }) => [
      ...ellipseRects(centerX + 1, centerY + 1, radiusX, radiusY, TRIM_SHADE),
      ...ellipseRects(centerX, centerY, radiusX, radiusY, TRIM),
    ]),
    [centerX - 1, CROSS.top, 2, CROSS.height, GOLD],
    [centerX - CROSS.armWidth / 2, CROSS.top + CROSS.armTop, CROSS.armWidth, 2, GOLD],
  ];
}

function pedimentRects() {
  return Array.from({ length: PEDIMENT.rows }, (_, row) => {
    const halfWidth = PEDIMENT.firstHalfWidth + row * 2;
    const y = PEDIMENT.top + row;
    const outer = [CENTER_X - halfWidth, y, halfWidth * 2, 1, TRIM];
    const inner = [CENTER_X - halfWidth + PEDIMENT.border, y, halfWidth * 2 - PEDIMENT.border * 2, 1, WALL];
    return row < PEDIMENT.border ? [outer] : [outer, inner];
  }).flat();
}

function roseWindowRects() {
  const { centerY, radius } = ROSE_WINDOW;
  return [
    ...ellipseRects(CENTER_X, centerY, radius, radius, TRIM),
    ...ellipseRects(CENTER_X, centerY, radius - 2, radius - 2, LIT_GLASS),
    [CENTER_X - 1, centerY - radius + 2, 2, radius * 2 - 4, TRIM],
    [CENTER_X - radius + 2, centerY - 1, radius * 2 - 4, 2, TRIM],
  ];
}

function doorRects() {
  const { top, halfWidth, frameMargin } = DOOR_SHAPE;
  const bottom = CHURCH_HEIGHT - PLINTH_HEIGHT;
  const frameHalf = halfWidth + frameMargin;
  return [
    ...ellipseRects(CENTER_X, top, frameHalf, frameHalf, TRIM),
    [CENTER_X - frameHalf, top, frameHalf * 2, bottom - top, TRIM],
    ...ellipseRects(CENTER_X, top, halfWidth, halfWidth, DOOR),
    [CENTER_X - halfWidth, top, halfWidth * 2, bottom - top, DOOR],
    [CENTER_X - 1, top - halfWidth, 2, bottom - top + halfWidth, DOOR_DARK],
  ];
}

function facadeRects() {
  return [
    [FACADE.x, FACADE.top, FACADE.width, CHURCH_HEIGHT - FACADE.top, WALL],
    [FACADE.x, FACADE.top, FACADE.trimWidth, CHURCH_HEIGHT - FACADE.top, TRIM],
    [FACADE.x + FACADE.width - FACADE.trimWidth, FACADE.top, FACADE.trimWidth, CHURCH_HEIGHT - FACADE.top, TRIM],
    [FACADE.x - 2, FACADE.top - 4, FACADE.width + 4, 5, TRIM],
    [FACADE.x, CHURCH_HEIGHT - PLINTH_HEIGHT, FACADE.width, PLINTH_HEIGHT, TRIM_SHADE],
  ];
}

const CHURCH_RECTS = [
  ...towerRects(TOWER.leftX),
  ...towerRects(TOWER.rightX),
  ...domeRects(TOWER.leftX + TOWER.width / 2),
  ...domeRects(TOWER.rightX + TOWER.width / 2),
  ...facadeRects(),
  ...pedimentRects(),
  ...roseWindowRects(),
  ...FACADE_WINDOWS.flatMap(archWindowRects),
  ...doorRects(),
  ...STEPS,
];

export const CHURCH_SPRITES = {
  yellowChurch: { width: CHURCH_WIDTH, height: CHURCH_HEIGHT, rects: CHURCH_RECTS },
};
