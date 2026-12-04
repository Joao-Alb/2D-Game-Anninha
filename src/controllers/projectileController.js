import { PROJECTILE_TYPES } from '../config/projectileTypes.js';
import { MAX_ALIVE_PROJECTILES, PROJECTILE_MAX_STEP, PROJECTILE_SPAWN_OFFSET } from '../config/combat.js';
import { getPlayer, getPlayerWeaponId, getLevelObstacles, getLevelBounds } from './levelController.js';
import { getCameraForward } from './cameraController.js';
import { isPositionBlocked, isOutsideBounds } from './collisionController.js';
import { getEnemies, getEnemyType, damageEnemy } from './enemyController.js';
import { isAlive } from './damageController.js';
import { getFacingToward } from './actorMovementController.js';

let projectiles = [];
let cooldownRemaining = 0;

export function resetProjectiles() {
  projectiles = [];
  cooldownRemaining = 0;
}

export function getProjectiles() {
  return projectiles;
}

export function getPlayerWeaponType() {
  return PROJECTILE_TYPES[getPlayerWeaponId()] ?? null;
}

function canFire(weaponType) {
  return weaponType !== null && cooldownRemaining <= 0 && projectiles.length < MAX_ALIVE_PROJECTILES;
}

function buildProjectile(weaponType, player, direction) {
  return {
    typeId: getPlayerWeaponId(),
    x: player.x + direction.x * PROJECTILE_SPAWN_OFFSET,
    y: weaponType.height,
    z: player.z + direction.z * PROJECTILE_SPAWN_OFFSET,
    directionX: direction.x,
    directionZ: direction.z,
    travelled: 0,
  };
}

export function tryFirePlayerProjectile() {
  const weaponType = getPlayerWeaponType();
  if (!canFire(weaponType)) {
    return false;
  }
  const player = getPlayer();
  const direction = getCameraForward();
  player.facing = getFacingToward(direction.x, direction.z);
  projectiles.push(buildProjectile(weaponType, player, direction));
  cooldownRemaining = weaponType.cooldown;
  return true;
}

function isEnemyInReach(enemy, projectile, projectileType) {
  const reach = getEnemyType(enemy).radius + projectileType.radius;
  return isAlive(enemy) && Math.hypot(enemy.x - projectile.x, enemy.z - projectile.z) < reach;
}

function findEnemyHitBy(projectile, projectileType) {
  return getEnemies().find((enemy) => isEnemyInReach(enemy, projectile, projectileType)) ?? null;
}

function isProjectileBlocked(projectile, projectileType) {
  return (
    projectile.travelled >= projectileType.maxDistance ||
    isOutsideBounds(projectile, getLevelBounds()) ||
    isPositionBlocked(projectile, projectileType.radius, getLevelObstacles())
  );
}

function advanceProjectile(projectile, delta) {
  const projectileType = PROJECTILE_TYPES[projectile.typeId];
  const totalDistance = projectileType.speed * delta;
  const stepCount = Math.max(1, Math.ceil(totalDistance / PROJECTILE_MAX_STEP));
  const stepDistance = totalDistance / stepCount;
  for (let step = 0; step < stepCount; step += 1) {
    projectile.x += projectile.directionX * stepDistance;
    projectile.z += projectile.directionZ * stepDistance;
    projectile.travelled += stepDistance;
    if (isProjectileBlocked(projectile, projectileType)) {
      return false;
    }
    const hitEnemy = findEnemyHitBy(projectile, projectileType);
    if (hitEnemy !== null) {
      damageEnemy(hitEnemy, projectileType.damage);
      return false;
    }
  }
  return true;
}

export function updateProjectiles(delta) {
  cooldownRemaining = Math.max(0, cooldownRemaining - delta);
  projectiles = projectiles.filter((projectile) => advanceProjectile(projectile, delta));
}
