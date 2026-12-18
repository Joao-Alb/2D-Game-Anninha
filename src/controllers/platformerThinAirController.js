import { PLAYER_MAX_LIFE } from '../config/combat.js';
import { getPlatformerLevel, getPlatformerPlayer } from './platformerLevelController.js';
import { isAlive } from './damageController.js';

export function isPlatformerThinAirWellFormed(thinAir) {
  if (typeof thinAir !== 'object' || thinAir === null) {
    return false;
  }
  const hasValidLoss = Number.isFinite(thinAir.lifeLossPerSecond) && thinAir.lifeLossPerSecond > 0;
  const hasValidFloor = Number.isFinite(thinAir.minLife) && thinAir.minLife >= 0 && thinAir.minLife < PLAYER_MAX_LIFE;
  return hasValidLoss && hasValidFloor;
}

export function updatePlatformerThinAir(delta) {
  const { thinAir } = getPlatformerLevel();
  if (thinAir === undefined) {
    return;
  }
  const player = getPlatformerPlayer();
  if (!isAlive(player) || player.life <= thinAir.minLife) {
    return;
  }
  player.life = Math.max(thinAir.minLife, player.life - thinAir.lifeLossPerSecond * delta);
}
