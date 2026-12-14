import { getPlatformerPlayer } from './platformerLevelController.js';
import { getEngagedPlatformerEnemy, getPlatformerEnemyType } from './platformerEnemyController.js';
import { getLifeRatio } from './damageController.js';
import { isHudBarFlashing } from './damageFeedbackController.js';

export function getPlatformerHudState() {
  const enemy = getEngagedPlatformerEnemy();
  const playerLifeRatio = getLifeRatio(getPlatformerPlayer());
  const playerDamageFlash = isHudBarFlashing();
  if (enemy === null) {
    return { playerLifeRatio, playerDamageFlash, enemyNameKey: null, enemyLifeRatio: null };
  }
  return {
    playerLifeRatio,
    playerDamageFlash,
    enemyNameKey: getPlatformerEnemyType(enemy).nameKey,
    enemyLifeRatio: getLifeRatio(enemy),
  };
}
