import { PLAYER_SPEED, PLAYER_COLLISION_RADIUS } from '../config/movement.js';
import { getMoveIntent } from './inputController.js';
import { getCameraYaw } from './cameraController.js';
import { getPlayer } from './levelController.js';
import { clampFrameDelta, normalizeDirection, getFacingToward, moveActorBy } from './actorMovementController.js';

function toWorldDirection(intent, yaw) {
  const cameraForwardX = -Math.sin(yaw);
  const cameraForwardZ = -Math.cos(yaw);
  const cameraRightX = Math.cos(yaw);
  const cameraRightZ = -Math.sin(yaw);
  return normalizeDirection(
    cameraForwardX * intent.forward + cameraRightX * intent.right,
    cameraForwardZ * intent.forward + cameraRightZ * intent.right,
  );
}

export function updatePlayer(delta) {
  const player = getPlayer();
  const direction = toWorldDirection(getMoveIntent(), getCameraYaw());
  player.moving = direction !== null;
  if (!player.moving) {
    return;
  }
  const distance = PLAYER_SPEED * clampFrameDelta(delta);
  moveActorBy(player, direction.x * distance, direction.z * distance, PLAYER_COLLISION_RADIUS);
  player.facing = getFacingToward(direction.x, direction.z);
}
