import { PLATFORMER_ENEMY_TYPES, ENEMY_GROUND_LOOK_UP_ROWS } from '../config/platformer/enemyTypes.js';
import { findSurfaceTop } from './platformerMapController.js';

export function stayOnGround(enemy) {
  const startRow = Math.floor(enemy.y) + ENEMY_GROUND_LOOK_UP_ROWS;
  enemy.y = findSurfaceTop(enemy.x, startRow) ?? enemy.y;
}

export function keepOnGroundIfFollowing(enemy) {
  if (PLATFORMER_ENEMY_TYPES[enemy.type].followsGround) {
    stayOnGround(enemy);
  }
}
