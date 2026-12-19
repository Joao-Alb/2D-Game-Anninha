import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadPlatformerMap,
  getMapColumns,
  isSolidAt,
  isShotBlockedAt,
  isBodyInHazard,
  findSurfaceTop,
} from '../../src/controllers/platformerMapController.js';
import { FALL_LIMIT_Y } from '../../src/config/platformer/physics.js';
import { TEST_LEGEND, MAP_COLUMNS, GROUND_TOP, buildMapRows, buildBody } from '../helpers/platformerFixtures.js';

const PIT = { from: 10, to: 14 };
const PIT_CENTER_X = 12;
const PIT_ROW = GROUND_TOP - 1;
const BOTTOM_ROW = 0;
const SOLID_COLUMN = 5;
const BELOW_FALL_LIMIT = FALL_LIMIT_Y - 0.5;
const FAR_LEFT_X = -5;

function loadMapWithPit() {
  loadPlatformerMap({ rows: buildMapRows({ pit: PIT }), legend: TEST_LEGEND });
}

describe('platformer map solidity', () => {
  beforeEach(() => loadMapWithPit());

  it('reports the number of columns of the loaded map', () => {
    expect(getMapColumns()).toBe(MAP_COLUMNS);
  });

  it('treats ground tiles as solid', () => {
    expect(isSolidAt(SOLID_COLUMN, BOTTOM_ROW)).toBe(true);
    expect(isSolidAt(SOLID_COLUMN, PIT_ROW)).toBe(true);
  });

  it('treats air tiles as not solid', () => {
    expect(isSolidAt(SOLID_COLUMN, GROUND_TOP)).toBe(false);
  });

  it('treats water tiles as not solid', () => {
    expect(isSolidAt(PIT_CENTER_X, PIT_ROW)).toBe(false);
  });

  it('treats columns outside the map as solid', () => {
    expect(isSolidAt(-1, GROUND_TOP)).toBe(true);
    expect(isSolidAt(MAP_COLUMNS, GROUND_TOP)).toBe(true);
  });
});

describe('platformer map shots', () => {
  const LEGEND_WITH_CAR = { ...TEST_LEGEND, c: { tileIndex: null, solid: true, shotsPass: true } };
  const CAR_COLUMN = 8;

  beforeEach(() => {
    const rows = buildMapRows().map((row, index) => (index === 5 ? `${row.slice(0, CAR_COLUMN)}c${row.slice(CAR_COLUMN + 1)}` : row));
    loadPlatformerMap({ rows, legend: LEGEND_WITH_CAR });
  });

  it('blocks shots with ground tiles', () => {
    expect(isShotBlockedAt(SOLID_COLUMN, BOTTOM_ROW)).toBe(true);
  });

  it('lets shots pass through a solid block marked to let them pass', () => {
    expect(isSolidAt(CAR_COLUMN, GROUND_TOP)).toBe(true);
    expect(isShotBlockedAt(CAR_COLUMN, GROUND_TOP)).toBe(false);
  });

  it('does not block shots in the air', () => {
    expect(isShotBlockedAt(SOLID_COLUMN, GROUND_TOP + 2)).toBe(false);
  });

  it('blocks shots outside the map columns', () => {
    expect(isShotBlockedAt(-1, GROUND_TOP)).toBe(true);
    expect(isShotBlockedAt(MAP_COLUMNS, GROUND_TOP)).toBe(true);
  });
});

describe('platformer map hazards', () => {
  beforeEach(() => loadMapWithPit());

  it('is a hazard below the fall limit', () => {
    expect(isBodyInHazard(buildBody({ y: BELOW_FALL_LIMIT }))).toBe(true);
  });

  it('is a hazard when the body overlaps water', () => {
    expect(isBodyInHazard(buildBody({ x: PIT_CENTER_X, y: PIT_ROW }))).toBe(true);
  });

  it('is not a hazard when the body stands above the water', () => {
    expect(isBodyInHazard(buildBody({ x: PIT_CENTER_X, y: GROUND_TOP }))).toBe(false);
  });

  it('is not a hazard on normal ground', () => {
    expect(isBodyInHazard(buildBody({ x: SOLID_COLUMN, y: GROUND_TOP }))).toBe(false);
  });

  it('is not a hazard outside the map columns above the fall limit', () => {
    expect(isBodyInHazard(buildBody({ x: FAR_LEFT_X, y: GROUND_TOP }))).toBe(false);
  });
});

describe('platformer map surface', () => {
  const ROOF_ROW_FROM_BOTTOM = GROUND_TOP;
  const ROOF_ROW_FROM_TOP = buildMapRows().length - 1 - ROOF_ROW_FROM_BOTTOM;
  const ROOF_COLUMN = 8;
  const ROOF_TOP = ROOF_ROW_FROM_BOTTOM + 1;
  const HIGH_START_ROW = GROUND_TOP + 3;

  beforeEach(() => {
    const rows = buildMapRows().map((row, index) => (index === ROOF_ROW_FROM_TOP ? `${row.slice(0, ROOF_COLUMN)}G${row.slice(ROOF_COLUMN + 1)}` : row));
    loadPlatformerMap({ rows, legend: TEST_LEGEND });
  });

  it('finds the top of the ground below the start row', () => {
    expect(findSurfaceTop(SOLID_COLUMN + 0.5, HIGH_START_ROW)).toBe(GROUND_TOP);
  });

  it('stops at the first solid tile scanning down, even with more ground below it', () => {
    expect(findSurfaceTop(ROOF_COLUMN + 0.5, HIGH_START_ROW)).toBe(ROOF_TOP);
  });

  it('finds the start row itself when it is solid', () => {
    expect(findSurfaceTop(ROOF_COLUMN + 0.5, ROOF_ROW_FROM_BOTTOM)).toBe(ROOF_TOP);
  });

  it('finds nothing when no tile is solid at or below the start row', () => {
    const waterRows = buildMapRows().map((row) => row.replaceAll('G', 'W'));
    loadPlatformerMap({ rows: waterRows, legend: TEST_LEGEND });
    expect(findSurfaceTop(SOLID_COLUMN, HIGH_START_ROW)).toBeNull();
  });

  it('treats columns outside the map as the nearest column instead of a wall', () => {
    expect(findSurfaceTop(FAR_LEFT_X, HIGH_START_ROW)).toBe(GROUND_TOP);
    expect(findSurfaceTop(MAP_COLUMNS + 5, HIGH_START_ROW)).toBe(GROUND_TOP);
  });
});
