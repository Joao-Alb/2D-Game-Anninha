import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  resetPlatformerTriggers,
  takeFiredPlatformerTrigger,
  isKnownPlatformerTriggerType,
  isPlatformerTriggerConditionWellFormed,
} from '../../src/controllers/platformerTriggerController.js';
import { startPlatformerLevel, getPlatformerPlayer, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { damagePlatformerEnemy } from '../../src/controllers/platformerEnemyController.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const AREA = { minX: 10, maxX: 20 };
const AREA_TRIGGER = { id: 'area', when: { type: 'playerInArea', area: AREA }, cutscene: 'scene' };
const LIFE_TRIGGER = { id: 'life', when: { type: 'enemyLifeBelow', actorId: 'taturana1', ratio: 0.5 }, cutscene: 'half' };

function startWithTriggers(triggers) {
  startPlatformerLevel(buildPlatformerLevel({ triggers }));
  resetPlatformerTriggers();
}

describe('platformer triggers', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

  it('fires when the player enters the area', () => {
    startWithTriggers([AREA_TRIGGER]);
    expect(takeFiredPlatformerTrigger()).toBeNull();
    getPlatformerPlayer().x = 12;
    expect(takeFiredPlatformerTrigger().id).toBe('area');
  });

  it('does not fire when the player is outside the area', () => {
    startWithTriggers([AREA_TRIGGER]);
    getPlatformerPlayer().x = 25;
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });

  it('fires only once by default', () => {
    startWithTriggers([AREA_TRIGGER]);
    getPlatformerPlayer().x = 12;
    takeFiredPlatformerTrigger();
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });

  it('fires again after leaving the area when it is not once-only', () => {
    startWithTriggers([{ ...AREA_TRIGGER, once: false }]);
    getPlatformerPlayer().x = 12;
    takeFiredPlatformerTrigger();
    getPlatformerPlayer().x = 30;
    takeFiredPlatformerTrigger();
    getPlatformerPlayer().x = 12;
    expect(takeFiredPlatformerTrigger()).not.toBeNull();
  });

  it('fires when an enemy life drops below the ratio', () => {
    startWithTriggers([LIFE_TRIGGER]);
    expect(takeFiredPlatformerTrigger()).toBeNull();
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), 11);
    expect(takeFiredPlatformerTrigger().id).toBe('life');
  });

  it('does not fire when the enemy has exactly the ratio of life', () => {
    startWithTriggers([LIFE_TRIGGER]);
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), 10);
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });

  it('ignores triggers with an unknown condition and warns', () => {
    startWithTriggers([{ id: 'bad', when: { type: 'nope' }, cutscene: 'scene' }]);
    expect(takeFiredPlatformerTrigger()).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });

  it('ignores triggers with a badly formed area', () => {
    startWithTriggers([{ id: 'bad', when: { type: 'playerInArea', area: { minX: 1 } }, cutscene: 'scene' }]);
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });

  it('works with no triggers at all', () => {
    startWithTriggers(undefined);
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });
});

describe('platformer trigger condition checks', () => {
  it('knows the supported condition types', () => {
    expect(isKnownPlatformerTriggerType('playerInArea')).toBe(true);
    expect(isKnownPlatformerTriggerType('enemyLifeBelow')).toBe(true);
    expect(isKnownPlatformerTriggerType('elapsedSeconds')).toBe(false);
  });

  it('checks that each condition has its fields', () => {
    expect(isPlatformerTriggerConditionWellFormed(AREA_TRIGGER.when)).toBe(true);
    expect(isPlatformerTriggerConditionWellFormed({ type: 'playerInArea' })).toBe(false);
    expect(isPlatformerTriggerConditionWellFormed({ type: 'enemyLifeBelow', actorId: 'x' })).toBe(false);
  });
});
