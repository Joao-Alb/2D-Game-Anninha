import { getPlatformerLevel, getPlatformerPlayer } from './platformerLevelController.js';
import { getPlatformerEnemies } from './platformerEnemyController.js';
import { isAlive } from './damageController.js';

function areAllEnemiesDefeated() {
  return !getPlatformerEnemies().some(isAlive);
}

const OBJECTIVE_CHECKS = {
  defeatAllEnemies: areAllEnemiesDefeated,
};

export function isKnownPlatformerObjectiveType(type) {
  return Object.hasOwn(OBJECTIVE_CHECKS, type);
}

export function isPlatformerLevelWon() {
  const check = OBJECTIVE_CHECKS[getPlatformerLevel().objective?.type];
  if (!check) {
    return false;
  }
  return check();
}

export function isPlatformerLevelLost() {
  return !isAlive(getPlatformerPlayer());
}
