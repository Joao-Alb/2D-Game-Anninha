import { ACTOR_ROLES } from '../config/actors.js';
import {
  COMPANION_SPEED,
  COMPANION_LEFT_OFFSET,
  COMPANION_ARRIVAL_TOLERANCE,
  COMPANION_COLLISION_RADIUS,
} from '../config/movement.js';
import { getActors, getPlayer } from './levelController.js';
import { getCameraRight } from './cameraController.js';
import { getFacingToward, moveActorBy } from './actorMovementController.js';

function isCompanion(actor) {
  return actor.role === ACTOR_ROLES.companion;
}

function getFollowPoint(player) {
  const right = getCameraRight();
  return {
    x: player.x - right.x * COMPANION_LEFT_OFFSET,
    z: player.z - right.z * COMPANION_LEFT_OFFSET,
  };
}

function walkToPoint(companion, point, delta) {
  const offsetX = point.x - companion.x;
  const offsetZ = point.z - companion.z;
  const distance = Math.hypot(offsetX, offsetZ);
  if (distance <= COMPANION_ARRIVAL_TOLERANCE) {
    companion.moving = false;
    return;
  }
  const directionX = offsetX / distance;
  const directionZ = offsetZ / distance;
  const stepLength = Math.min(COMPANION_SPEED * delta, distance - COMPANION_ARRIVAL_TOLERANCE);
  companion.moving = true;
  moveActorBy(companion, directionX * stepLength, directionZ * stepLength, COMPANION_COLLISION_RADIUS);
  companion.facing = getFacingToward(directionX, directionZ);
}

export function updateCompanions(delta) {
  const followPoint = getFollowPoint(getPlayer());
  getActors().filter(isCompanion).forEach((companion) => walkToPoint(companion, followPoint, delta));
}
