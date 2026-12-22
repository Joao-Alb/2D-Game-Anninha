import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  updatePlatformerEnemies,
  damagePlatformerEnemy,
  getPlatformerEnemies,
} from '../../src/controllers/platformerEnemyController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_STATES } from '../../src/config/platformer/enemyTypes.js';
import { buildPlatformerLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 0.1;
const LEAP = { cooldownSeconds: 3, triggerDistance: 6, durationSeconds: 0.8, height: 2.6 };
const LEAPER_TYPE_NAME = 'leaperForTests';
const LEAPER_WIDTH = 1;
const LEAPER_STOP_DISTANCE = 0.5;
const MID_LEAP_SECONDS = LEAP.durationSeconds / 2;
const TOUCHING_OFFSET = LEAPER_STOP_DISTANCE / 2;
const EARLY_MARGIN_SECONDS = 0.5;
const COOLDOWN_SAFETY_MARGIN_SECONDS = 1;
const WAIT_CYCLES_LIMIT = 2;
const LANDING_TOLERANCE_SECONDS = FRAME_SECONDS * 2;
const FULL_LIFE_RATIO = 1;
const ENEMY_X = 20;
const PLAYER_X = 17;
const FAR_PLAYER_X = 5;
const PRECISION_DIGITS = 5;

function getEnemy() {
  return getPlatformerEnemies()[0];
}

function startWith(typeName, playerX = PLAYER_X) {
  const enemy = { id: 'leaper1', type: typeName, x: ENEMY_X, y: GROUND_TOP, facing: -1, visible: true };
  startPlatformerLevel(buildPlatformerLevel({ enemies: [enemy], player: { actorId: 'ela', x: playerX, y: GROUND_TOP, facing: 1 } }));
}

function engageEnemy() {
  damagePlatformerEnemy(getEnemy(), 1);
}

function runFor(seconds) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    updatePlatformerEnemies(FRAME_SECONDS);
  }
}

function runUntilLeapStarts() {
  const maxFrames = Math.ceil((LEAP.cooldownSeconds * WAIT_CYCLES_LIMIT) / FRAME_SECONDS);
  for (let frame = 0; frame < maxFrames && getEnemy().leapFlight === null; frame += 1) {
    updatePlatformerEnemies(FRAME_SECONDS);
  }
}

function runUntilLeapEnds() {
  const maxFrames = Math.ceil((LEAP.durationSeconds * WAIT_CYCLES_LIMIT) / FRAME_SECONDS);
  for (let frame = 0; frame < maxFrames && getEnemy().leapFlight !== null; frame += 1) {
    updatePlatformerEnemies(FRAME_SECONDS);
  }
}

