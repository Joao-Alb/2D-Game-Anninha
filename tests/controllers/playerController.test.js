import { describe, it, expect, beforeEach } from 'vitest';
import { updatePlayer } from '../../src/controllers/playerController.js';
import { startLevel, getPlayer } from '../../src/controllers/levelController.js';
import { pressKey, resetInput, setInputEnabled } from '../../src/controllers/inputController.js';
import { resetCamera, setCameraControlActive, rotateCamera } from '../../src/controllers/cameraController.js';
import { PLAYER_SPEED, MAX_FRAME_DELTA_SECONDS } from '../../src/config/movement.js';
import { CAMERA_MOUSE_SENSITIVITY } from '../../src/config/thirdPersonCamera.js';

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
    setCameraControlActive(true);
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

  it('limits the step of a very long frame', () => {
    pressKey('KeyS');
    updatePlayer(MAX_FRAME_DELTA_SECONDS * 50);
    expect(getPlayer().z).toBeCloseTo(PLAYER_SPEED * MAX_FRAME_DELTA_SECONDS, PRECISION_DIGITS);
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
