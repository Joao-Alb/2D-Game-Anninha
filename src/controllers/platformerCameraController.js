import {
  TILE_PIXELS,
  TARGET_VIEW_HEIGHT_PIXELS,
  CAMERA_FOLLOW_SPEED,
  CAMERA_LOOK_AHEAD,
  CAMERA_FIGHT_LOOK_AHEAD,
  CAMERA_BOTTOM_OFFSET,
  CAMERA_SNAP_PIXELS,
} from '../config/platformer/view.js';
import { getCameraShakeOffset } from './damageFeedbackController.js';
import { getPlatformerPlayer } from './platformerLevelController.js';
import { getMapColumns } from './platformerMapController.js';
import { getEngagedPlatformerEnemy } from './platformerEnemyController.js';
import { lerp } from './easingController.js';

let viewHalfWidth = 1;
let viewHalfHeight = 1;
let cameraX = 0;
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

export function resetPlatformerCamera() {
  overrideX = null;
  cameraX = getFollowCameraX();
}

export function getPlatformerCameraX() {
  return cameraX;
}

export function setPlatformerCameraOverride(x) {
  overrideX = x === null ? null : clampToMap(x);
}

export function updatePlatformerCamera(delta) {
  if (overrideX !== null) {
    cameraX = overrideX;
    return;
  }
  const followRatio = Math.min(1, CAMERA_FOLLOW_SPEED * delta);
  cameraX = lerp(cameraX, getFollowCameraX(), followRatio);
}

function snapToPixel(value) {
  return Math.round(value * CAMERA_SNAP_PIXELS) / CAMERA_SNAP_PIXELS;
}

export function getPlatformerCameraPose() {
  const shake = getCameraShakeOffset();
  return {
    x: snapToPixel(cameraX + shake.x),
    y: snapToPixel(viewHalfHeight + CAMERA_BOTTOM_OFFSET + shake.y),
  };
}
