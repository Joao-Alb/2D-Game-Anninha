import { describe, it, expect, beforeEach } from 'vitest';
import { getPlatformerHudState } from '../../src/controllers/platformerHudController.js';
import { isPlatformerLevelWon, isPlatformerLevelLost } from '../../src/controllers/platformerObjectiveController.js';
import { getPlatformerHitTint } from '../../src/controllers/platformerFeedbackController.js';
import { startPlatformerLevel, getPlatformerPlayer, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { damagePlatformerEnemy } from '../../src/controllers/platformerEnemyController.js';
import { damagePlatformerPlayer } from '../../src/controllers/platformerPlayerController.js';
import { resetDamageFeedback } from '../../src/controllers/damageFeedbackController.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const ENEMY_MAX_LIFE = PLATFORMER_ENEMY_TYPES.caterpillar.maxLife;

describe('platformer hud state', () => {
  beforeEach(() => {
    startPlatformerLevel(buildPlatformerLevel());
    resetDamageFeedback();
  });

  it('shows a full life bar and no enemy bar before the fight', () => {
    expect(getPlatformerHudState()).toEqual({
      playerLifeRatio: 1,
      playerDamageFlash: false,
      enemyNameKey: null,
      enemyLifeRatio: null,
    });
  });

  it('shows the enemy bar once the caterpillar is engaged', () => {
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), 5);
    const state = getPlatformerHudState();
    expect(state.enemyNameKey).toBe('caterpillarName');
    expect(state.enemyLifeRatio).toBeCloseTo((ENEMY_MAX_LIFE - 5) / ENEMY_MAX_LIFE, 5);
  });

  it('shows the player life ratio and flashes the bar on damage', () => {
    damagePlatformerPlayer(25);
    const state = getPlatformerHudState();
    expect(state.playerLifeRatio).toBeCloseTo((PLAYER_MAX_LIFE - 25) / PLAYER_MAX_LIFE, 5);
    expect(state.playerDamageFlash).toBe(true);
  });
});

describe('platformer objective', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('is not won while the caterpillar is alive, even hidden', () => {
    getPlatformerActorById('taturana1').visible = false;
    expect(isPlatformerLevelWon()).toBe(false);
  });

  it('is won when every enemy is defeated', () => {
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), ENEMY_MAX_LIFE);
    expect(isPlatformerLevelWon()).toBe(true);
  });

  it('is never won without a known objective', () => {
    startPlatformerLevel(buildPlatformerLevel({ objective: undefined, enemies: [] }));
    expect(isPlatformerLevelWon()).toBe(false);
  });

  it('is lost when the player has no life left', () => {
    expect(isPlatformerLevelLost()).toBe(false);
    getPlatformerPlayer().life = 0;
    expect(isPlatformerLevelLost()).toBe(true);
  });
});

describe('platformer hit tint', () => {
  beforeEach(() => {
    startPlatformerLevel(buildPlatformerLevel());
    resetDamageFeedback();
  });

  it('is zero for a companion', () => {
    expect(getPlatformerHitTint(getPlatformerActorById('eu1'))).toBe(0);
  });

  it('flashes the enemy while it was just hit', () => {
    const enemy = getPlatformerActorById('taturana1');
    expect(getPlatformerHitTint(enemy)).toBe(0);
    damagePlatformerEnemy(enemy, 1);
    expect(getPlatformerHitTint(enemy)).toBeGreaterThan(0);
  });

  it('flashes the player right after damage', () => {
    damagePlatformerPlayer(10);
    expect(getPlatformerHitTint(getPlatformerPlayer())).toBeGreaterThan(0);
  });
});
