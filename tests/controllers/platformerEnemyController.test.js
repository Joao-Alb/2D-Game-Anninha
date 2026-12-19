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
import { ENEMY_STATES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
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

const ROBOT = PLATFORMER_ENEMY_TYPES.robot;
const ROBOT_SHOTS_TO_DEFEAT = 16;
const CAR_ROOF_HEIGHT = 2;
const ABOVE_ROBOT_HEIGHT = 4.5;

function startWithRobot(robotOverrides = {}, playerX = 5) {
  const robot = { id: 'robo1', type: 'robot', x: 30, y: GROUND_TOP, facing: -1, visible: true, ...robotOverrides };
  startPlatformerLevel(buildPlatformerLevel({ enemies: [robot], player: { actorId: 'ela', x: playerX, y: GROUND_TOP, facing: 1 } }));
}

describe('platformer robot', () => {
  beforeEach(() => startWithRobot());

  it('is much taller than the player and starts with full life', () => {
    expect(ROBOT.height).toBeGreaterThan(getPlatformerPlayer().height * 3);
    expect(getEnemy().life).toBe(ROBOT.maxLife);
  });

  it('is defeated by 16 popcorn shots', () => {
    expect(ROBOT.maxLife).toBe(PLATFORMER_WEAPONS.popcorn.damage * ROBOT_SHOTS_TO_DEFEAT);
  });

  it('walks toward the player at its own speed and faces them', () => {
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().x).toBeCloseTo(30 - ROBOT.speed * FRAME_SECONDS, PRECISION_DIGITS);
    expect(getEnemy().facing).toBe(-1);
    expect(getEnemy().moving).toBe(true);
  });

  it('reaches a player that stays still', () => {
    engageEnemy();
    const secondsToReach = (30 - 5) / ROBOT.speed + 1;
    for (let elapsed = 0; elapsed < secondsToReach; elapsed += FRAME_SECONDS) {
      updatePlatformerEnemies(FRAME_SECONDS);
    }
    expect(Math.abs(getEnemy().x - getPlatformerPlayer().x)).toBeLessThanOrEqual(ROBOT.stopDistance);
  });

  it('starts chasing when the player is inside its aggro range', () => {
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().state).toBe(ENEMY_STATES.chasing);
  });

  it('hurts the player on contact with its own damage', () => {
    startWithRobot({ x: 5 }, 5);
    engageEnemy();
    tickPlatformerDamageTimers(ROBOT.attackCooldown);
    updatePlatformerEnemies(ROBOT.attackCooldown);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - ROBOT.damage);
  });

  it('hurts a player standing on a car roof next to it', () => {
    startWithRobot({ x: 5 }, 5);
    getPlatformerPlayer().y = GROUND_TOP + CAR_ROOF_HEIGHT;
    engageEnemy();
    updatePlatformerEnemies(ROBOT.attackCooldown);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE - ROBOT.damage);
  });

  it('does not hurt a player who jumps above its head', () => {
    startWithRobot({ x: 5 }, 5);
    getPlatformerPlayer().y = GROUND_TOP + ABOVE_ROBOT_HEIGHT;
    engageEnemy();
    updatePlatformerEnemies(ROBOT.attackCooldown * 2);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('collapses instead of falling when it is defeated', () => {
    damagePlatformerEnemy(getEnemy(), ROBOT.maxLife);
    expect(getEnemy().state).toBe(ENEMY_STATES.defeated);
    expect(getEnemy().animation.name).toBe('collapse');
    expect(getEnemy().animation.seconds).toBe(ROBOT.defeatSeconds);
  });

  it('keeps the caterpillar falling when it is defeated', () => {
    startWith();
    damagePlatformerEnemy(getEnemy(), CATERPILLAR.maxLife);
    expect(getEnemy().animation.name).toBe(CATERPILLAR.defeatAnimation);
    expect(getEnemy().animation.seconds).toBe(CATERPILLAR.defeatSeconds);
  });
});

describe('platformer enemies and npcs', () => {
  const NPC_X = 29;

  it('chases the player and ignores an npc standing closer', () => {
    const enemy = { id: 'taturana1', type: 'caterpillar', x: 30, y: GROUND_TOP, facing: 1, visible: true };
    const npc = { id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP, facing: 1, visible: true };
    startPlatformerLevel(buildPlatformerLevel({ enemies: [enemy], npcs: [npc] }));
    engageEnemy();
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getEnemy().facing).toBe(-1);
    expect(getEnemy().x).toBeLessThan(30);
    expect(getPlatformerEnemies()).toHaveLength(1);
  });

  it('does not hurt the player because of an npc standing on the player', () => {
    const npc = { id: 'agune1', actorId: 'agune', x: 5, y: GROUND_TOP, facing: 1, visible: true };
    startPlatformerLevel(buildPlatformerLevel({ enemies: [], npcs: [npc] }));
    updatePlatformerEnemies(FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });
});
