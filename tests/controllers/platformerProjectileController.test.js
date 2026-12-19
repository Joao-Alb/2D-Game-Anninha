import { describe, it, expect, beforeEach } from 'vitest';
import {
  tryFirePlatformerProjectile,
  updatePlatformerProjectiles,
  resetPlatformerProjectiles,
  getPlatformerProjectiles,
  getPlatformerWeapon,
} from '../../src/controllers/platformerProjectileController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { getPlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { stepBody } from '../../src/controllers/platformerBodyController.js';
import { isSolidAt } from '../../src/controllers/platformerMapController.js';
import { MAX_ALIVE_PROJECTILES, AUTO_AIM_RANGE, SHOT_FACING_HOLD_SECONDS } from '../../src/config/platformer/weapons.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import {
  buildPlatformerLevel,
  buildMapRows,
  buildMapRowsWithWall,
  buildMapRowsFromHeights,
  TEST_LEGEND,
  GROUND_TOP,
  MAP_COLUMNS,
} from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 0.05;
const FAR_ENEMY_X = 30;
const PHYSICS_FRAME_SECONDS = 1 / 60;
const RUN_RIGHT = { moveX: 1, jumpPressed: false };

function startWithEnemyAt(x, overrides = {}) {
  const enemy = { id: 'taturana1', type: 'caterpillar', x, y: GROUND_TOP, facing: 1, visible: true };
  startPlatformerLevel(buildPlatformerLevel({ enemies: [enemy], ...overrides }));
  resetPlatformerProjectiles();
}

function flyFor(seconds) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    updatePlatformerProjectiles(FRAME_SECONDS);
  }
}

describe('player projectiles', () => {
  beforeEach(() => startWithEnemyAt(FAR_ENEMY_X));

  it('fires in front of the player in the direction they face', () => {
    getPlatformerPlayer().facing = 1;
    expect(tryFirePlatformerProjectile()).toBe(true);
    const [projectile] = getPlatformerProjectiles();
    expect(projectile.direction).toBe(1);
    expect(projectile.x).toBeGreaterThan(getPlatformerPlayer().x);
    expect(projectile.y).toBeGreaterThan(GROUND_TOP);
  });

  it('fires to the left when the player faces left', () => {
    getPlatformerPlayer().facing = -1;
    tryFirePlatformerProjectile();
    const [projectile] = getPlatformerProjectiles();
    expect(projectile.direction).toBe(-1);
    expect(projectile.x).toBeLessThan(getPlatformerPlayer().x);
  });

  it('flies straight without changing height when no enemy is in range', () => {
    tryFirePlatformerProjectile();
    const [projectile] = getPlatformerProjectiles();
    const startY = projectile.y;
    const startX = projectile.x;
    updatePlatformerProjectiles(FRAME_SECONDS);
    expect(projectile.y).toBe(startY);
    expect(projectile.x).toBeGreaterThan(startX);
  });

  it('respects the cooldown between shots', () => {
    expect(tryFirePlatformerProjectile()).toBe(true);
    expect(tryFirePlatformerProjectile()).toBe(false);
    updatePlatformerProjectiles(getPlatformerWeapon().cooldown);
    expect(tryFirePlatformerProjectile()).toBe(true);
  });

  it('never has more projectiles than the limit', () => {
    for (let shot = 0; shot < MAX_ALIVE_PROJECTILES * 2; shot += 1) {
      tryFirePlatformerProjectile();
      updatePlatformerProjectiles(getPlatformerWeapon().cooldown);
    }
    expect(getPlatformerProjectiles().length).toBeLessThanOrEqual(MAX_ALIVE_PROJECTILES);
  });

  it('disappears after its maximum distance', () => {
    getPlatformerPlayer().x = 1;
    getPlatformerPlayer().facing = 1;
    startWithEnemyAt(MAP_COLUMNS + 50);
    tryFirePlatformerProjectile();
    flyFor(getPlatformerWeapon().maxDistance / getPlatformerWeapon().speed + 0.5);
    expect(getPlatformerProjectiles()).toHaveLength(0);
  });

  it('disappears when it leaves the map', () => {
    getPlatformerPlayer().facing = -1;
    getPlatformerPlayer().x = 1;
    tryFirePlatformerProjectile();
    flyFor(0.5);
    expect(getPlatformerProjectiles()).toHaveLength(0);
  });

  it('does not fire when the level has no weapon', () => {
    startPlatformerLevel(buildPlatformerLevel({ playerWeapon: undefined }));
    resetPlatformerProjectiles();
    expect(tryFirePlatformerProjectile()).toBe(false);
  });
});

