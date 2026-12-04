import { describe, it, expect, beforeEach } from 'vitest';
import { updateCombat } from '../../src/controllers/combatController.js';
import { getProjectiles, resetProjectiles } from '../../src/controllers/projectileController.js';
import { damagePlayer } from '../../src/controllers/playerController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { resetCamera } from '../../src/controllers/cameraController.js';
import {
  resetInput,
  pressKey,
  releaseKey,
  setInputEnabled,
  setPointerLocked,
  pressMouseButton,
} from '../../src/controllers/inputController.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { HIT_FLASH_SECONDS } from '../../src/config/combat.js';

const ROBOT = ENEMY_TYPES.robot;
const FRAME_SECONDS = 0.1;
const DAMAGE = 5;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };

function buildLevel() {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    playerWeapon: 'popcorn',
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [{ id: 'robo1', type: 'robot', x: ROBOT.aggroRange - 1, z: 0, facing: 0 }],
  };
}

describe('updateCombat', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    resetProjectiles();
    startLevel(buildLevel());
  });

  it('fires a projectile when the action key is touched', () => {
    pressKey('Space');
    updateCombat(FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('fires a projectile when the mouse is clicked with the pointer locked', () => {
    setPointerLocked(true);
    pressMouseButton(0);
    updateCombat(FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('does not fire without an action', () => {
    updateCombat(FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('fires only once per touch of the key', () => {
    pressKey('Space');
    updateCombat(FRAME_SECONDS);
    releaseKey('Space');
    updateCombat(FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(1);
  });

  it('does not fire while the input is disabled', () => {
    setInputEnabled(false);
    pressKey('Space');
    updateCombat(FRAME_SECONDS);
    expect(getProjectiles()).toHaveLength(0);
  });

  it('wakes up the enemies near the player', () => {
    updateCombat(FRAME_SECONDS);
    expect(getActorById('robo1').state).toBe(ENEMY_STATES.chasing);
  });

  it('counts the invulnerability and the hit flash down', () => {
    damagePlayer(DAMAGE);
    updateCombat(HIT_FLASH_SECONDS);
    expect(getPlayer().hitFlashRemaining).toBe(0);
  });
});
