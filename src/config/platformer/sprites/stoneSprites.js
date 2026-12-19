import { outlinedRect } from './shapeRects.js';

const MORTAR = '#5f5566';
const STONE_LIGHT = '#d9cdd6';
const STONE_COLORS = ['#b9aeb6', '#c8bcc4', '#aa9fae'];
const STONE_SHADE = '#9a8f9d';
const STONE_DARK = '#6f6572';
const CROSS_COLOR = '#f6efe6';
const CROSS_SHADE = '#cfc3d0';

const WALL_MORTAR = '#4f4657';
const WALL_COLORS = ['#8f8394', '#9a8f9d', '#857a8c'];

const COBBLE_SIZE = { width: 36, height: 36 };
const COBBLE_ROW_HEIGHT = 6;
const COBBLE_ROWS_A = [
  [9, 7, 11, 9],
  [6, 10, 8, 7, 5],
  [11, 8, 9, 8],
];
const COBBLE_ROWS_B = [
  [7, 10, 8, 11],
  [10, 6, 9, 11],
  [5, 9, 11, 7, 4],
];
const WALL_ROWS_A = [
  [12, 10, 14],
  [8, 14, 8, 6],
  [14, 9, 13],
];
const WALL_ROWS_B = [
  [10, 13, 13],
  [14, 8, 9, 5],
  [7, 15, 14],
];

function stoneRowRects({ widths, rowIndex, firstRowIndex, colors, topColor }) {
  const y = rowIndex * COBBLE_ROW_HEIGHT;
  let x = 0;
  return widths.flatMap((width, stoneIndex) => {
    const stoneX = x;
    x += width;
    const color = colors[(rowIndex + stoneIndex) % colors.length];
    const stoneWidth = width - 1;
    const stoneHeight = COBBLE_ROW_HEIGHT - 1;
    return [
      [stoneX + 1, y, stoneWidth - 2, stoneHeight, color],
      [stoneX, y + 1, stoneWidth, stoneHeight - 2, color],
      [stoneX + 1, y, stoneWidth - 2, 1, rowIndex === firstRowIndex ? topColor : color],
    ];
  });
}

function cobbleSprite(cobbleRows, wallRows) {
  const cobbles = cobbleRows.flatMap((widths, rowIndex) =>
    stoneRowRects({ widths, rowIndex, firstRowIndex: 0, colors: STONE_COLORS, topColor: STONE_LIGHT }),
  );
  const wallFirstRow = cobbleRows.length;
  const walls = wallRows.flatMap((widths, index) =>
    stoneRowRects({ widths, rowIndex: wallFirstRow + index, firstRowIndex: wallFirstRow, colors: WALL_COLORS, topColor: WALL_COLORS[0] }),
  );
  const wallTop = wallFirstRow * COBBLE_ROW_HEIGHT;
  return {
    ...COBBLE_SIZE,
    rects: [
      [0, 0, COBBLE_SIZE.width, wallTop, MORTAR],
      [0, wallTop, COBBLE_SIZE.width, COBBLE_SIZE.height - wallTop, WALL_MORTAR],
      ...cobbles,
      ...walls,
    ],
  };
}

function slabRects({ x, y, width, height }, index) {
  const body = STONE_COLORS[index % STONE_COLORS.length];
  return [
    ...outlinedRect(x, y, width, height, body, STONE_DARK),
    [x, y, width, 1, STONE_LIGHT],
    [x, y + height - 2, width, 2, STONE_SHADE],
  ];
}

const LOW_SLABS = [
  { x: 2, y: 25, width: 50, height: 9 },
  { x: 8, y: 16, width: 40, height: 9 },
  { x: 14, y: 8, width: 28, height: 8 },
];
const LOW_SLABS_SIZE = { width: 54, height: 36 };

const TALL_SLABS = [
  { x: 3, y: 79, width: 30, height: 10 },
  { x: 6, y: 68, width: 24, height: 10 },
  { x: 1, y: 58, width: 34, height: 9 },
  { x: 7, y: 47, width: 22, height: 10 },
  { x: 4, y: 37, width: 28, height: 9 },
  { x: 8, y: 27, width: 20, height: 9 },
  { x: 3, y: 17, width: 30, height: 9 },
  { x: 9, y: 8, width: 18, height: 8 },
];
const TALL_SLABS_SIZE = { width: 36, height: 90 };

const CROSS_SIZE = { width: 56, height: 112 };
const CROSS_BASE_STONES = [
  { x: 2, y: 96, width: 52, height: 15 },
  { x: 8, y: 85, width: 40, height: 12 },
  { x: 15, y: 75, width: 26, height: 11 },
];
const CROSS_STEM = { x: 26, y: 4, width: 5, height: 72 };
const CROSS_ARM = { x: 13, y: 20, width: 31, height: 5 };

function crossRects() {
  return [
    ...outlinedRect(CROSS_STEM.x, CROSS_STEM.y, CROSS_STEM.width, CROSS_STEM.height, CROSS_COLOR, STONE_DARK),
    ...outlinedRect(CROSS_ARM.x, CROSS_ARM.y, CROSS_ARM.width, CROSS_ARM.height, CROSS_COLOR, STONE_DARK),
    [CROSS_STEM.x + CROSS_STEM.width - 1, CROSS_STEM.y, 1, CROSS_STEM.height, CROSS_SHADE],
    [CROSS_ARM.x, CROSS_ARM.y + CROSS_ARM.height - 1, CROSS_ARM.width, 1, CROSS_SHADE],
  ];
}

export const STONE_SPRITES = {
  cobbleStripA: cobbleSprite(COBBLE_ROWS_A, WALL_ROWS_A),
  cobbleStripB: cobbleSprite(COBBLE_ROWS_B, WALL_ROWS_B),
  quartzSlabsLow: { ...LOW_SLABS_SIZE, rects: LOW_SLABS.flatMap(slabRects) },
  quartzSlabsTall: { ...TALL_SLABS_SIZE, rects: TALL_SLABS.flatMap(slabRects) },
  hilltopCross: {
    ...CROSS_SIZE,
    rects: [...CROSS_BASE_STONES.flatMap(slabRects), ...crossRects()],
  },
};
