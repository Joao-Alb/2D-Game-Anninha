import {
  TILE_PIXELS,
  TARGET_VIEW_HEIGHT_PIXELS,
  CAMERA_FOLLOW_SPEED,
  CAMERA_LOOK_AHEAD,
  CAMERA_FIGHT_LOOK_AHEAD,
  CAMERA_BOTTOM_OFFSET,
  CAMERA_TOP_MARGIN,
  CAMERA_SETTLE_SPEED,
  CAMERA_SNAP_PIXELS,
} from '../config/platformer/view.js';
import { getCameraShakeOffset } from './damageFeedbackController.js';
import { getPlatformerPlayer } from './platformerLevelController.js';
import { getMapColumns } from './platformerMapController.js';
import { getEngagedPlatformerEnemy } from './platformerEnemyController.js';
import { lerp, getFrameRatio } from './easingController.js';

let viewHalfWidth = 1;
let viewHalfHeight = 1;
let cameraX = 0;
let cameraBottomY = CAMERA_BOTTOM_OFFSET;
let overrideX = null;

export function getPixelZoom(viewportHeight) {
  return Math.max(1, Math.round(viewportHeight / TARGET_VIEW_HEIGHT_PIXELS));
}

export function setPlatformerViewport(viewportWidth, viewportHeight) {
  const pixelsPerTile = getPixelZoom(viewportHeight) * TILE_PIXELS;
  viewHalfWidth = viewportWidth / (2 * pixelsPerTile);
  viewHalfHeight = viewportHeight / (2 * pixelsPerTile);
}

export function getPlatformerViewHalfExtent() {
  return { halfWidth: viewHalfWidth, halfHeight: viewHalfHeight };
}

function clampToMap(x) {
  const minX = viewHalfWidth;
  const maxX = getMapColumns() - viewHalfWidth;
  if (minX >= maxX) {
    return getMapColumns() / 2;
  }
  return Math.min(Math.max(x, minX), maxX);
}

function getLookAheadOffset(player) {
  const enemy = getEngagedPlatformerEnemy();
  if (enemy === null) {
    return player.facing * CAMERA_LOOK_AHEAD;
  }
  return Math.sign(enemy.x - player.x) * CAMERA_FIGHT_LOOK_AHEAD;
}

export function getFollowCameraX() {
  const player = getPlatformerPlayer();
  return clampToMap(player.x + getLookAheadOffset(player));
}

function getViewHeight() {
  return viewHalfHeight + viewHalfHeight;
}

export function getFollowCameraBottomY() {
  const player = getPlatformerPlayer();
  const neededBottomY = player.y + player.height + CAMERA_TOP_MARGIN - getViewHeight();
  return Math.max(CAMERA_BOTTOM_OFFSET, neededBottomY);
}

export function resetPlatformerCamera() {
  overrideX = null;
  cameraX = getFollowCameraX();
  cameraBottomY = getFollowCameraBottomY();
}

export function getPlatformerCameraX() {
  return cameraX;
}

export function setPlatformerCameraOverride(x) {
  overrideX = x === null ? null : clampToMap(x);
}

function updateCameraBottomY(delta) {
  const followBottomY = getFollowCameraBottomY();
  if (followBottomY >= cameraBottomY) {
    cameraBottomY = followBottomY;
    return;
  }
  const settleRatio = getFrameRatio(CAMERA_SETTLE_SPEED, delta);
  cameraBottomY = lerp(cameraBottomY, followBottomY, settleRatio);
}

export function updatePlatformerCamera(delta) {
  updateCameraBottomY(delta);
  if (overrideX !== null) {
    cameraX = overrideX;
    return;
  }
  const followRatio = getFrameRatio(CAMERA_FOLLOW_SPEED, delta);
  cameraX = lerp(cameraX, getFollowCameraX(), followRatio);
}

function snapToPixel(value) {
  return Math.round(value * CAMERA_SNAP_PIXELS) / CAMERA_SNAP_PIXELS;
}

export function getPlatformerCameraBottomY() {
  return cameraBottomY;
}

export function getPlatformerCameraPose() {
  const shake = getCameraShakeOffset();
  return {
    x: snapToPixel(cameraX + shake.x),
    y: snapToPixel(viewHalfHeight + cameraBottomY + shake.y),
  };
}
