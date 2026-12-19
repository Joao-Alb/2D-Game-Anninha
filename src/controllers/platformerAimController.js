import { AUTO_AIM_RANGE } from '../config/platformer/weapons.js';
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

export function findAutoAimTarget(from) {
  let nearestPoint = null;
  let nearestDistance = Infinity;
  getAimPoints().forEach((point) => {
    const distance = getDistance(from, point);
    if (distance <= AUTO_AIM_RANGE && distance < nearestDistance) {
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

export function buildShotAim(muzzle, target, facing) {
  const aim = target === null ? buildStraightAim(facing) : buildAimToward(muzzle, target, facing);
  const direction = Math.sign(aim.velocityX) || facing;
  const tiltAngle = direction * Math.atan2(aim.velocityY, Math.abs(aim.velocityX));
  return { ...aim, direction, tiltAngle };
}
