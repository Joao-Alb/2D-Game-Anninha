import { ACTOR_ROLES } from '../config/platformer/actors.js';
import { HIT_FLASH_SECONDS } from '../config/combat.js';
import { BLINK_PERIOD_SECONDS, DOWNED_OPACITY } from '../config/platformer/animation.js';
import { getActorHitTint } from './damageFeedbackController.js';

const NO_TINT = 0;
const BLINK_PHASES = 2;

export function getPlatformerHitTint(actor) {
  if (actor.role === ACTOR_ROLES.player) {
    return getActorHitTint(actor);
  }
  if (actor.role === ACTOR_ROLES.enemy) {
    return actor.hitFlashRemaining / HIT_FLASH_SECONDS;
  }
  return NO_TINT;
}

function isBlinkedOut(actor) {
  if (actor.invulnerableRemaining <= 0) {
    return false;
  }
  return Math.floor(actor.invulnerableRemaining / BLINK_PERIOD_SECONDS) % BLINK_PHASES === 0;
}

export function getPlatformerActorOpacity(actor) {
  if (isBlinkedOut(actor)) {
    return DOWNED_OPACITY;
  }
  return actor.opacity;
}
