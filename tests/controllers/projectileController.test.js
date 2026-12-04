import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  tryFirePlayerProjectile,
  updateProjectiles,
  getProjectiles,
  resetProjectiles,
  getPlayerWeaponType,
} from '../../src/controllers/projectileController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { resetCamera, rotateCamera } from '../../src/controllers/cameraController.js';
import { resetInput, setPointerLocked } from '../../src/controllers/inputController.js';
import { damageEnemy } from '../../src/controllers/enemyController.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { MAX_ALIVE_PROJECTILES, PROJECTILE_SPAWN_OFFSET } from '../../src/config/combat.js';
import { CAMERA_MOUSE_SENSITIVITY } from '../../src/config/thirdPersonCamera.js';

vi.mock('../../src/config/projectileTypes.js', () => ({
  PROJECTILE_TYPES: {
    slow: { speed: 10, radius: 0.5, damage: 3, maxDistance: 20, cooldown: 0.5, height: 1, color: 0, size: 0.3 },
    rapid: { speed: 10, radius: 0.5, damage: 3, maxDistance: 20, cooldown: 0, height: 1, color: 0, size: 0.3 },
  },
}));

const ROBOT = ENEMY_TYPES.robot;
const SLOW_SPEED = 10;
const SLOW_COOLDOWN = 0.5;
const SLOW_DAMAGE = 3;
const SLOW_MAX_DISTANCE = 20;
const SLOW_HEIGHT = 1;
const SMALL_STEP_SECONDS = 0.05;
const FRAME_SECONDS = 0.1;
const PRECISION_DIGITS = 5;
const QUARTER_TURN = Math.PI / 2;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const ENEMY_Z = -10;
const WALL_Z = -5;
const VERY_LONG_FRAME_SECONDS = 5;
const WALL = { shape: 'box', size: { width: 20, height: 2, depth: 1 }, position: { x: 0, y: 1, z: WALL_Z }, solid: true };

function buildLevel(overrides = {}) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    playerWeapon: 'slow',
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [],
    ...overrides,
  };
}

function buildEnemyAt(z) {
  return { id: 'robo1', type: 'robot', x: 0, z, facing: 0 };
}

function runFor(seconds) {
  const steps = Math.round(seconds / SMALL_STEP_SECONDS);
  for (let step = 0; step < steps; step += 1) {
    updateProjectiles(SMALL_STEP_SECONDS);
  }
}

