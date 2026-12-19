import { ACTOR_ROLES } from '../config/platformer/actors.js';
import {
  COMPANION_FOLLOW_DISTANCE,
  COMPANION_TELEPORT_DISTANCE,
  COMPANION_WALL_LOOKAHEAD,
  COMPANION_EDGE_LOOKAHEAD,
  COMPANION_STEP_UP_HEIGHT,
  COMPANION_STEP_UP_RANGE,
} from '../config/platformer/physics.js';
import { getPlatformerActors, getPlatformerPlayer } from './platformerLevelController.js';
import { stepBody, returnToSafeSpot } from './platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from './platformerMapController.js';
import { isFloatingPlatformerActor } from './platformerAnimationController.js';

const NOT_MOVING = 0;
const KNEE_HEIGHT = 0.5;

function isCompanion(actor) {
  return actor.role === ACTOR_ROLES.companion;
}

function getMoveTowardPlayer(companion, player) {
  const offset = player.x - companion.x;
  if (Math.abs(offset) <= COMPANION_FOLLOW_DISTANCE) {
    return NOT_MOVING;
  }
  return Math.sign(offset);
}

function getFrontX(companion, moveX, lookahead) {
  return companion.x + moveX * (companion.width / 2 + lookahead);
}

function isWallAhead(companion, moveX) {
  const column = Math.floor(getFrontX(companion, moveX, COMPANION_WALL_LOOKAHEAD));
  return isSolidAt(column, Math.floor(companion.y + KNEE_HEIGHT));
}

function isGapAhead(companion, moveX) {
  const column = Math.floor(getFrontX(companion, moveX, COMPANION_EDGE_LOOKAHEAD));
  return !isSolidAt(column, Math.floor(companion.y - KNEE_HEIGHT));
}

function isPlayerOnHigherGround(companion, player) {
  const isHigher = player.y - companion.y >= COMPANION_STEP_UP_HEIGHT;
  return isHigher && Math.abs(player.x - companion.x) <= COMPANION_STEP_UP_RANGE;
}

function shouldJump(companion, player, moveX) {
  if (!companion.onGround) {
    return false;
  }
  if (isPlayerOnHigherGround(companion, player)) {
    return true;
  }
  return moveX !== NOT_MOVING && (isWallAhead(companion, moveX) || isGapAhead(companion, moveX));
}

function faceWhenIdle(companion, player) {
  if (!companion.moving) {
    companion.facing = Math.sign(player.x - companion.x) || companion.facing;
  }
}

function teleportNextToPlayer(companion, player) {
  companion.x = player.x;
  companion.y = player.y;
  companion.velocityX = 0;
  companion.velocityY = 0;
}

function isTooFarFromPlayer(companion, player) {
  return Math.abs(player.x - companion.x) > COMPANION_TELEPORT_DISTANCE;
}

function updateCompanion(companion, player, delta) {
  if (isTooFarFromPlayer(companion, player)) {
    teleportNextToPlayer(companion, player);
  }
  const moveX = getMoveTowardPlayer(companion, player);
  stepBody(companion, { moveX, jumpPressed: shouldJump(companion, player, moveX) }, delta, isSolidAt);
  companion.moving = moveX !== NOT_MOVING;
  faceWhenIdle(companion, player);
  if (isBodyInHazard(companion)) {
    returnToSafeSpot(companion);
  }
}

export function updatePlatformerCompanions(delta) {
  const player = getPlatformerPlayer();
  getPlatformerActors().filter(isCompanion).forEach((companion) => updateCompanion(companion, player, delta));
}

export function settleActorsOnGround(delta) {
  const idleIntent = { moveX: NOT_MOVING, jumpPressed: false };
  getPlatformerActors()
    .filter((actor) => actor.role !== ACTOR_ROLES.enemy && !isFloatingPlatformerActor(actor))
    .forEach((actor) => {
      stepBody(actor, idleIntent, delta, isSolidAt);
      actor.moving = false;
    });
}
