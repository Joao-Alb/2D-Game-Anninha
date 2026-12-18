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
import { MAX_ALIVE_PROJECTILES } from '../../src/config/platformer/weapons.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { buildPlatformerLevel, buildMapRows, TEST_LEGEND, GROUND_TOP, MAP_COLUMNS } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 0.05;
const FAR_ENEMY_X = 30;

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

  it('flies straight without changing height', () => {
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

  it('flies over a caterpillar when fired from a platform above it', () => {
    startWithEnemyAt(12);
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
