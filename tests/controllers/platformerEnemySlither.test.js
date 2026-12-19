import { describe, it, expect } from 'vitest';
import {
  updatePlatformerEnemies,
  damagePlatformerEnemy,
  getPlatformerEnemies,
  getPlatformerEnemyHitBoxes,
} from '../../src/controllers/platformerEnemyController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import {
  tryFirePlatformerProjectile,
  updatePlatformerProjectiles,
  resetPlatformerProjectiles,
  getPlatformerWeapon,
} from '../../src/controllers/platformerProjectileController.js';
import { tickPlatformerDamageTimers } from '../../src/controllers/platformerCombatController.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_STATES } from '../../src/config/platformer/enemyTypes.js';
import { SERPENT_PIECE_OFFSETS } from '../../src/config/platformer/animation.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { buildStairsLevel, buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const AMARU = PLATFORMER_ENEMY_TYPES.amaru;
const LOW_GROUND = 3;
const HIGH_GROUND = 5;
const STEP_COLUMN = 20;
const MAP_COLUMNS = 40;
const FRAME_SECONDS = 0.05;
const SETTLE_SECONDS = 4;
const LAST_PIECE = SERPENT_PIECE_OFFSETS.length - 1;
const TAIL_PIECE_OFFSET = SERPENT_PIECE_OFFSETS[0];

function twoLevels(column) {
  return column < STEP_COLUMN ? LOW_GROUND : HIGH_GROUND;
}

function startStairs({ enemy, player }) {
  const columnHeights = Array.from({ length: MAP_COLUMNS }, (_, column) => twoLevels(column));
  startPlatformerLevel(buildStairsLevel({ columnHeights, enemy, player }));
  resetPlatformerProjectiles();
  return getPlatformerEnemies()[0];
}

function runFor(seconds, update) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    update(FRAME_SECONDS);
  }
}

describe('slithering enemy on the ground', () => {
  it('chases the player along the ground and ends at the height of the step under it', () => {
    const amaru = startStairs({ enemy: { x: 30, y: HIGH_GROUND }, player: { x: 5, y: LOW_GROUND } });
    runFor(SETTLE_SECONDS * 2, updatePlatformerEnemies);
    expect(amaru.x).toBeLessThan(STEP_COLUMN - SERPENT_PIECE_OFFSETS[LAST_PIECE]);
    expect(amaru.y).toBe(LOW_GROUND);
    expect(amaru.segments.every((segment) => segment.y === LOW_GROUND)).toBe(true);
  });

  it('goes up a step toward a player who stands higher', () => {
    const amaru = startStairs({ enemy: { x: 10, y: LOW_GROUND }, player: { x: 35, y: HIGH_GROUND } });
    runFor(SETTLE_SECONDS * 3, updatePlatformerEnemies);
    expect(amaru.x).toBeGreaterThan(STEP_COLUMN - TAIL_PIECE_OFFSET);
    expect(amaru.segments.every((segment) => segment.y === HIGH_GROUND)).toBe(true);
  });

  it('stays between the two grounds while it crosses the step and never goes up while going down', () => {
    const amaru = startStairs({ enemy: { x: 30, y: HIGH_GROUND }, player: { x: 5, y: LOW_GROUND } });
    let previousHeights = amaru.segments.map((segment) => segment.y);
    runFor(SETTLE_SECONDS * 2, (delta) => {
      updatePlatformerEnemies(delta);
      amaru.segments.forEach((segment, index) => {
        expect(segment.y).toBeLessThanOrEqual(previousHeights[index]);
        expect(segment.y).toBeGreaterThanOrEqual(LOW_GROUND);
      });
      previousHeights = amaru.segments.map((segment) => segment.y);
    });
  });

  it('does not move the segments of an enemy that is hidden', () => {
    const amaru = startStairs({ enemy: { x: 30, y: HIGH_GROUND, visible: false }, player: { x: 5, y: LOW_GROUND } });
    amaru.x = 10;
    runFor(SETTLE_SECONDS, updatePlatformerEnemies);
    expect(amaru.segments.every((segment) => segment.y === HIGH_GROUND)).toBe(true);
  });
});

