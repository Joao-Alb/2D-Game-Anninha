import { HIT_FLASH_SECONDS } from '../config/combat.js';
import { getActors } from './levelController.js';

export function isAlive(actor) {
  return actor.life > 0;
}

export function getLifeRatio(actor) {
  return actor.life / actor.maxLife;
}

export function applyDamage(actor, amount, invulnerableSeconds) {
  if (!isAlive(actor) || actor.invulnerableRemaining > 0) {
    return false;
  }
  actor.life = Math.max(0, actor.life - amount);
  actor.invulnerableRemaining = invulnerableSeconds;
  actor.hitFlashRemaining = HIT_FLASH_SECONDS;
  return true;
}

export function tickActorDamageTimers(actor, delta) {
  actor.invulnerableRemaining = Math.max(0, actor.invulnerableRemaining - delta);
  actor.hitFlashRemaining = Math.max(0, actor.hitFlashRemaining - delta);
}

export function updateDamageTimers(delta) {
  getActors().forEach((actor) => tickActorDamageTimers(actor, delta));
}
