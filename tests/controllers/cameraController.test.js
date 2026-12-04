import { describe, it, expect, beforeEach } from 'vitest';
import {
  resetCamera,
  rotateCamera,
  getCameraYaw,
  getCameraForward,
  getCameraRight,
  getCameraPitch,
  getCameraPose,
  setCameraOverride,
} from '../../src/controllers/cameraController.js';
import { resetInput, setInputEnabled, setPointerLocked } from '../../src/controllers/inputController.js';
import {
  CAMERA_DISTANCE,
  CAMERA_LOOK_HEIGHT,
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

describe('cameraController', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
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

  it('puts the camera behind and above the target with yaw zero', () => {
    const pose = getCameraPose(TARGET);
    expect(pose.position.x).toBeCloseTo(TARGET.x, PRECISION_DIGITS);
    expect(pose.position.z).toBeGreaterThan(TARGET.z);
    expect(pose.position.y).toBeGreaterThan(CAMERA_LOOK_HEIGHT);
  });

  it('looks at the target at the look height', () => {
    expect(getCameraPose(TARGET).lookAt).toEqual({ x: TARGET.x, y: CAMERA_LOOK_HEIGHT, z: TARGET.z });
  });

  it('keeps the configured distance to the look point', () => {
    const { position, lookAt } = getCameraPose(TARGET);
    const distance = Math.hypot(position.x - lookAt.x, position.y - lookAt.y, position.z - lookAt.z);
    expect(distance).toBeCloseTo(CAMERA_DISTANCE, PRECISION_DIGITS);
  });

  it('moves the camera to the side of the target with a quarter turn of yaw', () => {
    const quarterTurnPixels = -QUARTER_TURN / CAMERA_MOUSE_SENSITIVITY;
    rotateCamera(quarterTurnPixels, 0);
    const pose = getCameraPose(TARGET);
    expect(getCameraYaw()).toBeCloseTo(QUARTER_TURN, PRECISION_DIGITS);
    expect(pose.position.x).toBeGreaterThan(TARGET.x);
    expect(pose.position.z).toBeCloseTo(TARGET.z, PRECISION_DIGITS);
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
