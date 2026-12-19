import { AUTO_AIM_RANGE, PROJECTILE_MAX_STEP } from '../config/platformer/weapons.js';
import { FACING_RIGHT, FACING_LEFT } from '../config/platformer/actors.js';
import { isShotBlockedAt } from './platformerMapController.js';
import {
  getPlatformerEnemies,
  getPlatformerEnemyHitBoxes,
  canPlatformerEnemyBeHit,
} from './platformerEnemyController.js';

function getBoxCenter(box) {
  return { x: box.x, y: box.y + box.height / 2 };
}

function getAimPoints() {
  return getPlatformerEnemies()
    .filter(canPlatformerEnemyBeHit)
    .flatMap((enemy) => getPlatformerEnemyHitBoxes(enemy).map(getBoxCenter));
}

function getDistance(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

function hasClearShot(from, to) {
  const sampleCount = Math.ceil(getDistance(from, to) / PROJECTILE_MAX_STEP);
  for (let sample = 1; sample <= sampleCount; sample += 1) {
    const ratio = sample / sampleCount;
    const column = Math.floor(from.x + (to.x - from.x) * ratio);
    const row = Math.floor(from.y + (to.y - from.y) * ratio);
    if (isShotBlockedAt(column, row)) {
      return false;
    }
  }
  return true;
}

export function findAutoAimTarget(from) {
  let nearestPoint = null;
  let nearestDistance = Infinity;
  getAimPoints().forEach((point) => {
    const distance = getDistance(from, point);
    if (distance <= AUTO_AIM_RANGE && distance < nearestDistance && hasClearShot(from, point)) {
      nearestPoint = point;
      nearestDistance = distance;
    }
  });
  return nearestPoint;
}

function buildStraightAim(facing) {
  return { velocityX: facing, velocityY: 0 };
}

function buildAimToward(from, target, facing) {
  const distance = getDistance(from, target);
  if (distance === 0) {
    return buildStraightAim(facing);
  }
  return { velocityX: (target.x - from.x) / distance, velocityY: (target.y - from.y) / distance };
}

function getShotDirection(aim, facing) {
  if (aim.velocityX > 0) {
    return FACING_RIGHT;
  }
  if (aim.velocityX < 0) {
    return FACING_LEFT;
  }
  return facing;
}

export function buildShotAim(shooter, target, facing) {
  const aim = target === null ? buildStraightAim(facing) : buildAimToward(shooter, target, facing);
  const direction = getShotDirection(aim, facing);
  const tiltAngle = direction * Math.atan2(aim.velocityY, Math.abs(aim.velocityX));
  return { ...aim, direction, tiltAngle };
}
