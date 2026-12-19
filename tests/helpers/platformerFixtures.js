export const GROUND_TOP = 3;
export const MAP_COLUMNS = 40;
export const AIR_ROWS = 6;

export const TEST_LEGEND = {
  '.': { tileIndex: null },
  G: { tileIndex: 1, solid: true },
  W: { tileIndex: 33, hazard: true },
};

export function buildMapRows({ pit = null } = {}) {
  const airRow = '.'.repeat(MAP_COLUMNS);
  const groundRow = 'G'.repeat(MAP_COLUMNS);
  const rows = Array.from({ length: AIR_ROWS }, () => airRow);
  const groundRows = Array.from({ length: GROUND_TOP }, () => groundRow);
  if (pit !== null) {
    const pitRow = groundRow.slice(0, pit.from) + 'W'.repeat(pit.to - pit.from) + groundRow.slice(pit.to);
    groundRows[0] = pitRow;
  }
  return [...rows, ...groundRows];
}

const WALL_HEIGHT_ROWS = 4;

export function buildMapRowsWithWall(column, glyph) {
  const firstWallRow = AIR_ROWS - WALL_HEIGHT_ROWS;
  return buildMapRows().map((row, index) => {
    const isWallRow = index >= firstWallRow && index < AIR_ROWS;
    return isWallRow ? `${row.slice(0, column)}${glyph}${row.slice(column + 1)}` : row;
  });
}

export function buildPlatformerLevel(overrides = {}) {
  return {
    id: 'testLevel',
    titleKey: 'level2Title',
    subtitleKey: 'level2Subtitle',
    skyColor: 0x000000,
    map: { rows: buildMapRows(), legend: TEST_LEGEND },
    playerWeapon: 'skewer',
    player: { actorId: 'ela', x: 5, y: GROUND_TOP, facing: 1 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, y: GROUND_TOP, facing: 1 }],
    enemies: [{ id: 'taturana1', type: 'caterpillar', x: 30, y: GROUND_TOP, facing: 1, visible: true }],
    objective: { type: 'defeatAllEnemies' },
    ...overrides,
  };
}

export function solidBelowGroundTop(column, row) {
  return row < GROUND_TOP;
}

export function buildBody(overrides = {}) {
  return {
    x: 5,
    y: GROUND_TOP,
    width: 0.8,
    height: 1.15,
    facing: 1,
    velocityX: 0,
    velocityY: 0,
    onGround: true,
    coyoteRemaining: 0,
    jumpBufferRemaining: 0,
    jumpHeld: false,
    facingHoldRemaining: 0,
    airJumpsRemaining: 1,
    airJumpEffectPending: false,
    safeX: 5,
    safeY: GROUND_TOP,
    ...overrides,
  };
}

const AIR_ROWS_ABOVE_TALLEST_COLUMN = 6;

export function buildMapRowsFromHeights(columnHeights) {
  const rowCount = Math.max(...columnHeights) + AIR_ROWS_ABOVE_TALLEST_COLUMN;
  return Array.from({ length: rowCount }, (_, rowFromTop) => {
    const rowFromBottom = rowCount - 1 - rowFromTop;
    return columnHeights.map((height) => (rowFromBottom < height ? 'G' : '.')).join('');
  });
}

export function buildStairsLevel({ columnHeights, enemy, player }) {
  return buildPlatformerLevel({
    map: { rows: buildMapRowsFromHeights(columnHeights), legend: TEST_LEGEND },
    enemies: [{ id: 'amaru1', type: 'amaru', facing: -1, visible: true, ...enemy }],
    player: { actorId: 'ela', facing: 1, ...player },
    companions: [],
  });
}
