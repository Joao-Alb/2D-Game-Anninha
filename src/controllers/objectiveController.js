import { getLevelObjective, getPlayer } from './levelController.js';
import { getEnemies } from './enemyController.js';
import { isAlive } from './damageController.js';

function areAllEnemiesDefeated() {
  return !getEnemies().some(isAlive);
}

const OBJECTIVE_CHECKS = {
  defeatAllEnemies: areAllEnemiesDefeated,
};

export function isKnownObjectiveType(type) {
  return Object.hasOwn(OBJECTIVE_CHECKS, type);
}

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
