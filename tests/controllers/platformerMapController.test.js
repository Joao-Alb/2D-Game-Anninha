import { describe, it, expect, beforeEach } from 'vitest';
import { loadPlatformerMap, getMapColumns, isSolidAt, isShotBlockedAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';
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
