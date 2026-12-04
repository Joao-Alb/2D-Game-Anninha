import { consumeActionPress } from './inputController.js';
import { updateDamageTimers } from './damageController.js';
import { tryFirePlayerProjectile, updateProjectiles } from './projectileController.js';
import { updateEnemies } from './enemyController.js';

export function updateCombat(delta) {
  updateDamageTimers(delta);
  if (consumeActionPress('action')) {
    tryFirePlayerProjectile();
  }
  updateProjectiles(delta);
  updateEnemies(delta);
}
