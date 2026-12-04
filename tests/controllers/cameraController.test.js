import { describe, it, expect, beforeEach } from 'vitest';
import {
  resetCamera,
  rotateCamera,
  getCameraYaw,
  getCameraForward,
  getCameraRight,
  getCameraPitch,
  getCameraPose,
  getFollowPose,
  blendCameraPoses,
  setCameraOverride,
} from '../../src/controllers/cameraController.js';
import { resetDamageFeedback, triggerDamageFeedback, updateDamageFeedback } from '../../src/controllers/damageFeedbackController.js';
import { CAMERA_SHAKE_SECONDS, CAMERA_SHAKE_AMPLITUDE } from '../../src/config/damageFeedback.js';
import { startLevel } from '../../src/controllers/levelController.js';
import { PROJECTILE_TYPES } from '../../src/config/projectileTypes.js';
import { resetInput, setInputEnabled, setPointerLocked } from '../../src/controllers/inputController.js';
import {
  CAMERA_DISTANCE,
  CAMERA_LOOK_HEIGHT,
  CAMERA_AIM_LOOK_AHEAD,
  CAMERA_SHOULDER_OFFSET,
  CAMERA_DEFAULT_YAW,
  CAMERA_DEFAULT_PITCH,
  CAMERA_MIN_PITCH,
  CAMERA_MAX_PITCH,
  CAMERA_MOUSE_SENSITIVITY,
} from '../../src/config/thirdPersonCamera.js';

const TARGET = { x: 10, z: -4 };
const HUGE_MOVEMENT = 1000000;
const SMALL_MOVEMENT = 10;
const QUARTER_TURN = Math.PI / 2;
const PRECISION_DIGITS = 5;
const OVERRIDE_POSE = { position: { x: 1, y: 2, z: 3 }, lookAt: { x: 4, y: 5, z: 6 } };
const TARGET_POSE = { position: { x: 0.1, y: 0.7, z: 9 }, lookAt: { x: 3, y: 0.3, z: 8 } };