describe('slithering enemy contact damage', () => {
  const TINY_FRAME_SECONDS = 0.001;
  const AMARU_X_WITH_TAIL_ON_LOW_GROUND = STEP_COLUMN + 1.5;
  const PLAYER_ABOVE_THE_BODY_Y = HIGH_GROUND + AMARU.height + 1;

  function startReadyToStrike(player) {
    const amaru = startStairs({ enemy: { x: AMARU_X_WITH_TAIL_ON_LOW_GROUND, y: HIGH_GROUND }, player });
    damagePlatformerEnemy(amaru, 1);
    amaru.attackCooldownRemaining = 0;
    return amaru;
  }

  it('hurts the player touched by the tail on the low ground, while the middle of the body is higher', () => {
    const tailX = AMARU_X_WITH_TAIL_ON_LOW_GROUND + TAIL_PIECE_OFFSET;
    const amaru = startReadyToStrike({ x: tailX, y: LOW_GROUND });
    expect(amaru.y).toBe(HIGH_GROUND);
    updatePlatformerEnemies(TINY_FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - AMARU.damage);
  });

  it('hurts the player touched by the middle of the body', () => {
    startReadyToStrike({ x: AMARU_X_WITH_TAIL_ON_LOW_GROUND, y: HIGH_GROUND });
    updatePlatformerEnemies(TINY_FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - AMARU.damage);
  });

  it('does not hurt a player who is above the body', () => {
    startReadyToStrike({ x: AMARU_X_WITH_TAIL_ON_LOW_GROUND, y: PLAYER_ABOVE_THE_BODY_Y });
    updatePlatformerEnemies(TINY_FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('waits for its cooldown between two hits', () => {
    startReadyToStrike({ x: AMARU_X_WITH_TAIL_ON_LOW_GROUND, y: HIGH_GROUND });
    updatePlatformerEnemies(TINY_FRAME_SECONDS);
    tickPlatformerDamageTimers(TINY_FRAME_SECONDS);
    updatePlatformerEnemies(TINY_FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - AMARU.damage);
  });
});

describe('hit boxes of enemies', () => {
  it('uses the enemy itself as the only box when it does not slither', () => {
    startPlatformerLevel(buildPlatformerLevel());
    const [caterpillar] = getPlatformerEnemies();
    expect(getPlatformerEnemyHitBoxes(caterpillar)).toEqual([caterpillar]);
  });

  it('uses one box for each segment of a slithering enemy', () => {
    const amaru = startStairs({ enemy: { x: 30, y: HIGH_GROUND }, player: { x: 5, y: LOW_GROUND } });
    expect(getPlatformerEnemyHitBoxes(amaru)).toHaveLength(SERPENT_PIECE_OFFSETS.length);
  });
});

describe('shots against a slithering enemy', () => {
  const AMARU_X_WITH_TAIL_ON_LOW_GROUND = STEP_COLUMN + 1.5;

  function startWithTailOnLowGround() {
    const amaru = startStairs({ enemy: { x: AMARU_X_WITH_TAIL_ON_LOW_GROUND, y: HIGH_GROUND }, player: { x: 5, y: LOW_GROUND } });
    getPlatformerPlayer().facing = 1;
    return amaru;
  }

  function shootOnce() {
    updatePlatformerProjectiles(getPlatformerWeapon().cooldown);
    tryFirePlatformerProjectile();
    runFor(1, updatePlatformerProjectiles);
  }

  it('hits the tail that is low on the ground, even though the middle of the body is higher', () => {
    const amaru = startWithTailOnLowGround();
    expect(amaru.y).toBe(HIGH_GROUND);
    shootOnce();
    expect(amaru.life).toBeLessThan(amaru.maxLife);
  });

  it('takes exactly the weapon damage from one shot', () => {
    const amaru = startWithTailOnLowGround();
    shootOnce();
    expect(amaru.maxLife - amaru.life).toBe(getPlatformerWeapon().damage);
  });

  it('is not hit by a shot that does not reach it', () => {
    const amaru = startWithTailOnLowGround();
    getPlatformerPlayer().facing = -1;
    shootOnce();
    expect(amaru.life).toBe(amaru.maxLife);
  });
});

describe('walking enemy that follows the ground', () => {
  const ETZINHO = PLATFORMER_ENEMY_TYPES.etzinho;
  const CATERPILLAR = PLATFORMER_ENEMY_TYPES.caterpillar;
  const WALK_SECONDS = 6;

  function startOnSteps({ type, enemyX, enemyY, playerX, playerY }) {
    const columnHeights = Array.from({ length: MAP_COLUMNS }, (_, column) => twoLevels(column));
    startPlatformerLevel(
      buildStairsLevel({
        columnHeights,
        enemy: { id: 'walker1', type, x: enemyX, y: enemyY },
        player: { x: playerX, y: playerY },
      }),
    );
    const walker = getPlatformerEnemies()[0];
    walker.state = ENEMY_STATES.chasing;
    return walker;
  }

  it('says in its type that the etzinho follows the ground and the caterpillar does not', () => {
    expect(ETZINHO.followsGround).toBe(true);
    expect(CATERPILLAR.followsGround).toBeUndefined();
  });

  it('climbs the step when it walks toward a player who stands higher', () => {
    const walker = startOnSteps({ type: 'etzinho', enemyX: 10, enemyY: LOW_GROUND, playerX: 35, playerY: HIGH_GROUND });
    runFor(WALK_SECONDS, updatePlatformerEnemies);
    expect(walker.x).toBeGreaterThan(STEP_COLUMN);
    expect(walker.y).toBe(HIGH_GROUND);
  });

  it('goes down a step when it walks toward a player who stands lower', () => {
    const walker = startOnSteps({ type: 'etzinho', enemyX: 30, enemyY: HIGH_GROUND, playerX: 5, playerY: LOW_GROUND });
    runFor(WALK_SECONDS, updatePlatformerEnemies);
    expect(walker.x).toBeLessThan(STEP_COLUMN);
    expect(walker.y).toBe(LOW_GROUND);
  });

  it('keeps the height it had when its type does not follow the ground', () => {
    const walker = startOnSteps({ type: 'caterpillar', enemyX: 30, enemyY: HIGH_GROUND, playerX: 5, playerY: LOW_GROUND });
    runFor(WALK_SECONDS, updatePlatformerEnemies);
    expect(walker.x).toBeLessThan(STEP_COLUMN);
    expect(walker.y).toBe(HIGH_GROUND);
  });
});