describe('player projectiles hitting things', () => {
  it('damages the caterpillar it reaches and disappears', () => {
    startWithEnemyAt(12);
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife - getPlatformerWeapon().damage);
    expect(getPlatformerProjectiles()).toHaveLength(0);
  });

  it('flies through a hidden caterpillar', () => {
    startWithEnemyAt(12, {});
    getPlatformerEnemies()[0].visible = false;
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife);
  });

  it('flies over a caterpillar that is out of the auto aim range', () => {
    startWithEnemyAt(FAR_ENEMY_X);
    getPlatformerPlayer().y = GROUND_TOP + 3;
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife);
  });

  it('stops against a solid wall', () => {
    const rows = buildMapRows().map((row, index) => (index === 6 || index === 5 ? `${row.slice(0, 9)}G${row.slice(10)}` : row));
    startWithEnemyAt(FAR_ENEMY_X, { map: { rows, legend: TEST_LEGEND } });
    getPlatformerPlayer().y = GROUND_TOP;
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerProjectiles()).toHaveLength(0);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife);
  });

  it('flies through a solid block that lets shots pass and hits the enemy behind it', () => {
    const legend = { ...TEST_LEGEND, c: { tileIndex: null, solid: true, shotsPass: true } };
    const rows = buildMapRows().map((row, index) => (index === 5 ? `${row.slice(0, 9)}c${row.slice(10)}` : row));
    startWithEnemyAt(16, { map: { rows, legend } });
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife - getPlatformerWeapon().damage);
  });
});

describe('player projectiles and npcs', () => {
  const NPC_X = 10;

  it('flies through an npc without being stopped', () => {
    const npc = { id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP, facing: 1, visible: true };
    startWithEnemyAt(FAR_ENEMY_X, { npcs: [npc] });
    getPlatformerPlayer().x = NPC_X - 3;
    getPlatformerPlayer().facing = 1;
    tryFirePlatformerProjectile();
    flyFor(0.5);
    expect(getPlatformerProjectiles()[0].x).toBeGreaterThan(NPC_X + 1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife);
  });
});

