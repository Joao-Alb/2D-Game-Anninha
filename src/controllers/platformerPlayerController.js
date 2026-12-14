import { PLAYER_INVULNERABLE_SECONDS } from '../config/combat.js';
import { WATER_DAMAGE } from '../config/platformer/physics.js';
import { getMoveIntent, consumeActionPress } from './inputController.js';
import { getPlatformerPlayer } from './platformerLevelController.js';
import { stepBody, returnToSafeSpot } from './platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from './platformerMapController.js';
import { applyDamage } from './damageController.js';
import { triggerDamageFeedback } from './damageFeedbackController.js';

export function damagePlatformerPlayer(amount) {
  const wasDamaged = applyDamage(getPlatformerPlayer(), amount, PLAYER_INVULNERABLE_SECONDS);
  if (wasDamaged) {
    triggerDamageFeedback();
  }
  return wasDamaged;
}

function recoverFromHazard(player) {
  if (!isBodyInHazard(player)) {
    return;
  }
  damagePlatformerPlayer(WATER_DAMAGE);
  returnToSafeSpot(player);
}

export function updatePlatformerPlayer(delta) {
  const player = getPlatformerPlayer();
  const moveX = getMoveIntent().right;
  const intent = { moveX, jumpPressed: consumeActionPress('jump') };
  stepBody(player, intent, delta, isSolidAt);
  player.moving = moveX !== 0;
  recoverFromHazard(player);
}
