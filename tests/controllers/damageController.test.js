import { describe, it, expect, beforeEach } from 'vitest';
import {
  isAlive,
  getLifeRatio,
  applyDamage,
  updateDamageTimers,
} from '../../src/controllers/damageController.js';
import { startLevel, getPlayer } from '../../src/controllers/levelController.js';
import { HIT_FLASH_SECONDS, PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const DAMAGE = 10;
const INVULNERABLE_SECONDS = 0.5;
const HALF_FLASH_SECONDS = HIT_FLASH_SECONDS / 2;
const HUGE_DAMAGE = 100000;
const LONG_PAUSE_SECONDS = 100;

function buildLevel() {
  return { player: { actorId: 'ela', x: 0, z: 0, facing: 0 } };
}

describe('damageController', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('takes the damage from the life', () => {
    const wasDamaged = applyDamage(getPlayer(), DAMAGE, 0);
    expect(wasDamaged).toBe(true);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('never lets the life go below zero', () => {
    applyDamage(getPlayer(), HUGE_DAMAGE, 0);
    expect(getPlayer().life).toBe(0);
    expect(isAlive(getPlayer())).toBe(false);
  });

  it('ignores damage on an actor that is already dead', () => {
    applyDamage(getPlayer(), HUGE_DAMAGE, 0);
    expect(applyDamage(getPlayer(), DAMAGE, 0)).toBe(false);
    expect(getPlayer().life).toBe(0);
  });

  it('ignores damage while the actor is invulnerable', () => {
    applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS);
    expect(applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS)).toBe(false);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('takes damage again after the invulnerability ends', () => {
    applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS);
    updateDamageTimers(INVULNERABLE_SECONDS);
    expect(applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS)).toBe(true);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - 2 * DAMAGE);
  });

  it('starts the hit flash when damaged', () => {
    applyDamage(getPlayer(), DAMAGE, 0);
    expect(getPlayer().hitFlashRemaining).toBe(HIT_FLASH_SECONDS);
  });

  it('does not start the hit flash when the damage is ignored', () => {
    applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS);
    updateDamageTimers(HIT_FLASH_SECONDS);
    applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS);
    expect(getPlayer().hitFlashRemaining).toBe(0);
  });

  it('counts the hit flash down with the delta', () => {
    applyDamage(getPlayer(), DAMAGE, 0);
    updateDamageTimers(HALF_FLASH_SECONDS);
    expect(getPlayer().hitFlashRemaining).toBeCloseTo(HALF_FLASH_SECONDS, 5);
  });

  it('never lets the timers go below zero', () => {
    applyDamage(getPlayer(), DAMAGE, INVULNERABLE_SECONDS);
    updateDamageTimers(LONG_PAUSE_SECONDS);
    expect(getPlayer().hitFlashRemaining).toBe(0);
    expect(getPlayer().invulnerableRemaining).toBe(0);
  });

  it('gives the life as a ratio of the maximum', () => {
    expect(getLifeRatio(getPlayer())).toBe(1);
    applyDamage(getPlayer(), PLAYER_MAX_LIFE / 4, 0);
    expect(getLifeRatio(getPlayer())).toBe(0.75);
  });
});
