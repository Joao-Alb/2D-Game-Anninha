import {
  CAMERA_DISTANCE,
  CAMERA_LOOK_HEIGHT,
  CAMERA_DEFAULT_YAW,
  CAMERA_DEFAULT_PITCH,
  CAMERA_MIN_PITCH,
  CAMERA_MAX_PITCH,
  CAMERA_MOUSE_SENSITIVITY,
} from '../config/thirdPersonCamera.js';
import { isInputEnabled } from './inputController.js';

let yaw = CAMERA_DEFAULT_YAW;
let pitch = CAMERA_DEFAULT_PITCH;
let cameraOverride = null;
let controlActive = false;

function clampPitch(value) {
  return Math.min(CAMERA_MAX_PITCH, Math.max(CAMERA_MIN_PITCH, value));
}

export function resetCamera() {
  yaw = CAMERA_DEFAULT_YAW;
  pitch = CAMERA_DEFAULT_PITCH;
  cameraOverride = null;
  controlActive = false;
}

export function setCameraControlActive(active) {
  controlActive = active;
}

export function rotateCamera(movementX, movementY) {
  if (!controlActive || !isInputEnabled()) {
    return;
  }
  yaw = yaw - movementX * CAMERA_MOUSE_SENSITIVITY;
  pitch = clampPitch(pitch + movementY * CAMERA_MOUSE_SENSITIVITY);
}

export function getCameraYaw() {
  return yaw;
}

export function getCameraPitch() {
  return pitch;
}

export function setCameraOverride(pose) {
  cameraOverride = pose;
}

export function getCameraPose(target) {
  if (cameraOverride) {
    return cameraOverride;
  }
  const horizontalDistance = CAMERA_DISTANCE * Math.cos(pitch);
  return {
    position: {
      x: target.x + Math.sin(yaw) * horizontalDistance,
      y: CAMERA_LOOK_HEIGHT + CAMERA_DISTANCE * Math.sin(pitch),
      z: target.z + Math.cos(yaw) * horizontalDistance,
    },
    lookAt: { x: target.x, y: CAMERA_LOOK_HEIGHT, z: target.z },
  };
}
