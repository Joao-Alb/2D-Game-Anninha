import { ACTOR_ROLES } from '../config/actors.js';
import { ENEMY_STATES } from '../config/enemyTypes.js';
import { ENEMY_INVULNERABLE_SECONDS } from '../config/combat.js';
import { PLATFORMER_ENEMY_TYPES } from '../config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS } from '../config/platformer/animation.js';
import { DEFEAT_FALL_SECONDS } from '../config/actorAnimation.js';
import { getPlatformerActors, getPlatformerPlayer } from './platformerLevelController.js';
import { applyDamage, isAlive } from './damageController.js';
import { damagePlatformerPlayer } from './platformerPlayerController.js';
import { doBoxesOverlap } from './platformerCollisionController.js';
import { startPlatformerAnimation } from './platformerAnimationController.js';

function isEnemy(actor) {
  return actor.role === ACTOR_ROLES.enemy;
}

export function getPlatformerEnemies() {
  return getPlatformerActors().filter(isEnemy);
}

export function getPlatformerEnemyType(enemy) {
  return PLATFORMER_ENEMY_TYPES[enemy.type];
}

export function getEngagedPlatformerEnemy() {
  return getPlatformerEnemies().find((enemy) => enemy.visible && enemy.state === ENEMY_STATES.chasing) ?? null;
}

export function canPlatformerEnemyBeHit(enemy) {
  return enemy.visible && isAlive(enemy);
}

function startChasing(enemy) {
  enemy.state = ENEMY_STATES.chasing;
  enemy.attackCooldownRemaining = getPlatformerEnemyType(enemy).attackCooldown;
}

function markDefeated(enemy) {
  if (enemy.state === ENEMY_STATES.defeated) {
    return;
  }
  enemy.state = ENEMY_STATES.defeated;
  enemy.moving = false;
  startPlatformerAnimation(enemy, PLATFORMER_ANIMATIONS.fall, DEFEAT_FALL_SECONDS);
}

export function damagePlatformerEnemy(enemy, amount) {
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

function updateIdleEnemy(enemy, player) {
  if (Math.abs(player.x - enemy.x) <= getPlatformerEnemyType(enemy).aggroRange) {
    startChasing(enemy);
  }
}

function crawlToward(enemy, player, delta) {
  const enemyType = getPlatformerEnemyType(enemy);
  const offset = player.x - enemy.x;
  enemy.moving = Math.abs(offset) > enemyType.stopDistance;
  if (!enemy.moving) {
    return;
  }
  enemy.facing = Math.sign(offset);
  enemy.x += enemy.facing * Math.min(enemyType.speed * delta, Math.abs(offset));
}

function attackIfTouching(enemy, player) {
  if (enemy.attackCooldownRemaining > 0 || !doBoxesOverlap(enemy, player)) {
    return;
  }
  const enemyType = getPlatformerEnemyType(enemy);
  damagePlatformerPlayer(enemyType.damage);
  enemy.attackCooldownRemaining = enemyType.attackCooldown;
}

function updateChasingEnemy(enemy, player, delta) {
  crawlToward(enemy, player, delta);
  attackIfTouching(enemy, player);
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

export function updatePlatformerEnemies(delta) {
  const player = getPlatformerPlayer();
  getPlatformerEnemies().forEach((enemy) => updateEnemy(enemy, player, delta));
}
