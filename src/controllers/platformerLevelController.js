import { ACTOR_ROLES, PLAYER_ID, FACING_RIGHT } from '../config/platformer/actors.js';
import { PLAYER_MAX_LIFE } from '../config/combat.js';
import { DEFAULT_POSE, NO_CLIP_BELOW_Y } from '../config/platformer/animation.js';
import { PLAYER_BODY_SIZE, COMPANION_BODY_SIZE } from '../config/platformer/physics.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_STATES } from '../config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../config/platformer/weapons.js';
import { buildBodyFields } from './platformerBodyController.js';
import { isSlitherEnemyType, buildSlitherSegments, placeSlitherOnGround } from './platformerSlitherController.js';
import { loadPlatformerMap } from './platformerMapController.js';

let actors = [];
let currentLevel = null;
let weaponId = null;

function buildActor({ id, actorId, role, x, y, facing = FACING_RIGHT, visible = true }, size) {
  return {
    id,
    actorId,
    role,
    visible,
    moving: false,
    ...buildBodyFields({ x, y, facing, ...size }),
    segments: [],
    animation: null,
    frameIndex: 0,
    walkTime: 0,
    walkCycleTime: 0,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    opacity: 1,
    clipBelowY: NO_CLIP_BELOW_Y,
    scaleX: 1,
    scaleY: 1,
    pose: DEFAULT_POSE,
    poseAmount: 0,
    hitFlashRemaining: 0,
    invulnerableRemaining: 0,
  };
}

function buildPlayer(level) {
  const player = buildActor({ ...level.player, id: PLAYER_ID, role: ACTOR_ROLES.player }, PLAYER_BODY_SIZE);
  return { ...player, life: PLAYER_MAX_LIFE, maxLife: PLAYER_MAX_LIFE };
}

function buildCompanion(companion) {
  return buildActor({ ...companion, role: ACTOR_ROLES.companion }, COMPANION_BODY_SIZE);
}

function buildNpc(npc) {
  return buildActor({ ...npc, role: ACTOR_ROLES.npc }, COMPANION_BODY_SIZE);
}

function isKnownEnemyType(enemy) {
  if (PLATFORMER_ENEMY_TYPES[enemy.type]) {
    return true;
  }
  console.warn(`Enemy "${enemy.id}" ignored: unknown type "${enemy.type}"`);
  return false;
}

function buildEnemy(enemy) {
  const enemyType = PLATFORMER_ENEMY_TYPES[enemy.type];
  const size = { width: enemyType.width, height: enemyType.height };
  const actor = buildActor({ ...enemy, actorId: enemyType.actorId, role: ACTOR_ROLES.enemy }, size);
  return {
    ...actor,
    type: enemy.type,
    life: enemyType.maxLife,
    maxLife: enemyType.maxLife,
    state: ENEMY_STATES.idle,
    attackCooldownRemaining: 0,
    leapCooldownRemaining: 0,
    leapFlight: null,
  };
}

function buildEnemyWithSegments(enemy) {
  const built = buildEnemy(enemy);
  if (!isSlitherEnemyType(built.type)) {
    return built;
  }
  built.segments = buildSlitherSegments(built.y);
  placeSlitherOnGround(built);
  return built;
}

function buildActors(level) {
  const companions = (level.companions ?? []).map(buildCompanion);
  const npcs = (level.npcs ?? []).map(buildNpc);
  const enemies = (level.enemies ?? []).filter(isKnownEnemyType).map(buildEnemyWithSegments);
  return [buildPlayer(level), ...companions, ...npcs, ...enemies];
}

function resolveWeaponId(level) {
  if (PLATFORMER_WEAPONS[level.playerWeapon]) {
    return level.playerWeapon;
  }
  return null;
}

export function startPlatformerLevel(level) {
  currentLevel = level;
  loadPlatformerMap(level.map);
  actors = buildActors(level);
  weaponId = resolveWeaponId(level);
}

export function getPlatformerLevel() {
  return currentLevel;
}

export function getPlatformerActors() {
  return actors;
}

export function getPlatformerActorById(id) {
  return actors.find((actor) => actor.id === id) ?? null;
}

export function getPlatformerActorByReference(reference) {
  return getPlatformerActorById(reference) ?? actors.find((actor) => actor.actorId === reference) ?? null;
}

export function getPlatformerPlayer() {
  return getPlatformerActorById(PLAYER_ID);
}

export function getPlatformerWeaponId() {
  return weaponId;
}
