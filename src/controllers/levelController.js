import { ACTOR_ROLES, PLAYER_ID } from '../config/actors.js';
import { ENEMY_TYPES } from '../config/enemyTypes.js';
import { getSolidSceneryItems } from './sceneryController.js';
import { buildObstacles } from './collisionController.js';

let actors = [];
let levelObstacles = [];
let levelBounds = null;

function buildActor({ id, actorId, role, x, z, facing }) {
  return { id, actorId, role, x, z, facing, moving: false };
}

function buildPlayer(level) {
  return buildActor({ ...level.player, id: PLAYER_ID, role: ACTOR_ROLES.player });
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
  return buildActor({ ...enemy, actorId: ENEMY_TYPES[enemy.type].actorId, role: ACTOR_ROLES.enemy });
}

function buildActors(level) {
  const companions = (level.companions ?? []).map(buildCompanion);
  const enemies = (level.enemies ?? []).filter(isKnownEnemyType).map(buildEnemy);
  return [buildPlayer(level), ...companions, ...enemies];
}

function uniqueActorIds(actorList) {
  return [...new Set(actorList.map((actor) => actor.actorId))];
}

export function startLevel(level) {
  actors = buildActors(level);
  levelObstacles = buildObstacles(getSolidSceneryItems(level));
  levelBounds = level.bounds;
}

export function getLevelObstacles() {
  return levelObstacles;
}

export function getLevelBounds() {
  return levelBounds;
}

export function getActors() {
  return actors;
}

export function getActorById(id) {
  return actors.find((actor) => actor.id === id) ?? null;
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
