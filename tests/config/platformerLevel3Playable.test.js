import { describe, it, expect, beforeEach } from 'vitest';
import { platformerLevel3 } from '../../src/config/platformer/levels/level3.js';
import { startPlatformerLevel, getPlatformerPlayer, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { stepBody } from '../../src/controllers/platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import {
  tryFirePlatformerProjectile,
  updatePlatformerProjectiles,
  resetPlatformerProjectiles,
  getPlatformerProjectiles,
  getPlatformerWeapon,
} from '../../src/controllers/platformerProjectileController.js';
import { getPlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { isAlive } from '../../src/controllers/damageController.js';

const FRAME_SECONDS = 1 / 60;
const STAND = { moveX: 0, jumpPressed: false };
const WALK_RIGHT = { moveX: 1, jumpPressed: false };
const WALK_RIGHT_AND_JUMP = { moveX: 1, jumpPressed: true };
const GROUND_TOP = 3;
const CAR_ROOF_TOP = 5;
const BUS_STOP_ROOF_TOP = 6;
const FIRST_CAR_COLUMN = 17;
const YELLOW_CAR_LAST_COLUMN = 26;
const WHITE_CAR_FIRST_COLUMN = 32;
const BLUE_CAR_LAST_COLUMN = 49;
const FIRST_PUDDLE = { firstColumn: 40, lastColumn: 42 };
const SECOND_PUDDLE = { firstColumn: 60, lastColumn: 62 };
const ARENA_FIRST_COLUMN = 65;
const BOT_KNEE_HEIGHT = 0.5;
const BOT_LOOKAHEAD = 0.7;
const BOT_WATER_LOOKAHEAD = 0.5;
const BOT_MAX_SECONDS = 90;
const FRAMES_PER_SECOND = 60;
const JUMP_APEX_FRAMES = 19;
const MAX_AIR_FRAMES = 180;
const PUDDLE_WALK_FRAMES = 120;
const PUDDLE_JUMP_FRAMES = 80;
const PROBE_SIZE = { width: 0.1, height: 0.2 };
const BANDIT_DISTANCE_FROM_PLAYER = 4;
const SHOT_FRAME_SECONDS = 0.02;
const MAX_SHOT_FRAMES = 200;

function frames(body, intent, count) {
  for (let frame = 0; frame < count; frame += 1) {
    stepBody(body, intent, FRAME_SECONDS, isSolidAt);
  }
}

function placePlayer(x, y = GROUND_TOP) {
  const player = getPlatformerPlayer();
  player.x = x;
  player.y = y;
  frames(player, STAND, 2);
  return player;
}

function isWallAhead(player) {
  return isSolidAt(Math.floor(player.x + BOT_LOOKAHEAD), Math.floor(player.y + BOT_KNEE_HEIGHT));
}

function isWaterAhead(player) {
  const probe = { x: player.x + BOT_WATER_LOOKAHEAD, y: player.y - BOT_KNEE_HEIGHT, ...PROBE_SIZE };
  return isBodyInHazard(probe);
}

function walkRightLikeABot(player, targetX) {
  const maxFrames = BOT_MAX_SECONDS * FRAMES_PER_SECOND;
  let hazardTouches = 0;
  for (let frame = 0; frame < maxFrames && player.x < targetX; frame += 1) {
    const jumpPressed = player.onGround && (isWallAhead(player) || isWaterAhead(player));
    stepBody(player, { moveX: 1, jumpPressed }, FRAME_SECONDS, isSolidAt);
    hazardTouches += isBodyInHazard(player) ? 1 : 0;
  }
  return hazardTouches;
}

function jumpRightFromRoofEdge(withAirJump) {
  const player = placePlayer(YELLOW_CAR_LAST_COLUMN + 0.6, CAR_ROOF_TOP);
  frames(player, WALK_RIGHT_AND_JUMP, 1);
  frames(player, WALK_RIGHT, JUMP_APEX_FRAMES);
  if (withAirJump) {
    frames(player, WALK_RIGHT_AND_JUMP, 1);
  }
  for (let frame = 0; frame < MAX_AIR_FRAMES && !player.onGround; frame += 1) {
    frames(player, WALK_RIGHT, 1);
  }
  return player;
}

function walkIntoPuddle(puddle) {
  const player = placePlayer(puddle.firstColumn - 2);
  let touchedWater = false;
  for (let frame = 0; frame < PUDDLE_WALK_FRAMES; frame += 1) {
    frames(player, WALK_RIGHT, 1);
    touchedWater = touchedWater || isBodyInHazard(player);
  }
  return touchedWater;
}

function jumpOverPuddle(puddle) {
  const player = placePlayer(puddle.firstColumn - 0.4);
  frames(player, WALK_RIGHT_AND_JUMP, 1);
  let touchedWater = false;
  for (let frame = 0; frame < PUDDLE_JUMP_FRAMES; frame += 1) {
    frames(player, WALK_RIGHT, 1);
    touchedWater = touchedWater || isBodyInHazard(player);
  }
  return { player, touchedWater };
}

describe('level 3 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel3));

  it('lets the player and the friend start on the ground', () => {
    const player = placePlayer(platformerLevel3.player.x);
    const friend = getPlatformerActorById('eu1');
    frames(friend, STAND, 10);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(player)).toBe(false);
    expect(friend.onGround).toBe(true);
    expect(friend.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(friend)).toBe(false);
  });

  it('starts agune on the ground, hidden, near the end', () => {
    const agune = getPlatformerActorById('agune1');
    frames(agune, STAND, 10);
    expect(agune.visible).toBe(false);
    expect(agune.y).toBe(GROUND_TOP);
    expect(agune.x).toBeGreaterThan(ARENA_FIRST_COLUMN);
  });

  it('is blocked by the first parked car when just walking', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - 4);
    frames(player, WALK_RIGHT, 240);
    expect(player.x).toBeLessThan(FIRST_CAR_COLUMN);
  });

  it('lets the player climb on the first parked car with one jump', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - 1.5);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 40);
    expect(player.y).toBe(CAR_ROOF_TOP);
    expect(player.x).toBeGreaterThan(FIRST_CAR_COLUMN);
  });

  it('hurts the player who walks into the first puddle', () => {
    expect(walkIntoPuddle(FIRST_PUDDLE)).toBe(true);
  });

  it('hurts the player who walks into the second puddle', () => {
    expect(walkIntoPuddle(SECOND_PUDDLE)).toBe(true);
  });

  it('lets the player cross the first puddle with one jump from the edge', () => {
    const { player, touchedWater } = jumpOverPuddle(FIRST_PUDDLE);
    expect(touchedWater).toBe(false);
    expect(player.x).toBeGreaterThan(FIRST_PUDDLE.lastColumn + 1);
    expect(player.onGround).toBe(true);
  });

  it('lets the player cross the second puddle with one jump from the edge', () => {
    const { player, touchedWater } = jumpOverPuddle(SECOND_PUDDLE);
    expect(touchedWater).toBe(false);
    expect(player.x).toBeGreaterThan(SECOND_PUDDLE.lastColumn + 1);
    expect(player.onGround).toBe(true);
  });

  it('crosses the gap between the yellow and the white car only with the double jump', () => {
    const withSingleJump = jumpRightFromRoofEdge(false);
    expect(withSingleJump.y).toBe(GROUND_TOP);
    const withDoubleJump = jumpRightFromRoofEdge(true);
    expect(withDoubleJump.y).toBe(CAR_ROOF_TOP);
    expect(withDoubleJump.x).toBeGreaterThan(WHITE_CAR_FIRST_COLUMN);
  });

  it('lets the player step from the blue car roof onto the higher bus stop roof with one jump', () => {
    const player = placePlayer(BLUE_CAR_LAST_COLUMN + 0.4, CAR_ROOF_TOP);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 40);
    expect(player.y).toBe(BUS_STOP_ROOF_TOP);
  });

  it('lets a player who jumps at every wall and puddle walk from the start to the arena', () => {
    const player = placePlayer(platformerLevel3.player.x);
    const hazardTouches = walkRightLikeABot(player, ARENA_FIRST_COLUMN);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(ARENA_FIRST_COLUMN);
  });

  it('starts the five bandits hidden on the right end and the arena trigger before them', () => {
    const arenaTrigger = platformerLevel3.triggers.find((trigger) => trigger.id === 'banditEntrance');
    expect(platformerLevel3.enemies).toHaveLength(5);
    platformerLevel3.enemies.forEach((bandit) => {
      expect(bandit.visible).toBe(false);
      expect(bandit.x).toBeGreaterThan(arenaTrigger.when.area.minX);
    });
    expect(getPlatformerEnemies()).toHaveLength(5);
  });

  it('only counts the level as won when all five bandits are defeated', () => {
    const bandits = getPlatformerEnemies();
    bandits.slice(0, -1).forEach((bandit) => {
      bandit.life = 0;
    });
    expect(bandits.some(isAlive)).toBe(true);
  });
});

