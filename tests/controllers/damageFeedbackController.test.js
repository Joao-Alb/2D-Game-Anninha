import { describe, it, expect, beforeEach } from 'vitest';
import {
  resetDamageFeedback,
  triggerDamageFeedback,
  updateDamageFeedback,
  getDamageVignetteOpacity,
  getCameraShakeOffset,
  isHudBarFlashing,
  getActorHitTint,
} from '../../src/controllers/damageFeedbackController.js';
import { startLevel, getPlayer, getActorById } from '../../src/controllers/levelController.js';
import { applyDamage } from '../../src/controllers/damageController.js';
import {
  DAMAGE_VIGNETTE_PEAK_OPACITY,
  DAMAGE_VIGNETTE_SECONDS,
  CAMERA_SHAKE_SECONDS,
  CAMERA_SHAKE_AMPLITUDE,
  LOW_LIFE_MIN_OPACITY,
  LOW_LIFE_MAX_OPACITY,
  LOW_LIFE_PULSE_SECONDS,
  HUD_BAR_FLASH_SECONDS,
  BODY_FLASH_SECONDS,
} from '../../src/config/damageFeedback.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const FRAME_SECONDS = 0.05;
const LONG_PAUSE_SECONDS = 100;
const PRECISION_DIGITS = 5;
const PULSE_ALLOWED = true;
const PULSE_NOT_ALLOWED = false;
const LOW_LIFE_DAMAGE = PLAYER_MAX_LIFE * 0.8;

function buildLevel() {
  return {
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [{ id: 'robo1', type: 'robot', x: 50, z: 0, facing: 0 }],
  };
}

function hitAndWait(seconds) {
  triggerDamageFeedback();
  updateDamageFeedback(seconds, PULSE_ALLOWED);
}

function reduceLifeToLow() {
  applyDamage(getPlayer(), LOW_LIFE_DAMAGE, 0);
}

