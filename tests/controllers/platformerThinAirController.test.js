import { describe, it, expect, beforeEach } from 'vitest';
import {
  updatePlatformerThinAir,
  isPlatformerThinAirWellFormed,
} from '../../src/controllers/platformerThinAirController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const LIFE_LOSS_PER_SECOND = 2;
const MIN_LIFE = 40;
const THIN_AIR = { lifeLossPerSecond: LIFE_LOSS_PER_SECOND, minLife: MIN_LIFE };
const FRAME_SECONDS = 0.1;
const LONG_TIME_SECONDS = 1000;
const FRAMES_IN_TEN_SECONDS = 100;
const TEN_SECONDS = 10;
const LIFE_BELOW_THE_FLOOR = 30;

function startLevelWithThinAir() {
  startPlatformerLevel(buildPlatformerLevel({ thinAir: THIN_AIR }));
}

describe('updatePlatformerThinAir', () => {
  it('takes life from the player slowly, using the time of the frame', () => {
    startLevelWithThinAir();
    updatePlatformerThinAir(1);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - LIFE_LOSS_PER_SECOND);
  });

  it('takes the same life in many small frames as in one long second', () => {
    startLevelWithThinAir();
    for (let frame = 0; frame < FRAMES_IN_TEN_SECONDS; frame += 1) {
      updatePlatformerThinAir(FRAME_SECONDS);
    }
    expect(getPlatformerPlayer().life).toBeCloseTo(PLAYER_MAX_LIFE - LIFE_LOSS_PER_SECOND * TEN_SECONDS, 5);
  });

  it('stops at the minimum life: the air alone never kills', () => {
    startLevelWithThinAir();
    updatePlatformerThinAir(LONG_TIME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(MIN_LIFE);
    updatePlatformerThinAir(LONG_TIME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(MIN_LIFE);
  });

  it('does not give life back to a player who is already below the minimum', () => {
    startLevelWithThinAir();
    getPlatformerPlayer().life = LIFE_BELOW_THE_FLOOR;
    updatePlatformerThinAir(1);
    expect(getPlatformerPlayer().life).toBe(LIFE_BELOW_THE_FLOOR);
  });

  it('does not touch a dead player', () => {
    startLevelWithThinAir();
    getPlatformerPlayer().life = 0;
    updatePlatformerThinAir(1);
    expect(getPlatformerPlayer().life).toBe(0);
  });

  it('takes nothing in a level without thin air', () => {
    startPlatformerLevel(buildPlatformerLevel());
    updatePlatformerThinAir(LONG_TIME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('is applied again from the start when the level restarts', () => {
    startLevelWithThinAir();
    updatePlatformerThinAir(LONG_TIME_SECONDS);
    startLevelWithThinAir();
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });
});

describe('isPlatformerThinAirWellFormed', () => {
  beforeEach(() => startLevelWithThinAir());

  it('accepts a loss per second above zero and a minimum life below the full life', () => {
    expect(isPlatformerThinAirWellFormed(THIN_AIR)).toBe(true);
    expect(isPlatformerThinAirWellFormed({ lifeLossPerSecond: 0.1, minLife: 0 })).toBe(true);
  });

  it('rejects a loss that is zero, negative or not a number', () => {
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, lifeLossPerSecond: 0 })).toBe(false);
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, lifeLossPerSecond: -1 })).toBe(false);
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, lifeLossPerSecond: 'fast' })).toBe(false);
  });

  it('rejects a minimum life that is negative, not below the full life or not a number', () => {
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, minLife: -1 })).toBe(false);
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, minLife: PLAYER_MAX_LIFE })).toBe(false);
    expect(isPlatformerThinAirWellFormed({ ...THIN_AIR, minLife: undefined })).toBe(false);
  });

  it('rejects something that is not an object', () => {
    expect(isPlatformerThinAirWellFormed(null)).toBe(false);
    expect(isPlatformerThinAirWellFormed(3)).toBe(false);
  });
});
