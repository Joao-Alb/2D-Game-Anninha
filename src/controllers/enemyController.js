import { ACTOR_ROLES } from '../config/actors.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../config/enemyTypes.js';
import { ENEMY_INVULNERABLE_SECONDS } from '../config/combat.js';
import { ACTOR_ANIMATIONS, DEFEAT_FALL_SECONDS } from '../config/actorAnimation.js';
import { getActors, getPlayer } from './levelController.js';
import { applyDamage, isAlive } from './damageController.js';
import { damagePlayer } from './playerController.js';
import { getFacingToward, moveActorBy } from './actorMovementController.js';
import { startActorAnimation, startAttackAnimation } from './actorAnimationController.js';

function isEnemy(actor) {
  return actor.role === ACTOR_ROLES.enemy;
}

export function getEnemies() {
  return getActors().filter(isEnemy);
}

export function getEnemyType(enemy) {
  return ENEMY_TYPES[enemy.type];
}

export function getEngagedEnemy() {
  return getEnemies().find((enemy) => enemy.visible && enemy.state === ENEMY_STATES.chasing) ?? null;
}

export function canBeHit(enemy) {
  return enemy.visible && isAlive(enemy);
}

function startChasing(enemy) {
  enemy.state = ENEMY_STATES.chasing;
  enemy.attackCooldownRemaining = getEnemyType(enemy).attackCooldown;
}

function markDefeated(enemy) {
  if (enemy.state === ENEMY_STATES.defeated) {
    return;
  }
  enemy.state = ENEMY_STATES.defeated;
  enemy.moving = false;
  startActorAnimation(enemy, ACTOR_ANIMATIONS.fall, DEFEAT_FALL_SECONDS);
}

export function damageEnemy(enemy, amount) {
  if (!enemy.visible) {
    return;
  }
  const wasDamaged = applyDamage(enemy, amount, ENEMY_INVULNERABLE_SECONDS);
  if (!isAlive(enemy)) {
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
  startAttackAnimation(enemy);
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
  if (!enemy.visible) {
    return;
  }
  if (!isAlive(enemy)) {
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