function turnCameraQuarterTurnLeft() {
  setPointerLocked(true);
  rotateCamera(-QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
}

describe('tryFirePlayerProjectile', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    resetProjectiles();
    startLevel(buildLevel());
  });

  it('shoots away from the camera, starting a little in front of the player', () => {
    expect(tryFirePlayerProjectile()).toBe(true);
    const [projectile] = getProjectiles();
    expect(projectile.x).toBeCloseTo(0, PRECISION_DIGITS);
    expect(projectile.z).toBeCloseTo(-PROJECTILE_SPAWN_OFFSET, PRECISION_DIGITS);
    expect(projectile.y).toBe(SLOW_HEIGHT);
  });

  it('shoots in the direction of the camera yaw', () => {
    turnCameraQuarterTurnLeft();
    tryFirePlayerProjectile();
    updateProjectiles(FRAME_SECONDS);
    const [projectile] = getProjectiles();
    expect(projectile.x).toBeCloseTo(-PROJECTILE_SPAWN_OFFSET - SLOW_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
    expect(projectile.z).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it('turns the player to face the shot', () => {
    turnCameraQuarterTurnLeft();
    tryFirePlayerProjectile();
    expect(getPlayer().facing).toBeCloseTo(-QUARTER_TURN, PRECISION_DIGITS);
  });

  it('respects the cooldown between shots', () => {
    tryFirePlayerProjectile();
    expect(tryFirePlayerProjectile()).toBe(false);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('fires again after the cooldown passes', () => {
    tryFirePlayerProjectile();
    updateProjectiles(SLOW_COOLDOWN);
    expect(tryFirePlayerProjectile()).toBe(true);
    expect(getProjectiles()).toHaveLength(2);
  });

  it('does not fire when the level has no weapon', () => {
    startLevel(buildLevel({ playerWeapon: undefined }));
    expect(getPlayerWeaponType()).toBeNull();
    expect(tryFirePlayerProjectile()).toBe(false);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('forgets the projectiles and the cooldown when reset', () => {
    tryFirePlayerProjectile();
    resetProjectiles();
    expect(getProjectiles()).toHaveLength(0);
    expect(tryFirePlayerProjectile()).toBe(true);
  });
});

describe('projectile limit', () => {
  it('never keeps more projectiles alive than the limit', () => {
    resetInput();
    resetCamera();
    resetProjectiles();
    startLevel(buildLevel({ playerWeapon: 'rapid' }));
    for (let shot = 0; shot < MAX_ALIVE_PROJECTILES + 5; shot += 1) {
      tryFirePlayerProjectile();
    }
    expect(getProjectiles()).toHaveLength(MAX_ALIVE_PROJECTILES);
    expect(tryFirePlayerProjectile()).toBe(false);
  });
});

describe('updateProjectiles', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    resetProjectiles();
    startLevel(buildLevel());
  });

  it('moves in proportion to the delta', () => {
    tryFirePlayerProjectile();
    const startZ = getProjectiles()[0].z;
    updateProjectiles(FRAME_SECONDS);
    expect(getProjectiles()[0].z).toBeCloseTo(startZ - SLOW_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
    updateProjectiles(FRAME_SECONDS / 2);
    expect(getProjectiles()[0].z).toBeCloseTo(startZ - SLOW_SPEED * FRAME_SECONDS * 1.5, PRECISION_DIGITS);
  });

  it('does not move when the delta is zero', () => {
    tryFirePlayerProjectile();
    const startZ = getProjectiles()[0].z;
    updateProjectiles(0);
    expect(getProjectiles()[0].z).toBe(startZ);
  });

  it('disappears after the max distance', () => {
    tryFirePlayerProjectile();
    runFor(SLOW_MAX_DISTANCE / SLOW_SPEED - 0.5);
    expect(getProjectiles()).toHaveLength(1);
    runFor(1);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('disappears when it leaves the level bounds', () => {
    startLevel(buildLevel({ bounds: { minX: -50, maxX: 50, minZ: -3, maxZ: 50 } }));
    tryFirePlayerProjectile();
    runFor(1);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('disappears when it hits a solid', () => {
    startLevel(buildLevel({ scenery: [WALL] }));
    tryFirePlayerProjectile();
    runFor(0.2);
    expect(getProjectiles()).toHaveLength(1);
    runFor(0.8);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('does not cross a thin solid in one long frame', () => {
    startLevel(buildLevel({ scenery: [WALL], enemies: [buildEnemyAt(ENEMY_Z)] }));
    tryFirePlayerProjectile();
    updateProjectiles(VERY_LONG_FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(0);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife);
  });

  it('hits an enemy, takes its life and disappears', () => {
    startLevel(buildLevel({ enemies: [buildEnemyAt(ENEMY_Z)] }));
    tryFirePlayerProjectile();
    runFor(1.5);
    expect(getProjectiles()).toHaveLength(0);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife - SLOW_DAMAGE);
  });

  it('hits using the enemy radius and not only its center', () => {
    const enemy = { ...buildEnemyAt(ENEMY_Z), x: ROBOT.radius };
    startLevel(buildLevel({ enemies: [enemy] }));
    tryFirePlayerProjectile();
    runFor(1.5);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife - SLOW_DAMAGE);
  });

  it('misses an enemy that is out of the way', () => {
    const enemy = { ...buildEnemyAt(ENEMY_Z), x: ROBOT.radius + 5 };
    startLevel(buildLevel({ enemies: [enemy] }));
    tryFirePlayerProjectile();
    runFor(1.5);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife);
  });

  it('goes through a defeated enemy without hurting it', () => {
    startLevel(buildLevel({ enemies: [buildEnemyAt(ENEMY_Z)] }));
    const enemy = getActorById('robo1');
    damageEnemy(enemy, ROBOT.maxLife);
    tryFirePlayerProjectile();
    runFor(1.2);
    expect(enemy.state).toBe(ENEMY_STATES.defeated);
    expect(enemy.life).toBe(0);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('goes through an invisible enemy without hurting it', () => {
    startLevel(buildLevel({ enemies: [{ ...buildEnemyAt(ENEMY_Z), visible: false }] }));
    tryFirePlayerProjectile();
    runFor(1.2);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('hits the enemy once it becomes visible', () => {
    startLevel(buildLevel({ enemies: [{ ...buildEnemyAt(ENEMY_Z), visible: false }] }));
    getActorById('robo1').visible = true;
    tryFirePlayerProjectile();
    runFor(1.5);
    expect(getActorById('robo1').life).toBe(ROBOT.maxLife - SLOW_DAMAGE);
  });

  it('defeats the enemy with enough hits', () => {
    startLevel(buildLevel({ playerWeapon: 'rapid', enemies: [buildEnemyAt(ENEMY_Z)] }));
    const shotsToDefeat = Math.ceil(ROBOT.maxLife / SLOW_DAMAGE);
    for (let shot = 0; shot < shotsToDefeat; shot += 1) {
      tryFirePlayerProjectile();
      runFor(1.5);
    }
    expect(getActorById('robo1').state).toBe(ENEMY_STATES.defeated);
  });
});
