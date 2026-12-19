import { PLATFORMER_WEAPONS, MAX_ALIVE_PROJECTILES, PROJECTILE_MAX_STEP } from '../config/platformer/weapons.js';
import { getPlatformerPlayer, getPlatformerWeaponId } from './platformerLevelController.js';
import { getMapColumns, isShotBlockedAt } from './platformerMapController.js';
import {
  getPlatformerEnemies,
  getPlatformerEnemyHitBoxes,
  canPlatformerEnemyBeHit,
  damagePlatformerEnemy,
} from './platformerEnemyController.js';
import { doBoxesOverlap } from './platformerCollisionController.js';

let projectiles = [];
let cooldownRemaining = 0;

export function resetPlatformerProjectiles() {
  projectiles = [];
  cooldownRemaining = 0;
}

export function getPlatformerProjectiles() {
  return projectiles;
}

export function getPlatformerWeapon() {
  return PLATFORMER_WEAPONS[getPlatformerWeaponId()] ?? null;
}

function canFire(weapon) {
  return weapon !== null && cooldownRemaining <= 0 && projectiles.length < MAX_ALIVE_PROJECTILES;
}

function buildProjectile(weapon, player) {
  return {
    x: player.x + player.facing * weapon.spawnOffset,
    y: player.y + player.height * weapon.spawnHeightRatio,
    direction: player.facing,
    travelled: 0,
  };
}

export function tryFirePlatformerProjectile() {
  const weapon = getPlatformerWeapon();
  if (!canFire(weapon)) {
    return false;
  }
  projectiles.push(buildProjectile(weapon, getPlatformerPlayer()));
  cooldownRemaining = weapon.cooldown;
  return true;
}

function toBox(projectile, weapon) {
  return {
    x: projectile.x,
    y: projectile.y - weapon.height / 2,
    width: weapon.width,
    height: weapon.height,
  };
}

function isOutOfWorld(projectile) {
  return projectile.x < 0 || projectile.x > getMapColumns();
}

function isProjectileBlocked(projectile, weapon) {
  return (
    projectile.travelled >= weapon.maxDistance ||
    isOutOfWorld(projectile) ||
    isShotBlockedAt(Math.floor(projectile.x), Math.floor(projectile.y))
  );
}

function isBoxTouchingEnemy(box, enemy) {
  return getPlatformerEnemyHitBoxes(enemy).some((hitBox) => doBoxesOverlap(box, hitBox));
}

function findEnemyHitBy(projectile, weapon) {
  const box = toBox(projectile, weapon);
  return getPlatformerEnemies().find((enemy) => canPlatformerEnemyBeHit(enemy) && isBoxTouchingEnemy(box, enemy)) ?? null;
}

function advanceProjectile(projectile, weapon, delta) {
  const totalDistance = weapon.speed * delta;
  const stepCount = Math.max(1, Math.ceil(totalDistance / PROJECTILE_MAX_STEP));
  const stepDistance = totalDistance / stepCount;
  for (let step = 0; step < stepCount; step += 1) {
    projectile.x += projectile.direction * stepDistance;
    projectile.travelled += stepDistance;
    if (isProjectileBlocked(projectile, weapon)) {
      return false;
    }
    const hitEnemy = findEnemyHitBy(projectile, weapon);
    if (hitEnemy !== null) {
      damagePlatformerEnemy(hitEnemy, weapon.damage);
      return false;
    }
  }
  return true;
}

export function updatePlatformerProjectiles(delta) {
  cooldownRemaining = Math.max(0, cooldownRemaining - delta);
  const weapon = getPlatformerWeapon();
  if (weapon === null) {
    return;
  }
  projectiles = projectiles.filter((projectile) => advanceProjectile(projectile, weapon, delta));
}
