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
} from '../config/thirdPersonCamera.js';
import { isInputEnabled, isPointerLocked } from './inputController.js';
import { lerp } from './easingController.js';
import { getCameraShakeOffset } from './damageFeedbackController.js';

let yaw = CAMERA_DEFAULT_YAW;
let pitch = CAMERA_DEFAULT_PITCH;
let cameraOverride = null;

function clampPitch(value) {
  return Math.min(CAMERA_MAX_PITCH, Math.max(CAMERA_MIN_PITCH, value));
}

export function resetCamera() {
  yaw = CAMERA_DEFAULT_YAW;
  pitch = CAMERA_DEFAULT_PITCH;
  cameraOverride = null;
}

export function rotateCamera(movementX, movementY) {
  if (!isPointerLocked() || !isInputEnabled()) {
    return;
  }
  yaw = yaw - movementX * CAMERA_MOUSE_SENSITIVITY;
  pitch = clampPitch(pitch + movementY * CAMERA_MOUSE_SENSITIVITY);
}

export function getCameraYaw() {
  return yaw;
}

export function getCameraForward() {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

export function getCameraRight() {
  return { x: Math.cos(yaw), z: -Math.sin(yaw) };
}

export function getCameraPitch() {
  return pitch;
}

export function setCameraOverride(pose) {
  cameraOverride = pose;
}

export function getFollowPose(target) {
  const horizontalDistance = CAMERA_DISTANCE * Math.cos(pitch);
  const forward = getCameraForward();
  const right = getCameraRight();
  return {
    position: {
      x: target.x - forward.x * horizontalDistance + right.x * CAMERA_SHOULDER_OFFSET,
      y: CAMERA_LOOK_HEIGHT + CAMERA_DISTANCE * Math.sin(pitch),
      z: target.z - forward.z * horizontalDistance + right.z * CAMERA_SHOULDER_OFFSET,
    },
    lookAt: {
      x: target.x + forward.x * CAMERA_AIM_LOOK_AHEAD,
      y: CAMERA_LOOK_HEIGHT,
      z: target.z + forward.z * CAMERA_AIM_LOOK_AHEAD,
    },
  };
}

function applyShake(pose) {
  const offset = getCameraShakeOffset();
  const right = getCameraRight();
  return {
    position: {
      x: pose.position.x + right.x * offset.x,
      y: pose.position.y + offset.y,
      z: pose.position.z + right.z * offset.x,
    },
    lookAt: pose.lookAt,
  };
}

export function getCameraPose(target) {
  if (cameraOverride) {
    return cameraOverride;
  }
  return applyShake(getFollowPose(target));
}

function blendPoints(from, to, ratio) {
  return {
    x: lerp(from.x, to.x, ratio),
    y: lerp(from.y, to.y, ratio),
    z: lerp(from.z, to.z, ratio),
  };
}

export function blendCameraPoses(from, to, ratio) {
  return {
    position: blendPoints(from.position, to.position, ratio),
    lookAt: blendPoints(from.lookAt, to.lookAt, ratio),
  };
}
