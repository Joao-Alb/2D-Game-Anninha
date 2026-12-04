import { getLevelObjective, getPlayer } from './levelController.js';
import { getEnemies, isEnemyAlive } from './enemyController.js';
import { isAlive } from './damageController.js';

function areAllEnemiesDefeated() {
  return !getEnemies().some(isEnemyAlive);
}

const OBJECTIVE_CHECKS = {
  defeatAllEnemies: areAllEnemiesDefeated,
};

export function isLevelWon() {
  const check = OBJECTIVE_CHECKS[getLevelObjective()?.type];
  if (!check) {
    return false;
  }
  return check();
}

export function isLevelLost() {
  return !isAlive(getPlayer());
}
