import { ACTOR_ROLES, ACTOR_POSES, PLAYER_ID } from '../config/actors.js';
import { ACTOR_CLIPS } from '../config/actorAnimation.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../config/enemyTypes.js';
import { PROJECTILE_TYPES } from '../config/projectileTypes.js';
import { PLAYER_MAX_LIFE } from '../config/combat.js';
import { getSolidSceneryItems } from './sceneryController.js';
import { buildObstacles } from './collisionController.js';

let actors = [];
let levelObstacles = [];
let levelBounds = null;
let levelObjective = null;
let levelTriggers = [];
let playerWeaponId = null;

function buildActor({ id, actorId, role, x, z, facing, visible = true }) {
  return {
    id,
    actorId,
    role,
    x,
    z,
    facing,
    visible,
    moving: false,
    pose: ACTOR_POSES.standing,
    animation: null,
    clip: ACTOR_CLIPS.idle,
    attackAnimationRemaining: 0,
    walkTime: 0,
    hitFlashRemaining: 0,
    invulnerableRemaining: 0,
  };
}

function buildPlayer(level) {
  const player = buildActor({ ...level.player, id: PLAYER_ID, role: ACTOR_ROLES.player });
  return { ...player, life: PLAYER_MAX_LIFE, maxLife: PLAYER_MAX_LIFE };
}

function buildCompanion(companion) {
  return buildActor({ ...companion, role: ACTOR_ROLES.companion });
}

function isKnownEnemyType(enemy) {
  if (ENEMY_TYPES[enemy.type]) {
    return true;
  }
  console.warn(`Enemy "${enemy.id}" ignored: unknown type "${enemy.type}"`);
  return false;
}

function buildEnemy(enemy) {
  const enemyType = ENEMY_TYPES[enemy.type];
  const actor = buildActor({ ...enemy, actorId: enemyType.actorId, role: ACTOR_ROLES.enemy });
  return {
    ...actor,
    type: enemy.type,
    life: enemyType.maxLife,
    maxLife: enemyType.maxLife,
    state: ENEMY_STATES.idle,
    attackCooldownRemaining: 0,
  };
}

function buildActors(level) {
  const companions = (level.companions ?? []).map(buildCompanion);
  const enemies = (level.enemies ?? []).filter(isKnownEnemyType).map(buildEnemy);
  return [buildPlayer(level), ...companions, ...enemies];
}

function uniqueActorIds(actorList) {
  return [...new Set(actorList.map((actor) => actor.actorId))];
}

function resolvePlayerWeaponId(level) {
  if (level.playerWeapon === undefined) {
    return null;
  }
  if (PROJECTILE_TYPES[level.playerWeapon]) {
    return level.playerWeapon;
  }
  console.warn(`Player weapon ignored: unknown projectile type "${level.playerWeapon}"`);
  return null;
}

export function startLevel(level) {
  actors = buildActors(level);
  levelObstacles = buildObstacles(getSolidSceneryItems(level));
  levelBounds = level.bounds;
  levelObjective = level.objective ?? null;
  levelTriggers = level.triggers ?? [];
  playerWeaponId = resolvePlayerWeaponId(level);
}

export function getLevelObstacles() {
  return levelObstacles;
}

export function getLevelBounds() {
  return levelBounds;
}

export function getLevelObjective() {
  return levelObjective;
}

export function getLevelTriggers() {
  return levelTriggers;
}

export function getPlayerWeaponId() {
  return playerWeaponId;
}

export function getActors() {
  return actors;
}

export function getActorById(id) {
  return actors.find((actor) => actor.id === id) ?? null;
}

export function getActorByReference(reference) {
  return getActorById(reference) ?? actors.find((actor) => actor.actorId === reference) ?? null;
}

export function getPlayer() {
  return getActorById(PLAYER_ID);
}

export function getLevelActorIds() {
  return uniqueActorIds(actors);
}

export function getActorIdsOfLevel(level) {
  return uniqueActorIds(buildActors(level));
}