describe('cameraController', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    resetDamageFeedback();
    setPointerLocked(true);
  });

  it('starts with the default yaw and pitch', () => {
    expect(getCameraYaw()).toBe(CAMERA_DEFAULT_YAW);
    expect(getCameraPitch()).toBe(CAMERA_DEFAULT_PITCH);
  });

  it('accumulates the yaw across mouse movements', () => {
    rotateCamera(SMALL_MOVEMENT, 0);
    const yawAfterOneMove = getCameraYaw();
    rotateCamera(SMALL_MOVEMENT, 0);
    expect(yawAfterOneMove).toBeLessThan(CAMERA_DEFAULT_YAW);
    expect(getCameraYaw()).toBeCloseTo(yawAfterOneMove * 2, PRECISION_DIGITS);
  });

  it('turns the opposite way when the mouse moves left', () => {
    rotateCamera(-SMALL_MOVEMENT, 0);
    expect(getCameraYaw()).toBeGreaterThan(CAMERA_DEFAULT_YAW);
  });

  it('never goes above the maximum pitch', () => {
    rotateCamera(0, HUGE_MOVEMENT);
    expect(getCameraPitch()).toBe(CAMERA_MAX_PITCH);
  });

  it('never goes below the minimum pitch', () => {
    rotateCamera(0, -HUGE_MOVEMENT);
    expect(getCameraPitch()).toBe(CAMERA_MIN_PITCH);
  });

  it('ignores the mouse while the pointer is not locked', () => {
    setPointerLocked(false);
    rotateCamera(SMALL_MOVEMENT, SMALL_MOVEMENT);
    expect(getCameraYaw()).toBe(CAMERA_DEFAULT_YAW);
    expect(getCameraPitch()).toBe(CAMERA_DEFAULT_PITCH);
  });

  it('ignores the mouse while input is disabled', () => {
    setInputEnabled(false);
    rotateCamera(SMALL_MOVEMENT, SMALL_MOVEMENT);
    expect(getCameraYaw()).toBe(CAMERA_DEFAULT_YAW);
  });

  it('puts the camera behind, above and to the right of the target with yaw zero', () => {
    const pose = getCameraPose(TARGET);
    expect(pose.position.x).toBeCloseTo(TARGET.x + CAMERA_SHOULDER_OFFSET, PRECISION_DIGITS);
    expect(pose.position.z).toBeGreaterThan(TARGET.z);
    expect(pose.position.y).toBeGreaterThan(CAMERA_LOOK_HEIGHT);
  });

  it('looks ahead of the target at the look height with yaw zero', () => {
    const { lookAt } = getCameraPose(TARGET);
    expect(lookAt.x).toBeCloseTo(TARGET.x, PRECISION_DIGITS);
    expect(lookAt.y).toBe(CAMERA_LOOK_HEIGHT);
    expect(lookAt.z).toBeCloseTo(TARGET.z - CAMERA_AIM_LOOK_AHEAD, PRECISION_DIGITS);
  });

  it('looks at the height where the weapon shoots', () => {
    expect(CAMERA_LOOK_HEIGHT).toBe(PROJECTILE_TYPES.popcorn.height);
  });

  it('keeps the configured distance behind the target', () => {
    const { position } = getCameraPose(TARGET);
    const horizontalBehind = position.z - TARGET.z;
    expect(horizontalBehind).toBeCloseTo(CAMERA_DISTANCE * Math.cos(CAMERA_DEFAULT_PITCH), PRECISION_DIGITS);
  });

  it('aims at the target line: the look point sits on the line the projectile follows', () => {
    rotateCamera(-QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
    const { lookAt } = getCameraPose(TARGET);
    const forward = getCameraForward();
    expect(lookAt.x).toBeCloseTo(TARGET.x + forward.x * CAMERA_AIM_LOOK_AHEAD, PRECISION_DIGITS);
    expect(lookAt.z).toBeCloseTo(TARGET.z + forward.z * CAMERA_AIM_LOOK_AHEAD, PRECISION_DIGITS);
  });

  it('moves the camera behind and to the right of the target with a quarter turn of yaw', () => {
    rotateCamera(-QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
    const pose = getCameraPose(TARGET);
    const horizontalBehind = CAMERA_DISTANCE * Math.cos(CAMERA_DEFAULT_PITCH);
    expect(getCameraYaw()).toBeCloseTo(QUARTER_TURN, PRECISION_DIGITS);
    expect(pose.position.x).toBeCloseTo(TARGET.x + horizontalBehind, PRECISION_DIGITS);
    expect(pose.position.z).toBeCloseTo(TARGET.z - CAMERA_SHOULDER_OFFSET, PRECISION_DIGITS);
  });

  it('looks toward the left of the screen on the x axis with a quarter turn of yaw', () => {
    rotateCamera(-QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
    const { lookAt } = getCameraPose(TARGET);
    expect(lookAt.x).toBeCloseTo(TARGET.x - CAMERA_AIM_LOOK_AHEAD, PRECISION_DIGITS);
    expect(lookAt.z).toBeCloseTo(TARGET.z, PRECISION_DIGITS);
  });

  it('returns the override pose instead of following the target', () => {
    setCameraOverride(OVERRIDE_POSE);
    expect(getCameraPose(TARGET)).toEqual(OVERRIDE_POSE);
  });

  it('follows the target again when the override is removed', () => {
    setCameraOverride(OVERRIDE_POSE);
    setCameraOverride(null);
    expect(getCameraPose(TARGET)).not.toEqual(OVERRIDE_POSE);
  });

  it('resets yaw, pitch and override', () => {
    rotateCamera(SMALL_MOVEMENT, SMALL_MOVEMENT);
    setCameraOverride(OVERRIDE_POSE);
    resetCamera();
    expect(getCameraYaw()).toBe(CAMERA_DEFAULT_YAW);
    expect(getCameraPitch()).toBe(CAMERA_DEFAULT_PITCH);
    expect(getCameraPose(TARGET)).not.toEqual(OVERRIDE_POSE);
  });

  it('points forward away from the camera and right of it with yaw zero', () => {
    expect(getCameraForward().x).toBeCloseTo(0, PRECISION_DIGITS);
    expect(getCameraForward().z).toBeCloseTo(-1, PRECISION_DIGITS);
    expect(getCameraRight().x).toBeCloseTo(1, PRECISION_DIGITS);
    expect(getCameraRight().z).toBeCloseTo(0, PRECISION_DIGITS);
  });

  it('turns forward and right together when the camera turns', () => {
    rotateCamera(-QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY, 0);
    expect(getCameraForward().x).toBeCloseTo(-1, PRECISION_DIGITS);
    expect(getCameraForward().z).toBeCloseTo(0, PRECISION_DIGITS);
    expect(getCameraRight().z).toBeCloseTo(-1, PRECISION_DIGITS);
  });
});

describe('camera shake', () => {
  const SHAKE_FRAME_SECONDS = 0.05;

  beforeEach(() => {
    startLevel({ player: { actorId: 'ela', x: 0, z: 0, facing: 0 } });
    resetInput();
    resetCamera();
    resetDamageFeedback();
  });

  it('keeps the follow pose when nothing hit the player', () => {
    expect(getCameraPose(TARGET)).toEqual(getFollowPose(TARGET));
  });

  it('moves the camera away from the follow pose after a hit', () => {
    triggerDamageFeedback();
    updateDamageFeedback(SHAKE_FRAME_SECONDS, true);
    const shaken = getCameraPose(TARGET);
    const calm = getFollowPose(TARGET);
    expect(shaken.position).not.toEqual(calm.position);
    expect(Math.abs(shaken.position.y - calm.position.y)).toBeLessThanOrEqual(CAMERA_SHAKE_AMPLITUDE);
  });

  it('keeps the look point steady while shaking', () => {
    triggerDamageFeedback();
    updateDamageFeedback(SHAKE_FRAME_SECONDS, true);
    expect(getCameraPose(TARGET).lookAt).toEqual(getFollowPose(TARGET).lookAt);
  });

  it('goes back to the follow pose when the shake is over', () => {
    triggerDamageFeedback();
    updateDamageFeedback(CAMERA_SHAKE_SECONDS, true);
    expect(getCameraPose(TARGET)).toEqual(getFollowPose(TARGET));
  });

  it('does not shake during a cutscene override', () => {
    setCameraOverride(OVERRIDE_POSE);
    triggerDamageFeedback();
    updateDamageFeedback(SHAKE_FRAME_SECONDS, true);
    expect(getCameraPose(TARGET)).toBe(OVERRIDE_POSE);
  });

  it('never shakes the follow pose used to blend out of a cutscene', () => {
    const calmPose = getFollowPose(TARGET);
    triggerDamageFeedback();
    updateDamageFeedback(SHAKE_FRAME_SECONDS, true);
    expect(getFollowPose(TARGET)).toEqual(calmPose);
  });
});

describe('camera poses for cutscenes', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    resetDamageFeedback();
  });

  it('keeps the follow pose available while an override is set', () => {
    const followPose = getCameraPose(TARGET);
    setCameraOverride(OVERRIDE_POSE);
    expect(getFollowPose(TARGET)).toEqual(followPose);
    expect(getCameraPose(TARGET)).toBe(OVERRIDE_POSE);
  });

  it('blends two poses point by point', () => {
    const from = { position: { x: 0, y: 0, z: 0 }, lookAt: { x: 10, y: 10, z: 10 } };
    const to = { position: { x: 4, y: 8, z: 12 }, lookAt: { x: 20, y: 30, z: 50 } };
    expect(blendCameraPoses(from, to, 0.5)).toEqual({
      position: { x: 2, y: 4, z: 6 },
      lookAt: { x: 15, y: 20, z: 30 },
    });
  });

  it('reaches the destination pose when the ratio is one', () => {
    expect(blendCameraPoses(OVERRIDE_POSE, TARGET_POSE, 1)).toEqual(TARGET_POSE);
  });
});
