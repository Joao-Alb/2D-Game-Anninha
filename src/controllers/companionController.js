import { ACTOR_ROLES } from '../config/actors.js';
import { COMPANION_SPEED, COMPANION_FOLLOW_DISTANCE, COMPANION_COLLISION_RADIUS } from '../config/movement.js';
import { getActors, getPlayer } from './levelController.js';
import { clampFrameDelta, getFacingToward, moveActorBy } from './actorMovementController.js';

function isCompanion(actor) {
  return actor.role === ACTOR_ROLES.companion;
}

function followPlayer(companion, player, delta) {
  const offsetX = player.x - companion.x;
  const offsetZ = player.z - companion.z;
  const distance = Math.hypot(offsetX, offsetZ);
  if (distance <= COMPANION_FOLLOW_DISTANCE) {
    companion.moving = false;
    return;
  }
  const directionX = offsetX / distance;
  const directionZ = offsetZ / distance;
  const stepLength = Math.min(COMPANION_SPEED * delta, distance - COMPANION_FOLLOW_DISTANCE);
  companion.moving = true;
  moveActorBy(companion, directionX * stepLength, directionZ * stepLength, COMPANION_COLLISION_RADIUS);
  companion.facing = getFacingToward(directionX, directionZ);
}

export function updateCompanions(delta) {
  const player = getPlayer();
  const frameDelta = clampFrameDelta(delta);
  getActors().filter(isCompanion).forEach((companion) => followPlayer(companion, player, frameDelta));
}
