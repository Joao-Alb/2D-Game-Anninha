import { PLAYER_SPEED, PLAYER_COLLISION_RADIUS } from '../config/movement.js';
import { PLAYER_INVULNERABLE_SECONDS } from '../config/combat.js';
import { getMoveIntent } from './inputController.js';
import { getCameraForward, getCameraRight } from './cameraController.js';
import { getPlayer } from './levelController.js';
import { applyDamage } from './damageController.js';
import { triggerDamageFeedback } from './damageFeedbackController.js';
import { normalizeDirection, getFacingToward, moveActorBy } from './actorMovementController.js';

function toWorldDirection(intent) {
  const forward = getCameraForward();
  const right = getCameraRight();
  return normalizeDirection(
    forward.x * intent.forward + right.x * intent.right,
    forward.z * intent.forward + right.z * intent.right,
  );
}

export function damagePlayer(amount) {
  const wasDamaged = applyDamage(getPlayer(), amount, PLAYER_INVULNERABLE_SECONDS);
  if (wasDamaged) {
    triggerDamageFeedback();
  }
  return wasDamaged;
}

export function updatePlayer(delta) {
  const player = getPlayer();
  const direction = toWorldDirection(getMoveIntent());
  player.moving = direction !== null;
  if (!player.moving) {
    return;
  }
  const distance = PLAYER_SPEED * delta;
  moveActorBy(player, direction.x * distance, direction.z * distance, PLAYER_COLLISION_RADIUS);
  player.facing = getFacingToward(direction.x, direction.z);
}
