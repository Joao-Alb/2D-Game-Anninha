import { getPlatformerActors } from './platformerLevelController.js';
import { tickActorDamageTimers } from './damageController.js';
import { consumeActionPress, isActionPressed } from './inputController.js';
import { tryFirePlatformerProjectile, updatePlatformerProjectiles } from './platformerProjectileController.js';
import { updatePlatformerEnemies } from './platformerEnemyController.js';

export function tickPlatformerDamageTimers(delta) {
  getPlatformerActors().forEach((actor) => tickActorDamageTimers(actor, delta));
}

function wantsToShoot() {
  const freshPress = consumeActionPress('shoot');
  return freshPress || isActionPressed('shoot');
}

export function updatePlatformerCombat(delta) {
  tickPlatformerDamageTimers(delta);
  if (wantsToShoot()) {
    tryFirePlatformerProjectile();
  }
  updatePlatformerProjectiles(delta);
  updatePlatformerEnemies(delta);
}
