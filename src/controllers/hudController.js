import { getPlayer } from './levelController.js';
import { getEngagedEnemy, getEnemyType } from './enemyController.js';
import { getLifeRatio } from './damageController.js';
import { isHudBarFlashing } from './damageFeedbackController.js';

export function getHudState() {
  const enemy = getEngagedEnemy();
  const playerLifeRatio = getLifeRatio(getPlayer());
  const playerDamageFlash = isHudBarFlashing();
  if (enemy === null) {
    return { playerLifeRatio, playerDamageFlash, enemyNameKey: null, enemyLifeRatio: null };
  }
  return {
    playerLifeRatio,
    playerDamageFlash,
    enemyNameKey: getEnemyType(enemy).nameKey,
    enemyLifeRatio: getLifeRatio(enemy),
  };
}
