import { SERPENT_PIECE_OFFSETS } from '../config/platformer/animation.js';
import {
  SLITHER_GROUND_FOLLOW_RATE,
  SLITHER_LOOK_UP_ROWS,
  SLITHER_FLOOR_TOLERANCE,
  SLITHER_SETTLE_DISTANCE,
} from '../config/platformer/slither.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_LOCOMOTION } from '../config/platformer/enemyTypes.js';
import { findSurfaceTop } from './platformerMapController.js';
import { lerp, getFrameRatio } from './easingController.js';

export function isSlitherEnemyType(enemyTypeName) {
  return PLATFORMER_ENEMY_TYPES[enemyTypeName].locomotion === ENEMY_LOCOMOTION.slither;
}

export function isSlithering(actor) {
  return actor.segments.length > 0;
}

export function buildSlitherSegments(startY) {
  return SERPENT_PIECE_OFFSETS.map((offsetX) => ({ offsetX, y: startY }));
}

function getCenterSegment(enemy) {
  return enemy.segments[Math.floor(enemy.segments.length / 2)];
}

function findGroundY(x, referenceY) {
  const startRow = Math.floor(referenceY + SLITHER_FLOOR_TOLERANCE) + SLITHER_LOOK_UP_ROWS;
  return findSurfaceTop(x, startRow) ?? referenceY;
}

function followGround(currentY, groundY, delta) {
  const followRatio = getFrameRatio(SLITHER_GROUND_FOLLOW_RATE, delta);
  const nextY = lerp(currentY, groundY, followRatio);
  if (Math.abs(groundY - nextY) < SLITHER_SETTLE_DISTANCE) {
    return groundY;
  }
  return nextY;
}

export function placeSlitherOnGround(enemy) {
  enemy.segments.forEach((segment) => {
    segment.y = findGroundY(enemy.x + segment.offsetX, enemy.y);
  });
  enemy.y = getCenterSegment(enemy).y;
}

export function updateSlitherSegments(enemy, delta) {
  enemy.segments.forEach((segment) => {
    const groundY = findGroundY(enemy.x + segment.offsetX, segment.y);
    segment.y = followGround(segment.y, groundY, delta);
  });
  enemy.y = getCenterSegment(enemy).y;
}

export function getSlitherHitBoxes(enemy) {
  const { segmentWidth } = PLATFORMER_ENEMY_TYPES[enemy.type];
  return enemy.segments.map((segment) => ({
    x: enemy.x + segment.offsetX,
    y: segment.y,
    width: segmentWidth,
    height: enemy.height,
  }));
}
