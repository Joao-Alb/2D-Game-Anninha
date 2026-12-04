import { getPlayer } from './levelController.js';
import { getEngagedEnemy, getEnemyType } from './enemyController.js';
import { getLifeRatio } from './damageController.js';

export function getHudState() {
  const enemy = getEngagedEnemy();
  const playerLifeRatio = getLifeRatio(getPlayer());
  if (enemy === null) {
    return { playerLifeRatio, enemyNameKey: null, enemyLifeRatio: null };
  }
  return {
    playerLifeRatio,
    enemyNameKey: getEnemyType(enemy).nameKey,
    enemyLifeRatio: getLifeRatio(enemy),
  };
}
