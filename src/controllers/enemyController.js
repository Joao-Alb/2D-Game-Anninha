import { ACTOR_ROLES } from '../config/actors.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../config/enemyTypes.js';
import { getActors, getPlayer } from './levelController.js';
import { applyDamage, isAlive } from './damageController.js';
import { damagePlayer } from './playerController.js';
import { getFacingToward, moveActorBy } from './actorMovementController.js';

function isEnemy(actor) {
  return actor.role === ACTOR_ROLES.enemy;
}

export function getEnemies() {
  return getActors().filter(isEnemy);
}

export function getEnemyType(enemy) {
  return ENEMY_TYPES[enemy.type];
}

export function isEnemyAlive(enemy) {
  return isAlive(enemy);
}

export function getEngagedEnemy() {
  return getEnemies().find((enemy) => enemy.state === ENEMY_STATES.chasing) ?? null;
}

function startChasing(enemy) {
  enemy.state = ENEMY_STATES.chasing;
  enemy.attackCooldownRemaining = getEnemyType(enemy).attackCooldown;
}

function markDefeated(enemy) {
  enemy.state = ENEMY_STATES.defeated;
  enemy.moving = false;
}

export function damageEnemy(enemy, amount) {
  const wasDamaged = applyDamage(enemy, amount, 0);
  if (!isEnemyAlive(enemy)) {
    markDefeated(enemy);
  } else if (wasDamaged && enemy.state === ENEMY_STATES.idle) {
    startChasing(enemy);
  }
}

function distanceBetween(first, second) {
  return Math.hypot(second.x - first.x, second.z - first.z);
}

function updateIdleEnemy(enemy, player) {
  if (distanceBetween(enemy, player) <= getEnemyType(enemy).aggroRange) {
    startChasing(enemy);
  }
}

function attackIfReady(enemy, enemyType) {
  if (enemy.attackCooldownRemaining > 0) {
    return;
  }
  damagePlayer(enemyType.damage);
  enemy.attackCooldownRemaining = enemyType.attackCooldown;
}

function walkToward(enemy, offsetX, offsetZ, distance, delta) {
  const enemyType = getEnemyType(enemy);
  const stepLength = enemyType.speed * delta;
  enemy.moving = true;
  moveActorBy(enemy, (offsetX / distance) * stepLength, (offsetZ / distance) * stepLength, enemyType.radius);
}

function updateChasingEnemy(enemy, player, delta) {
  const offsetX = player.x - enemy.x;
  const offsetZ = player.z - enemy.z;
  const distance = Math.hypot(offsetX, offsetZ);
  const enemyType = getEnemyType(enemy);
  if (distance > 0) {
    enemy.facing = getFacingToward(offsetX, offsetZ);
  }
  if (distance > enemyType.attackRange) {
    walkToward(enemy, offsetX, offsetZ, distance, delta);
    return;
  }
  enemy.moving = false;
  attackIfReady(enemy, enemyType);
}

const STATE_UPDATES = {
  [ENEMY_STATES.idle]: updateIdleEnemy,
  [ENEMY_STATES.chasing]: updateChasingEnemy,
  [ENEMY_STATES.defeated]: () => {},
};

function updateEnemy(enemy, player, delta) {
  if (!isEnemyAlive(enemy)) {
    markDefeated(enemy);
    return;
  }
  enemy.attackCooldownRemaining = Math.max(0, enemy.attackCooldownRemaining - delta);
  STATE_UPDATES[enemy.state](enemy, player, delta);
}

export function updateEnemies(delta) {
  const player = getPlayer();
  getEnemies().forEach((enemy) => updateEnemy(enemy, player, delta));
}
