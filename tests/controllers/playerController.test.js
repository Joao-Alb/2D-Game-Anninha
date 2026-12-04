import { describe, it, expect, beforeEach } from 'vitest';
import { updatePlayer, damagePlayer } from '../../src/controllers/playerController.js';
import { startLevel, getPlayer } from '../../src/controllers/levelController.js';
import { pressKey, resetInput, setInputEnabled, setPointerLocked } from '../../src/controllers/inputController.js';
import { resetCamera, rotateCamera } from '../../src/controllers/cameraController.js';
import { PLAYER_SPEED } from '../../src/config/movement.js';
import { PLAYER_MAX_LIFE, PLAYER_INVULNERABLE_SECONDS } from '../../src/config/combat.js';
import { updateDamageTimers } from '../../src/controllers/damageController.js';
import { CAMERA_MOUSE_SENSITIVITY } from '../../src/config/thirdPersonCamera.js';
import { resetDamageFeedback, updateDamageFeedback, getDamageVignetteOpacity } from '../../src/controllers/damageFeedbackController.js';
import { DAMAGE_VIGNETTE_PEAK_OPACITY } from '../../src/config/damageFeedback.js';

const FRAME_SECONDS = 0.1;
const START_FACING = 1.25;
const QUARTER_TURN = Math.PI / 2;
const PRECISION_DIGITS = 5;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };

function buildLevel(overrides = {}) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: START_FACING },
    ...overrides,
  };
}

function turnCameraQuarterTurnRight() {
  rotateCamera(QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
}

describe('updatePlayer', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    setPointerLocked(true);
    startLevel(buildLevel());
  });

  it('moves away from the camera when W is pressed', () => {
    pressKey('KeyW');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().x).toBeCloseTo(0, PRECISION_DIGITS);
    expect(getPlayer().z).toBeCloseTo(-PLAYER_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('moves toward the camera when S is pressed', () => {
    pressKey('KeyS');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().z).toBeCloseTo(PLAYER_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('moves to the right of the camera when D is pressed', () => {
    pressKey('KeyD');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().x).toBeCloseTo(PLAYER_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('moves in proportion to the delta', () => {
    pressKey('KeyD');
    updatePlayer(FRAME_SECONDS / 2);
    const halfStep = getPlayer().x;
    updatePlayer(FRAME_SECONDS / 2);
    expect(getPlayer().x).toBeCloseTo(halfStep * 2, PRECISION_DIGITS);
  });

  it('does not move faster on the diagonal', () => {
    pressKey('KeyW');
    pressKey('KeyD');
    updatePlayer(FRAME_SECONDS);
    const travelled = Math.hypot(getPlayer().x, getPlayer().z);
    expect(travelled).toBeCloseTo(PLAYER_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('walks toward where the camera looks after the camera turns right', () => {
    turnCameraQuarterTurnRight();
    pressKey('KeyW');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().x).toBeCloseTo(PLAYER_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
    expect(getPlayer().z).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it('turns to face the direction of the movement', () => {
    pressKey('KeyD');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().facing).toBeCloseTo(QUARTER_TURN, PRECISION_DIGITS);
  });

  it('keeps the facing when standing still', () => {
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().facing).toBe(START_FACING);
  });

  it('marks the player as moving only while a direction is pressed', () => {
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().moving).toBe(false);
    pressKey('KeyW');
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().moving).toBe(true);
  });

  it('does not move when the delta is zero', () => {
    pressKey('KeyW');
    updatePlayer(0);
    expect(getPlayer().x).toBe(0);
    expect(getPlayer().z).toBe(0);
  });

  it('does not move while input is disabled', () => {
    pressKey('KeyW');
    setInputEnabled(false);
    updatePlayer(FRAME_SECONDS);
    expect(getPlayer().z).toBe(0);
    expect(getPlayer().moving).toBe(false);
  });

  it('is stopped by solid scenery', () => {
    const wall = { shape: 'box', size: { width: 10, height: 2, depth: 1 }, position: { x: 0, y: 1, z: -2 }, solid: true };
    startLevel(buildLevel({ scenery: [wall] }));
    pressKey('KeyW');
    for (let frame = 0; frame < 30; frame += 1) {
      updatePlayer(FRAME_SECONDS);
    }
    expect(getPlayer().z).toBeGreaterThan(-2);
  });

  it('is stopped by the level bounds', () => {
    startLevel(buildLevel({ bounds: { minX: -5, maxX: 5, minZ: -5, maxZ: 5 } }));
    pressKey('KeyW');
    for (let frame = 0; frame < 30; frame += 1) {
      updatePlayer(FRAME_SECONDS);
    }
    expect(getPlayer().z).toBeGreaterThanOrEqual(-5);
  });
});

describe('damagePlayer', () => {
  const DAMAGE = 10;

  beforeEach(() => {
    startLevel(buildLevel());
    resetDamageFeedback();
  });

  it('starts the damage feedback when the player is hurt', () => {
    damagePlayer(DAMAGE);
    expect(getDamageVignetteOpacity()).toBe(DAMAGE_VIGNETTE_PEAK_OPACITY);
  });

  it('does not restart the damage feedback while the player is invulnerable', () => {
    damagePlayer(DAMAGE);
    updateDamageFeedback(FRAME_SECONDS, true);
    const opacityAfterFirstHit = getDamageVignetteOpacity();
    damagePlayer(DAMAGE);
    expect(getDamageVignetteOpacity()).toBe(opacityAfterFirstHit);
  });

  it('starts with full life', () => {
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
    expect(getPlayer().maxLife).toBe(PLAYER_MAX_LIFE);
  });

  it('takes the damage from the life', () => {
    damagePlayer(DAMAGE);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('is invulnerable right after being hit', () => {
    damagePlayer(DAMAGE);
    expect(damagePlayer(DAMAGE)).toBe(false);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('can be hit again when the invulnerability ends', () => {
    damagePlayer(DAMAGE);
    updateDamageTimers(PLAYER_INVULNERABLE_SECONDS);
    damagePlayer(DAMAGE);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - 2 * DAMAGE);
  });

  it('never goes below zero life', () => {
    damagePlayer(PLAYER_MAX_LIFE * 3);
    expect(getPlayer().life).toBe(0);
  });
});
