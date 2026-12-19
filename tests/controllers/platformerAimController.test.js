import { describe, it, expect } from 'vitest';
import { findAutoAimTarget, buildShotAim } from '../../src/controllers/platformerAimController.js';
import { startPlatformerLevel, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { SERPENT_PIECE_OFFSETS } from '../../src/config/platformer/animation.js';
import { AUTO_AIM_RANGE } from '../../src/config/platformer/weapons.js';
import { FACING_LEFT, FACING_RIGHT } from '../../src/config/platformer/actors.js';
import { buildStairsLevel, buildPlatformerLevel, buildMapRowsWithWall, TEST_LEGEND, GROUND_TOP } from '../helpers/platformerFixtures.js';

const PRECISION_DIGITS = 5;
const ORIGIN = { x: 10, y: 4 };
const AMARU_HEIGHT = PLATFORMER_ENEMY_TYPES.amaru.height;
const AMARU_MAP_COLUMNS = 40;
const FIRST_PIECE = 0;

function startWithBandit(overrides) {
  const bandit = { id: 'bandido1', type: 'bandit', x: 14, y: GROUND_TOP, facing: -1, visible: true, ...overrides };
  startPlatformerLevel(buildPlatformerLevel({ enemies: [bandit] }));
  return getPlatformerActorById('bandido1');
}

describe('finding the auto aim target', () => {
  it('returns the center of the hit box of a living visible enemy', () => {
    startWithBandit();
    const target = findAutoAimTarget(ORIGIN);
    expect(target.x).toBe(14);
    expect(target.y).toBeCloseTo(GROUND_TOP + PLATFORMER_ENEMY_TYPES.bandit.height / 2, PRECISION_DIGITS);
  });

  it('returns null when the enemy is hidden', () => {
    startWithBandit({ visible: false });
    expect(findAutoAimTarget(ORIGIN)).toBeNull();
  });

  it('returns null when the enemy is defeated', () => {
    startWithBandit().life = 0;
    expect(findAutoAimTarget(ORIGIN)).toBeNull();
  });

  it('returns null when the enemy is beyond the aim range', () => {
    startWithBandit({ x: ORIGIN.x + AUTO_AIM_RANGE + 1 });
    expect(findAutoAimTarget(ORIGIN)).toBeNull();
  });

  it('picks the piece of a slithering enemy that is closest to the shooter', () => {
    const amaruX = ORIGIN.x + AUTO_AIM_RANGE;
    const columnHeights = Array(AMARU_MAP_COLUMNS).fill(GROUND_TOP);
    startPlatformerLevel(buildStairsLevel({ columnHeights, enemy: { x: amaruX, y: GROUND_TOP }, player: { x: 1, y: GROUND_TOP } }));
    const target = findAutoAimTarget(ORIGIN);
    expect(target.x).toBeCloseTo(amaruX + SERPENT_PIECE_OFFSETS[FIRST_PIECE], PRECISION_DIGITS);
    expect(target.y).toBeCloseTo(GROUND_TOP + AMARU_HEIGHT / 2, PRECISION_DIGITS);
  });
});

describe('auto aim and walls', () => {
  const WALL_COLUMN = 12;
  const NEAR_ENEMY_X = 14;
  const BEHIND_ENEMY_X = 5;

  function buildWallLevel(wallGlyph, enemies) {
    const legend = { ...TEST_LEGEND, C: { tileIndex: null, solid: true, shotsPass: true } };
    const rows = buildMapRowsWithWall(WALL_COLUMN, wallGlyph);
    return buildPlatformerLevel({ map: { rows, legend }, enemies });
  }

  function buildBandit(id, x) {
    return { id, type: 'bandit', x, y: GROUND_TOP, facing: -1, visible: true };
  }

  it('does not pick an enemy that is behind a wall', () => {
    startPlatformerLevel(buildWallLevel('G', [buildBandit('bandido1', NEAR_ENEMY_X)]));
    expect(findAutoAimTarget(ORIGIN)).toBeNull();
  });

  it('picks the next enemy in sight when the nearest one is behind a wall', () => {
    startPlatformerLevel(buildWallLevel('G', [buildBandit('bandido1', NEAR_ENEMY_X), buildBandit('bandido2', BEHIND_ENEMY_X)]));
    const target = findAutoAimTarget(ORIGIN);
    expect(target.x).toBe(BEHIND_ENEMY_X);
  });

  it('still picks an enemy behind a block that lets shots pass', () => {
    startPlatformerLevel(buildWallLevel('C', [buildBandit('bandido1', NEAR_ENEMY_X)]));
    expect(findAutoAimTarget(ORIGIN).x).toBe(NEAR_ENEMY_X);
  });

  it('picks an enemy when the wall is not between the shooter and the enemy', () => {
    startPlatformerLevel(buildWallLevel('G', [buildBandit('bandido1', WALL_COLUMN - 1)]));
    expect(findAutoAimTarget(ORIGIN).x).toBe(WALL_COLUMN - 1);
  });
});

describe('building the direction of a shot', () => {
  const FORTY_FIVE_DEGREES = Math.PI / 4;

  it('goes straight in the facing direction without a target', () => {
    const aim = buildShotAim(ORIGIN, null, FACING_LEFT);
    expect(aim.velocityX).toBe(FACING_LEFT);
    expect(aim.velocityY).toBe(0);
    expect(aim.direction).toBe(FACING_LEFT);
    expect(aim.tiltAngle).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it('goes diagonally toward the target with a unit vector', () => {
    const aim = buildShotAim(ORIGIN, { x: ORIGIN.x + 3, y: ORIGIN.y + 3 }, FACING_RIGHT);
    expect(aim.velocityX).toBeCloseTo(Math.SQRT1_2, PRECISION_DIGITS);
    expect(aim.velocityY).toBeCloseTo(Math.SQRT1_2, PRECISION_DIGITS);
    expect(aim.direction).toBe(FACING_RIGHT);
    expect(aim.tiltAngle).toBeCloseTo(FORTY_FIVE_DEGREES, PRECISION_DIGITS);
  });

  it('tilts the other way when the shot goes up and to the left', () => {
    const aim = buildShotAim(ORIGIN, { x: ORIGIN.x - 3, y: ORIGIN.y + 3 }, FACING_RIGHT);
    expect(aim.direction).toBe(FACING_LEFT);
    expect(aim.tiltAngle).toBeCloseTo(-FORTY_FIVE_DEGREES, PRECISION_DIGITS);
  });

  it('keeps the facing as the sprite direction when the target is straight above', () => {
    const aim = buildShotAim(ORIGIN, { x: ORIGIN.x, y: ORIGIN.y + 3 }, FACING_LEFT);
    expect(aim.velocityY).toBeCloseTo(1, PRECISION_DIGITS);
    expect(aim.direction).toBe(FACING_LEFT);
  });

  it('goes straight when the target is exactly at the muzzle', () => {
    const aim = buildShotAim(ORIGIN, { ...ORIGIN }, FACING_RIGHT);
    expect(aim.velocityX).toBe(FACING_RIGHT);
    expect(aim.velocityY).toBe(0);
  });
});
