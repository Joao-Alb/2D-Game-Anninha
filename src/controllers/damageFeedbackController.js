import {
  DAMAGE_VIGNETTE_PEAK_OPACITY,
  DAMAGE_VIGNETTE_SECONDS,
  CAMERA_SHAKE_SECONDS,
  CAMERA_SHAKE_AMPLITUDE,
  CAMERA_SHAKE_FREQUENCY_X,
  CAMERA_SHAKE_FREQUENCY_Y,
  LOW_LIFE_RATIO,
  LOW_LIFE_MIN_OPACITY,
  LOW_LIFE_MAX_OPACITY,
  LOW_LIFE_PULSE_SECONDS,
  HUD_BAR_FLASH_SECONDS,
  BODY_FLASH_SECONDS,
  BODY_FLASH_BLINKS,
} from '../config/damageFeedback.js';
import { ACTOR_ROLES } from '../config/platformer/actors.js';
import { getProgress } from './easingController.js';
import { isAlive, getLifeRatio } from './damageController.js';

const NO_DAMAGE_YET = Infinity;
const FULL_TURN = Math.PI * 2;
const NO_TINT = 0;
const NO_WATCHED_PLAYER = null;

let secondsSinceDamage = NO_DAMAGE_YET;
let lowLifePulseActive = false;
let lowLifePulseSeconds = 0;

export function resetDamageFeedback() {
  secondsSinceDamage = NO_DAMAGE_YET;
  lowLifePulseActive = false;
  lowLifePulseSeconds = 0;
}

export function triggerDamageFeedback() {
  secondsSinceDamage = 0;
}

function isLowLife(player) {
  return isAlive(player) && getLifeRatio(player) <= LOW_LIFE_RATIO;
}

function updateLowLifePulse(delta, watchedPlayer) {
  lowLifePulseActive = watchedPlayer !== NO_WATCHED_PLAYER && isLowLife(watchedPlayer);
  if (!lowLifePulseActive) {
    lowLifePulseSeconds = 0;
    return;
  }
  lowLifePulseSeconds += delta;
}

export function updateDamageFeedback(delta, watchedPlayer) {
  secondsSinceDamage += delta;
  updateLowLifePulse(delta, watchedPlayer);
}

function getRemainingRatio(seconds) {
  return 1 - getProgress(secondsSinceDamage, seconds);
}

function getHitVignetteOpacity() {
  const remaining = getRemainingRatio(DAMAGE_VIGNETTE_SECONDS);
  return DAMAGE_VIGNETTE_PEAK_OPACITY * remaining * remaining;
}

function getLowLifeOpacity() {
  if (!lowLifePulseActive) {
    return 0;
  }
  const wave = 0.5 - 0.5 * Math.cos((FULL_TURN * lowLifePulseSeconds) / LOW_LIFE_PULSE_SECONDS);
  return LOW_LIFE_MIN_OPACITY + (LOW_LIFE_MAX_OPACITY - LOW_LIFE_MIN_OPACITY) * wave;
}

export function getDamageVignetteOpacity() {
  return Math.max(getHitVignetteOpacity(), getLowLifeOpacity());
}

export function getCameraShakeOffset() {
  const remaining = getRemainingRatio(CAMERA_SHAKE_SECONDS);
  if (remaining === 0) {
    return { x: 0, y: 0 };
  }
  const amplitude = CAMERA_SHAKE_AMPLITUDE * remaining;
  return {
    x: Math.sin(secondsSinceDamage * CAMERA_SHAKE_FREQUENCY_X) * amplitude,
    y: Math.sin(secondsSinceDamage * CAMERA_SHAKE_FREQUENCY_Y) * amplitude,
  };
}

export function isHudBarFlashing() {
  return getRemainingRatio(HUD_BAR_FLASH_SECONDS) > 0;
}

function getBodyFlashAmount() {
  const progress = getProgress(secondsSinceDamage, BODY_FLASH_SECONDS);
  const blink = 0.5 + 0.5 * Math.cos(FULL_TURN * BODY_FLASH_BLINKS * progress);
  return (1 - progress) * blink;
}

export function getActorHitTint(actor) {
  if (actor.role !== ACTOR_ROLES.player) {
    return NO_TINT;
  }
  return getBodyFlashAmount();
}
