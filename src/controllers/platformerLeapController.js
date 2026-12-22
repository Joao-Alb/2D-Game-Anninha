import { PLATFORMER_ENEMY_TYPES } from '../config/platformer/enemyTypes.js';
import { LEAP_ARC_PEAK_FACTOR } from '../config/platformer/leap.js';
import { getProgress, lerp } from './easingController.js';
import { keepOnGroundIfFollowing } from './platformerEnemyGroundController.js';

function getLeapConfig(enemy) {
  return PLATFORMER_ENEMY_TYPES[enemy.type].leap;
}

export function isLeaping(enemy) {
  return enemy.leapFlight !== null;
}

export function resetLeapCooldown(enemy) {
  const leapConfig = getLeapConfig(enemy);
  enemy.leapCooldownRemaining = leapConfig ? leapConfig.cooldownSeconds : 0;
}

export function canStartLeap(enemy, player) {
  const leapConfig = getLeapConfig(enemy);
  if (!leapConfig || isLeaping(enemy) || enemy.leapCooldownRemaining > 0) {
    return false;
  }
  const distance = Math.abs(player.x - enemy.x);
  return distance <= leapConfig.triggerDistance && distance > PLATFORMER_ENEMY_TYPES[enemy.type].stopDistance;
}

export function startLeap(enemy, player) {
  enemy.leapFlight = {
    startX: enemy.x,
    startY: enemy.y,
    targetX: player.x,
    elapsedSeconds: 0,
  };
  if (player.x !== enemy.x) {
    enemy.facing = Math.sign(player.x - enemy.x);
  }
}

export function landLeap(enemy) {
  enemy.y = enemy.leapFlight.startY;
  enemy.leapFlight = null;
  keepOnGroundIfFollowing(enemy);
  resetLeapCooldown(enemy);
}

function placeOnArc(enemy, progress) {
  const { startX, startY, targetX } = enemy.leapFlight;
  const arcHeight = LEAP_ARC_PEAK_FACTOR * getLeapConfig(enemy).height * progress * (1 - progress);
  enemy.x = lerp(startX, targetX, progress);
  enemy.y = startY + arcHeight;
}

export function updateLeap(enemy, delta) {
  enemy.leapFlight.elapsedSeconds += delta;
  const progress = getProgress(enemy.leapFlight.elapsedSeconds, getLeapConfig(enemy).durationSeconds);
  enemy.moving = false;
  placeOnArc(enemy, progress);
  if (progress >= 1) {
    landLeap(enemy);
  }
}