describe('damage vignette', () => {
  beforeEach(() => {
    startLevel(buildLevel());
    resetDamageFeedback();
  });

  it('is invisible when the player was never hit', () => {
    updateDamageFeedback(FRAME_SECONDS, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('peaks right after the hit', () => {
    triggerDamageFeedback();
    expect(getDamageVignetteOpacity()).toBe(DAMAGE_VIGNETTE_PEAK_OPACITY);
  });

  it('fades out smoothly, falling faster at the start than at the end', () => {
    triggerDamageFeedback();
    updateDamageFeedback(DAMAGE_VIGNETTE_SECONDS / 4, PULSE_ALLOWED);
    const quarter = getDamageVignetteOpacity();
    updateDamageFeedback(DAMAGE_VIGNETTE_SECONDS / 4, PULSE_ALLOWED);
    const half = getDamageVignetteOpacity();
    updateDamageFeedback(DAMAGE_VIGNETTE_SECONDS / 4, PULSE_ALLOWED);
    const threeQuarters = getDamageVignetteOpacity();
    expect(quarter).toBeLessThan(DAMAGE_VIGNETTE_PEAK_OPACITY);
    expect(half).toBeLessThan(quarter);
    expect(threeQuarters).toBeLessThan(half);
    expect(quarter - half).toBeGreaterThan(half - threeQuarters);
  });

  it('is gone when the fade time is over', () => {
    hitAndWait(DAMAGE_VIGNETTE_SECONDS);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('peaks again on a new hit', () => {
    hitAndWait(LONG_PAUSE_SECONDS);
    triggerDamageFeedback();
    expect(getDamageVignetteOpacity()).toBe(DAMAGE_VIGNETTE_PEAK_OPACITY);
  });

  it('clears everything on reset', () => {
    triggerDamageFeedback();
    resetDamageFeedback();
    expect(getDamageVignetteOpacity()).toBe(0);
    expect(getCameraShakeOffset()).toEqual({ x: 0, y: 0 });
    expect(isHudBarFlashing()).toBe(false);
  });
});

describe('low life pulse', () => {
  beforeEach(() => {
    startLevel(buildLevel());
    resetDamageFeedback();
  });

  it('stays off while the life is above the threshold', () => {
    applyDamage(getPlayer(), PLAYER_MAX_LIFE / 2, 0);
    updateDamageFeedback(LOW_LIFE_PULSE_SECONDS / 2, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('turns on when the life reaches the threshold', () => {
    reduceLifeToLow();
    updateDamageFeedback(LOW_LIFE_PULSE_SECONDS / 2, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBeCloseTo(LOW_LIFE_MAX_OPACITY, PRECISION_DIGITS);
  });

  it('pulses between the minimum and the maximum opacity', () => {
    reduceLifeToLow();
    updateDamageFeedback(LOW_LIFE_PULSE_SECONDS, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBeCloseTo(LOW_LIFE_MIN_OPACITY, PRECISION_DIGITS);
  });

  it('turns off when the player dies', () => {
    reduceLifeToLow();
    updateDamageFeedback(FRAME_SECONDS, PULSE_ALLOWED);
    applyDamage(getPlayer(), PLAYER_MAX_LIFE, 0);
    updateDamageFeedback(DAMAGE_VIGNETTE_SECONDS, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('turns off when the level is no longer running', () => {
    reduceLifeToLow();
    updateDamageFeedback(LOW_LIFE_PULSE_SECONDS / 2, PULSE_ALLOWED);
    updateDamageFeedback(FRAME_SECONDS, PULSE_NOT_ALLOWED);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('turns off again when the life goes back above the threshold', () => {
    reduceLifeToLow();
    updateDamageFeedback(FRAME_SECONDS, PULSE_ALLOWED);
    getPlayer().life = PLAYER_MAX_LIFE;
    updateDamageFeedback(FRAME_SECONDS, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('shows the strongest of the hit vignette and the pulse', () => {
    reduceLifeToLow();
    triggerDamageFeedback();
    updateDamageFeedback(FRAME_SECONDS, PULSE_ALLOWED);
    expect(getDamageVignetteOpacity()).toBeGreaterThan(LOW_LIFE_MAX_OPACITY);
  });
});

describe('camera shake', () => {
  beforeEach(() => {
    startLevel(buildLevel());
    resetDamageFeedback();
  });

  it('does not shake without a hit', () => {
    expect(getCameraShakeOffset()).toEqual({ x: 0, y: 0 });
  });

  it('shakes after a hit, never beyond the amplitude', () => {
    hitAndWait(FRAME_SECONDS);
    const { x, y } = getCameraShakeOffset();
    expect(Math.abs(x) + Math.abs(y)).toBeGreaterThan(0);
    expect(Math.abs(x)).toBeLessThanOrEqual(CAMERA_SHAKE_AMPLITUDE);
    expect(Math.abs(y)).toBeLessThanOrEqual(CAMERA_SHAKE_AMPLITUDE);
  });

  it('gives the same offset for the same time since the hit', () => {
    hitAndWait(FRAME_SECONDS);
    const first = getCameraShakeOffset();
    hitAndWait(FRAME_SECONDS);
    expect(getCameraShakeOffset()).toEqual(first);
  });

  it('moves x and y with different rhythms', () => {
    hitAndWait(FRAME_SECONDS);
    const { x, y } = getCameraShakeOffset();
    expect(x).not.toBe(y);
  });

  it('calms down as time passes', () => {
    hitAndWait(CAMERA_SHAKE_SECONDS * 0.9);
    const { x, y } = getCameraShakeOffset();
    expect(Math.abs(x)).toBeLessThan(CAMERA_SHAKE_AMPLITUDE * 0.2);
    expect(Math.abs(y)).toBeLessThan(CAMERA_SHAKE_AMPLITUDE * 0.2);
  });

  it('stops exactly when the shake time is over', () => {
    hitAndWait(CAMERA_SHAKE_SECONDS);
    expect(getCameraShakeOffset()).toEqual({ x: 0, y: 0 });
  });
});

describe('hud bar flash and body tint', () => {
  beforeEach(() => {
    startLevel(buildLevel());
    resetDamageFeedback();
  });

  it('does not flash the hud bar without a hit', () => {
    expect(isHudBarFlashing()).toBe(false);
  });

  it('flashes the hud bar right after a hit and stops after the flash time', () => {
    triggerDamageFeedback();
    expect(isHudBarFlashing()).toBe(true);
    updateDamageFeedback(HUD_BAR_FLASH_SECONDS, PULSE_ALLOWED);
    expect(isHudBarFlashing()).toBe(false);
  });

  it('tints the player body right after a hit', () => {
    triggerDamageFeedback();
    expect(getActorHitTint(getPlayer())).toBe(1);
  });

  it('stops tinting the player body after the body flash time', () => {
    hitAndWait(BODY_FLASH_SECONDS);
    expect(getActorHitTint(getPlayer())).toBe(0);
  });

  it('never tints the player without a hit', () => {
    expect(getActorHitTint(getPlayer())).toBe(0);
  });

  it('never tints an enemy', () => {
    triggerDamageFeedback();
    expect(getActorHitTint(getActorById('robo1'))).toBe(0);
  });
});