describe('player projectiles with auto aim', () => {
  const PLAYER_X = 10;
  const NEAR_DISTANCE = 4;
  const MIDDLE_DISTANCE = 7;
  const PRECISION_DIGITS = 5;
  const SHOT_HEIGHT_ABOVE_FEET = 2;
  const GLUED_DISTANCE = 0.3;
  const WALL_DISTANCE = 2;

  function buildEnemy(id, x, overrides = {}) {
    return { id, type: 'caterpillar', x, y: GROUND_TOP, facing: 1, visible: true, ...overrides };
  }

  function startWithEnemies(enemies, playerFacing = 1) {
    startPlatformerLevel(buildPlatformerLevel({ enemies, player: { actorId: 'ela', x: PLAYER_X, y: GROUND_TOP, facing: playerFacing } }));
    resetPlatformerProjectiles();
  }

  function fireAndGetProjectile() {
    tryFirePlatformerProjectile();
    return getPlatformerProjectiles()[0];
  }

  it('aims at the nearest living enemy even when the player faces the other way', () => {
    startWithEnemies([buildEnemy('far', PLAYER_X + MIDDLE_DISTANCE), buildEnemy('near', PLAYER_X - NEAR_DISTANCE)], 1);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeLessThan(0);
    expect(projectile.direction).toBe(-1);
    expect(getPlatformerPlayer().facing).toBe(-1);
    expect(projectile.x).toBeLessThan(PLAYER_X);
  });

  it('shoots with a unit direction so the speed is the same in every angle', () => {
    startWithEnemies([buildEnemy('high', PLAYER_X + NEAR_DISTANCE, { y: GROUND_TOP + SHOT_HEIGHT_ABOVE_FEET })]);
    const projectile = fireAndGetProjectile();
    expect(Math.hypot(projectile.velocityX, projectile.velocityY)).toBeCloseTo(1, PRECISION_DIGITS);
    expect(projectile.velocityY).toBeGreaterThan(0);
    expect(projectile.tiltAngle).toBeGreaterThan(0);
  });

  it('tilts the shot down when the enemy is below the muzzle', () => {
    startWithEnemies([buildEnemy('low', PLAYER_X + NEAR_DISTANCE)]);
    getPlatformerPlayer().y = GROUND_TOP + SHOT_HEIGHT_ABOVE_FEET;
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityY).toBeLessThan(0);
    expect(projectile.tiltAngle).toBeLessThan(0);
  });

  it('ignores a defeated enemy and aims at the next one', () => {
    startWithEnemies([buildEnemy('dead', PLAYER_X - NEAR_DISTANCE), buildEnemy('alive', PLAYER_X + MIDDLE_DISTANCE)]);
    getPlatformerEnemies()[0].life = 0;
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeGreaterThan(0);
    expect(getPlatformerPlayer().facing).toBe(1);
  });

  it('ignores a hidden enemy and aims at the next one', () => {
    startWithEnemies([buildEnemy('hidden', PLAYER_X - NEAR_DISTANCE, { visible: false }), buildEnemy('shown', PLAYER_X + MIDDLE_DISTANCE)]);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeGreaterThan(0);
  });

  it('shoots straight where the player faces when there is no enemy to aim at', () => {
    startWithEnemies([buildEnemy('hidden', PLAYER_X + NEAR_DISTANCE, { visible: false })], -1);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBe(-1);
    expect(projectile.velocityY).toBe(0);
    expect(projectile.tiltAngle).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it('shoots straight when the nearest enemy is out of the aim range', () => {
    startWithEnemies([buildEnemy('far', PLAYER_X - AUTO_AIM_RANGE - 1)], 1);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBe(1);
    expect(projectile.velocityY).toBe(0);
    expect(getPlatformerPlayer().facing).toBe(1);
  });

  it('shoots straight up when the enemy is right above the player', () => {
    startWithEnemies([buildEnemy('above', PLAYER_X, { y: GROUND_TOP + SHOT_HEIGHT_ABOVE_FEET })]);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityY).toBeGreaterThan(0);
    expect(Math.abs(projectile.direction)).toBe(1);
  });

  it('hits an enemy standing on a step above, where a straight shot would hit the wall', () => {
    const STEP_COLUMN = 18;
    const STEP_HEIGHT = GROUND_TOP + 1;
    const heights = Array.from({ length: MAP_COLUMNS }, (_, column) => (column < STEP_COLUMN ? GROUND_TOP : STEP_HEIGHT));
    const map = { rows: buildMapRowsFromHeights(heights), legend: TEST_LEGEND };
    const bandit = { id: 'bandido1', type: 'bandit', x: STEP_COLUMN + 3, y: STEP_HEIGHT, facing: -1, visible: true };
    startPlatformerLevel(buildPlatformerLevel({ map, enemies: [bandit], player: { actorId: 'ela', x: PLAYER_X, y: GROUND_TOP, facing: 1 } }));
    resetPlatformerProjectiles();
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.bandit.maxLife - getPlatformerWeapon().damage);
  });

  it('shoots toward an enemy glued to the player, not backwards, even when the enemy is closer than the muzzle', () => {
    startWithEnemies([buildEnemy('glued', PLAYER_X + GLUED_DISTANCE)]);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeGreaterThan(0);
    expect(projectile.direction).toBe(1);
    expect(getPlatformerPlayer().facing).toBe(1);
  });

  it('shoots toward an enemy glued behind the player, turning her around', () => {
    startWithEnemies([buildEnemy('glued', PLAYER_X - GLUED_DISTANCE)], 1);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeLessThan(0);
    expect(projectile.direction).toBe(-1);
    expect(getPlatformerPlayer().facing).toBe(-1);
    expect(projectile.x).toBeLessThan(PLAYER_X);
  });

  it('aims from the center of the player and starts the shot at the muzzle', () => {
    const weapon = getPlatformerWeapon();
    startWithEnemies([buildEnemy('high', PLAYER_X + NEAR_DISTANCE, { y: GROUND_TOP + SHOT_HEIGHT_ABOVE_FEET })]);
    const player = getPlatformerPlayer();
    const shooterY = player.y + player.height * weapon.spawnHeightRatio;
    const [enemy] = getPlatformerEnemies();
    const targetY = enemy.y + enemy.height / 2;
    const distance = Math.hypot(enemy.x - player.x, targetY - shooterY);
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBeCloseTo((enemy.x - player.x) / distance, PRECISION_DIGITS);
    expect(projectile.velocityY).toBeCloseTo((targetY - shooterY) / distance, PRECISION_DIGITS);
    expect(projectile.x).toBeCloseTo(player.x + weapon.spawnOffset, PRECISION_DIGITS);
    expect(projectile.y).toBeCloseTo(shooterY, PRECISION_DIGITS);
  });

  it('gives the projectile only the fields it needs', () => {
    startWithEnemies([buildEnemy('near', PLAYER_X + NEAR_DISTANCE)]);
    const projectile = fireAndGetProjectile();
    expect(Object.keys(projectile).sort()).toEqual(['direction', 'tiltAngle', 'travelled', 'velocityX', 'velocityY', 'x', 'y']);
    expect(projectile.travelled).toBe(0);
  });

  it('does not aim at an enemy behind a wall and shoots straight instead', () => {
    const rows = buildMapRowsWithWall(PLAYER_X + WALL_DISTANCE, 'G');
    const bandit = { id: 'bandido1', type: 'bandit', x: PLAYER_X + NEAR_DISTANCE, y: GROUND_TOP, facing: -1, visible: true };
    startPlatformerLevel(
      buildPlatformerLevel({ map: { rows, legend: TEST_LEGEND }, enemies: [bandit], player: { actorId: 'ela', x: PLAYER_X, y: GROUND_TOP, facing: -1 } }),
    );
    resetPlatformerProjectiles();
    const projectile = fireAndGetProjectile();
    expect(projectile.velocityX).toBe(-1);
    expect(projectile.velocityY).toBe(0);
    expect(getPlatformerPlayer().facing).toBe(-1);
  });

  it('keeps the player turned toward the shot for a short time while she runs the other way', () => {
    startWithEnemies([buildEnemy('behind', PLAYER_X - NEAR_DISTANCE)], 1);
    const player = getPlatformerPlayer();
    fireAndGetProjectile();
    expect(player.facingHoldRemaining).toBe(SHOT_FACING_HOLD_SECONDS);
    stepBody(player, RUN_RIGHT, PHYSICS_FRAME_SECONDS, isSolidAt);
    expect(player.facing).toBe(-1);
    const framesToWait = Math.ceil(SHOT_FACING_HOLD_SECONDS / PHYSICS_FRAME_SECONDS);
    for (let frame = 0; frame < framesToWait; frame += 1) {
      stepBody(player, RUN_RIGHT, PHYSICS_FRAME_SECONDS, isSolidAt);
    }
    expect(player.facing).toBe(1);
  });

  it('does not hold the facing when there is no target to turn toward', () => {
    startWithEnemies([buildEnemy('hidden', PLAYER_X - NEAR_DISTANCE, { visible: false })], 1);
    fireAndGetProjectile();
    expect(getPlatformerPlayer().facingHoldRemaining).toBe(0);
  });

  it('removes a shot that dives below the bottom of the map', () => {
    const EMPTY_MAP_HEIGHT = 0;
    const DEEP_ENEMY_Y = -6;
    const map = { rows: buildMapRowsFromHeights(Array(MAP_COLUMNS).fill(EMPTY_MAP_HEIGHT)), legend: TEST_LEGEND };
    const enemy = buildEnemy('deep', PLAYER_X + NEAR_DISTANCE, { y: DEEP_ENEMY_Y });
    startPlatformerLevel(buildPlatformerLevel({ map, enemies: [enemy], player: { actorId: 'ela', x: PLAYER_X, y: SHOT_HEIGHT_ABOVE_FEET, facing: 1 } }));
    resetPlatformerProjectiles();
    tryFirePlatformerProjectile();
    flyFor(1);
    expect(getPlatformerProjectiles()).toHaveLength(0);
    expect(getPlatformerEnemies()[0].life).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.maxLife);
  });
});