describe('platformer enemy leap', () => {
  beforeEach(() => {
    PLATFORMER_ENEMY_TYPES[LEAPER_TYPE_NAME] = {
      ...PLATFORMER_ENEMY_TYPES.caterpillar,
      leap: LEAP,
      speed: 0,
      width: LEAPER_WIDTH,
      stopDistance: LEAPER_STOP_DISTANCE,
    };
    startWith(LEAPER_TYPE_NAME);
    engageEnemy();
  });

  afterEach(() => {
    delete PLATFORMER_ENEMY_TYPES[LEAPER_TYPE_NAME];
  });

  it('does not leap before the cooldown ends', () => {
    runFor(LEAP.cooldownSeconds - EARLY_MARGIN_SECONDS);
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().y).toBe(GROUND_TOP);
  });

  it('does not leap when the player is farther than the trigger distance', () => {
    startWith(LEAPER_TYPE_NAME, FAR_PLAYER_X);
    engageEnemy();
    runFor(LEAP.cooldownSeconds * WAIT_CYCLES_LIMIT);
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().y).toBe(GROUND_TOP);
  });

  it('does not leap when the player is already touching the enemy', () => {
    startWith(LEAPER_TYPE_NAME, ENEMY_X + TOUCHING_OFFSET);
    engageEnemy();
    runFor(LEAP.cooldownSeconds * WAIT_CYCLES_LIMIT);
    expect(getEnemy().leapFlight).toBeNull();
  });

  it('hurts the player on contact during the leap', () => {
    runUntilLeapStarts();
    expect(getPlatformerPlayer().life).toBe(getPlatformerPlayer().maxLife);
    runUntilLeapEnds();
    const lifeRatio = getPlatformerPlayer().life / getPlatformerPlayer().maxLife;
    expect(lifeRatio).toBeLessThan(FULL_LIFE_RATIO);
  });

  it('starts a leap toward the player when close and the cooldown is over', () => {
    runUntilLeapStarts();
    expect(getEnemy().leapFlight).not.toBeNull();
    expect(getEnemy().leapFlight.targetX).toBe(PLAYER_X);
    expect(getEnemy().facing).toBe(-1);
  });

  it('flies above the ground and between start and target in the middle of the leap', () => {
    runUntilLeapStarts();
    runFor(MID_LEAP_SECONDS);
    expect(getEnemy().y).toBeGreaterThan(GROUND_TOP);
    expect(getEnemy().x).toBeLessThan(ENEMY_X);
    expect(getEnemy().x).toBeGreaterThan(PLAYER_X);
  });

  it('reaches the arc peak at half of the leap', () => {
    runUntilLeapStarts();
    runFor(MID_LEAP_SECONDS);
    expect(getEnemy().y).toBeCloseTo(GROUND_TOP + LEAP.height, PRECISION_DIGITS);
  });

  it('lands on the target x and on the ground when the leap ends', () => {
    runUntilLeapStarts();
    runUntilLeapEnds();
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().x).toBeCloseTo(PLAYER_X, PRECISION_DIGITS);
    expect(getEnemy().y).toBe(GROUND_TOP);
  });

  it('keeps the target photographed at the start even if the player moves', () => {
    runUntilLeapStarts();
    getPlatformerPlayer().x = FAR_PLAYER_X;
    runUntilLeapEnds();
    expect(getEnemy().x).toBeCloseTo(PLAYER_X, PRECISION_DIGITS);
  });

  it('restarts the leap cooldown after landing', () => {
    runUntilLeapStarts();
    runUntilLeapEnds();
    expect(getEnemy().leapCooldownRemaining).toBeGreaterThan(LEAP.cooldownSeconds - LANDING_TOLERANCE_SECONDS);
    getPlatformerPlayer().x = ENEMY_X;
    runFor(LEAP.cooldownSeconds - COOLDOWN_SAFETY_MARGIN_SECONDS);
    expect(getEnemy().leapFlight).toBeNull();
    runUntilLeapStarts();
    expect(getEnemy().leapFlight).not.toBeNull();
  });

  it('returns to the ground when defeated in the middle of the leap', () => {
    runUntilLeapStarts();
    runFor(MID_LEAP_SECONDS);
    damagePlatformerEnemy(getEnemy(), getEnemy().maxLife);
    expect(getEnemy().state).toBe(ENEMY_STATES.defeated);
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().y).toBe(GROUND_TOP);
    const defeatedX = getEnemy().x;
    runFor(LEAP.durationSeconds);
    expect(getEnemy().x).toBe(defeatedX);
    expect(getEnemy().y).toBe(GROUND_TOP);
  });
});

describe('platformer enemy leap and followsGround', () => {
  const GROUND_FOLLOWING_TYPE_NAME = 'groundFollowingLeaperForTests';

  beforeEach(() => {
    PLATFORMER_ENEMY_TYPES[GROUND_FOLLOWING_TYPE_NAME] = {
      ...PLATFORMER_ENEMY_TYPES.caterpillar,
      leap: LEAP,
      speed: 0,
      width: LEAPER_WIDTH,
      stopDistance: LEAPER_STOP_DISTANCE,
      followsGround: true,
    };
    startWith(GROUND_FOLLOWING_TYPE_NAME);
    engageEnemy();
  });

  afterEach(() => {
    delete PLATFORMER_ENEMY_TYPES[GROUND_FOLLOWING_TYPE_NAME];
  });

  it('lands on the surface under the target x', () => {
    runUntilLeapStarts();
    runUntilLeapEnds();
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().y).toBe(GROUND_TOP);
  });
});

describe('platformer enemy without leap', () => {
  beforeEach(() => {
    startWith('caterpillar');
    engageEnemy();
  });

  it('keeps walking instead of leaping', () => {
    runFor(LEAP.cooldownSeconds * WAIT_CYCLES_LIMIT);
    expect(getEnemy().leapFlight).toBeNull();
    expect(getEnemy().y).toBe(GROUND_TOP);
    expect(getEnemy().x).toBeLessThan(ENEMY_X);
  });
});