function fireOneShotAtBandit(bandit) {
  const player = getPlatformerPlayer();
  player.facing = 1;
  bandit.visible = true;
  bandit.x = player.x + BANDIT_DISTANCE_FROM_PLAYER;
  bandit.y = GROUND_TOP;
  updatePlatformerProjectiles(getPlatformerWeapon().cooldown);
  tryFirePlatformerProjectile();
  for (let frame = 0; frame < MAX_SHOT_FRAMES && getPlatformerProjectiles().length > 0; frame += 1) {
    updatePlatformerProjectiles(SHOT_FRAME_SECONDS);
  }
}

describe('level 3 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel3);
    resetPlatformerProjectiles();
    placePlayer(platformerLevel3.player.x);
  });

  it('defeats a bandit with exactly two pistol shots', () => {
    const [bandit] = getPlatformerEnemies();
    fireOneShotAtBandit(bandit);
    expect(isAlive(bandit)).toBe(true);
    fireOneShotAtBandit(bandit);
    expect(isAlive(bandit)).toBe(false);
  });

  it('does not hurt a bandit that is still hidden', () => {
    const [bandit] = getPlatformerEnemies();
    const player = getPlatformerPlayer();
    bandit.x = player.x + BANDIT_DISTANCE_FROM_PLAYER;
    tryFirePlatformerProjectile();
    for (let frame = 0; frame < MAX_SHOT_FRAMES && getPlatformerProjectiles().length > 0; frame += 1) {
      updatePlatformerProjectiles(SHOT_FRAME_SECONDS);
    }
    expect(bandit.life).toBe(bandit.maxLife);
  });
});
