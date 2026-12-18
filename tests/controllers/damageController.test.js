import { describe, it, expect, beforeEach } from 'vitest';
import {
  isAlive,
  hasLifeBar,
  restoreLife,
  getLifeRatio,
  applyDamage,
  tickActorDamageTimers,
} from '../../src/controllers/damageController.js';
import { HIT_FLASH_SECONDS, PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const DAMAGE = 10;
const INVULNERABLE_SECONDS = 0.5;
const HALF_FLASH_SECONDS = HIT_FLASH_SECONDS / 2;
const HUGE_DAMAGE = 100000;
const LONG_PAUSE_SECONDS = 100;

let player = null;

function buildPlayer() {
  return { life: PLAYER_MAX_LIFE, maxLife: PLAYER_MAX_LIFE, invulnerableRemaining: 0, hitFlashRemaining: 0 };
}

describe('damageController', () => {
  beforeEach(() => {
    player = buildPlayer();
  });

  it('takes the damage from the life', () => {
    const wasDamaged = applyDamage(player, DAMAGE, 0);
    expect(wasDamaged).toBe(true);
    expect(player.life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('never lets the life go below zero', () => {
    applyDamage(player, HUGE_DAMAGE, 0);
    expect(player.life).toBe(0);
    expect(isAlive(player)).toBe(false);
  });

  it('ignores damage on an actor that is already dead', () => {
    applyDamage(player, HUGE_DAMAGE, 0);
    expect(applyDamage(player, DAMAGE, 0)).toBe(false);
    expect(player.life).toBe(0);
  });

  it('ignores damage while the actor is invulnerable', () => {
    applyDamage(player, DAMAGE, INVULNERABLE_SECONDS);
    expect(applyDamage(player, DAMAGE, INVULNERABLE_SECONDS)).toBe(false);
    expect(player.life).toBe(PLAYER_MAX_LIFE - DAMAGE);
  });

  it('takes damage again after the invulnerability ends', () => {
    applyDamage(player, DAMAGE, INVULNERABLE_SECONDS);
    tickActorDamageTimers(player, INVULNERABLE_SECONDS);
    expect(applyDamage(player, DAMAGE, INVULNERABLE_SECONDS)).toBe(true);
    expect(player.life).toBe(PLAYER_MAX_LIFE - 2 * DAMAGE);
  });

  it('starts the hit flash when damaged', () => {
    applyDamage(player, DAMAGE, 0);
    expect(player.hitFlashRemaining).toBe(HIT_FLASH_SECONDS);
  });

  it('does not start the hit flash when the damage is ignored', () => {
    applyDamage(player, DAMAGE, INVULNERABLE_SECONDS);
    tickActorDamageTimers(player, HIT_FLASH_SECONDS);
    applyDamage(player, DAMAGE, INVULNERABLE_SECONDS);
    expect(player.hitFlashRemaining).toBe(0);
  });

  it('counts the hit flash down with the delta', () => {
    applyDamage(player, DAMAGE, 0);
    tickActorDamageTimers(player, HALF_FLASH_SECONDS);
    expect(player.hitFlashRemaining).toBeCloseTo(HALF_FLASH_SECONDS, 5);
  });

  it('never lets the timers go below zero', () => {
    applyDamage(player, DAMAGE, INVULNERABLE_SECONDS);
    tickActorDamageTimers(player, LONG_PAUSE_SECONDS);
    expect(player.hitFlashRemaining).toBe(0);
    expect(player.invulnerableRemaining).toBe(0);
  });

  it('gives the life as a ratio of the maximum', () => {
    expect(getLifeRatio(player)).toBe(1);
    applyDamage(player, PLAYER_MAX_LIFE / 4, 0);
    expect(getLifeRatio(player)).toBe(0.75);
  });
});

describe('life of actors', () => {
  it('knows which actors have life', () => {
    expect(hasLifeBar(buildPlayer())).toBe(true);
    expect(hasLifeBar({ x: 3 })).toBe(false);
  });

  it('fills the life back up to the maximum', () => {
    const actor = buildPlayer();
    applyDamage(actor, DAMAGE, 0);
    restoreLife(actor);
    expect(actor.life).toBe(PLAYER_MAX_LIFE);
  });
});
