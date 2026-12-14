import { describe, it, expect, beforeEach } from 'vitest';
import {
  updatePlatformerEnemies,
  damagePlatformerEnemy,
  getPlatformerEnemies,
  getEngagedPlatformerEnemy,
  canPlatformerEnemyBeHit,
} from '../../src/controllers/platformerEnemyController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { tickPlatformerDamageTimers } from '../../src/controllers/platformerCombatController.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { buildPlatformerLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 0.1;
const CATERPILLAR = PLATFORMER_ENEMY_TYPES.caterpillar;
const PRECISION_DIGITS = 5;

function getEnemy() {
  return getPlatformerEnemies()[0];
}

function startWith(enemyOverrides = {}, playerX = 5) {
  const enemy = { id: 'taturana1', type: 'caterpillar', x: 30, y: GROUND_TOP, facing: 1, visible: true, ...enemyOverrides };
  startPlatformerLevel(buildPlatformerLevel({ enemies: [enemy], player: { actorId: 'ela', x: playerX, y: GROUND_TOP, facing: 1 } }));
}

function engageEnemy() {
  damagePlatformerEnemy(getEnemy(), 1);
}

describe('platformer caterpillar movement', () => {
  beforeEach(() => startWith());

  it('stays idle while the player is out of the aggro range', () => {
    startWith({ x: 30 }, 30 - CATERPILLAR.aggroRange - 1);
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().state).toBe(ENEMY_STATES.idle);
    expect(getEnemy().x).toBe(30);
  });

  it('starts chasing when the player is inside the aggro range', () => {
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().state).toBe(ENEMY_STATES.chasing);
  });

  it('crawls toward a player on its left and faces left', () => {
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().x).toBeCloseTo(30 - CATERPILLAR.speed * FRAME_SECONDS, PRECISION_DIGITS);
    expect(getEnemy().facing).toBe(-1);
    expect(getEnemy().moving).toBe(true);
  });

  it('crawls toward a player on its right and faces right', () => {
    startWith({ x: 10 }, 20);
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().x).toBeGreaterThan(10);
    expect(getEnemy().facing).toBe(1);
  });

  it('keeps its height on the ground while crawling', () => {
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().y).toBe(GROUND_TOP);
  });

  it('stops moving when it reaches the player', () => {
    startWith({ x: 5.2 }, 5);
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().moving).toBe(false);
  });

  it('never moves past the player in a single step', () => {
    startWith({ x: 5.9 }, 5);
    engageEnemy();
    updatePlatformerEnemies(10);
    expect(getEnemy().x).toBeGreaterThanOrEqual(5);
  });

  it('does nothing while hidden', () => {
    startWith({ visible: false });
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().state).toBe(ENEMY_STATES.idle);
    expect(getEnemy().x).toBe(30);
  });
});

describe('platformer caterpillar damage and defeat', () => {
  beforeEach(() => startWith());

  it('loses life when hit and starts chasing', () => {
    damagePlatformerEnemy(getEnemy(), 3);
    expect(getEnemy().life).toBe(CATERPILLAR.maxLife - 3);
    expect(getEnemy().state).toBe(ENEMY_STATES.chasing);
    expect(getEngagedPlatformerEnemy()).toBe(getEnemy());
  });

  it('is defeated when its life reaches zero', () => {
    damagePlatformerEnemy(getEnemy(), CATERPILLAR.maxLife + 5);
    expect(getEnemy().life).toBe(0);
    expect(getEnemy().state).toBe(ENEMY_STATES.defeated);
    expect(getEnemy().animation.name).toBe('fall');
    expect(canPlatformerEnemyBeHit(getEnemy())).toBe(false);
  });

  it('stops moving after it is defeated', () => {
    damagePlatformerEnemy(getEnemy(), CATERPILLAR.maxLife);
    const stoppedAt = getEnemy().x;
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().x).toBe(stoppedAt);
    expect(getEnemy().moving).toBe(false);
  });

  it('ignores damage while hidden', () => {
    startWith({ visible: false });
    damagePlatformerEnemy(getEnemy(), 5);
    expect(getEnemy().life).toBe(CATERPILLAR.maxLife);
  });

  it('is not engaged while it is only idle', () => {
    expect(getEngagedPlatformerEnemy()).toBeNull();
  });
});

describe('platformer caterpillar contact damage', () => {
  beforeEach(() => startWith({ x: 5 }, 5));

  it('hurts the player when their boxes touch', () => {
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
    tickPlatformerDamageTimers(CATERPILLAR.attackCooldown);
    updatePlatformerEnemies(CATERPILLAR.attackCooldown);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - CATERPILLAR.damage);
  });

  it('does not hurt a player that is far away', () => {
    startWith({ x: 30 }, 5);
    engageEnemy();
    updatePlatformerEnemies(CATERPILLAR.attackCooldown * 2);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('does not hurt a player standing above its body', () => {
    getPlatformerPlayer().y = GROUND_TOP + CATERPILLAR.height + 0.5;
    engageEnemy();
    updatePlatformerEnemies(CATERPILLAR.attackCooldown * 2);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('waits for the attack cooldown before hurting again', () => {
    engageEnemy();
    updatePlatformerEnemies(CATERPILLAR.attackCooldown);
    const lifeAfterFirstHit = getPlatformerPlayer().life;
    tickPlatformerDamageTimers(10);
    updatePlatformerEnemies(CATERPILLAR.attackCooldown / 2);
    expect(getPlatformerPlayer().life).toBe(lifeAfterFirstHit);
    updatePlatformerEnemies(CATERPILLAR.attackCooldown);
    expect(getPlatformerPlayer().life).toBe(lifeAfterFirstHit - CATERPILLAR.damage);
  });

  it('does not attack after being defeated', () => {
    damagePlatformerEnemy(getEnemy(), CATERPILLAR.maxLife);
    updatePlatformerEnemies(CATERPILLAR.attackCooldown * 3);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });
});
