import { describe, it, expect, beforeEach } from 'vitest';
import { platformerLevel2 } from '../../src/config/platformer/levels/level2.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { stepBody } from '../../src/controllers/platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import { JUMP_HEIGHT } from '../../src/config/platformer/physics.js';

const FRAME_SECONDS = 1 / 60;
const WALK_RIGHT = { moveX: 1, jumpPressed: false };
const WALK_RIGHT_AND_JUMP = { moveX: 1, jumpPressed: true };
const STAND = { moveX: 0, jumpPressed: false };
const POOL_FIRST_COLUMN = 40;
const POOL_LAST_COLUMN = 42;
const PLATFORM_FIRST_COLUMN = 54;
const PLATFORM_LAST_COLUMN = 58;
const GROUND_TOP = 3;
const PLATFORM_TOP = 5;
const CRATE_WALL_COLUMN = 30;
const CRATE_WALL_TOP = 5;

function frames(player, intent, count) {
  for (let frame = 0; frame < count; frame += 1) {
    stepBody(player, intent, FRAME_SECONDS, isSolidAt);
  }
}

function placePlayer(x) {
  const player = getPlatformerPlayer();
  player.x = x;
  player.y = GROUND_TOP;
  frames(player, STAND, 2);
  return player;
}

describe('level 2 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel2));

  it('lets the player and the friend start on the ground', () => {
    const player = getPlatformerPlayer();
    frames(player, STAND, 10);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(player)).toBe(false);
  });

  it('lets the player walk from the house to the pool edge', () => {
    const player = placePlayer(15);
    frames(player, { moveX: 1, jumpPressed: false }, 15);
    expect(player.x).toBeGreaterThan(15);
  });

  it('is blocked by the crate wall when just walking', () => {
    const player = placePlayer(CRATE_WALL_COLUMN - 3);
    frames(player, WALK_RIGHT, 120);
    expect(player.x).toBeLessThan(CRATE_WALL_COLUMN);
  });

  it('lets the player jump over the crate wall', () => {
    const player = placePlayer(CRATE_WALL_COLUMN - 1.5);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 80);
    expect(player.x).toBeGreaterThan(CRATE_WALL_COLUMN + 2);
    expect(JUMP_HEIGHT).toBeGreaterThan(CRATE_WALL_TOP - GROUND_TOP);
  });

  it('lets the player cross the pool with one jump from the edge', () => {
    const player = placePlayer(POOL_FIRST_COLUMN - 0.4);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    let touchedWater = false;
    for (let frame = 0; frame < 80; frame += 1) {
      frames(player, WALK_RIGHT, 1);
      touchedWater = touchedWater || isBodyInHazard(player);
    }
    expect(touchedWater).toBe(false);
    expect(player.x).toBeGreaterThan(POOL_LAST_COLUMN + 1);
    expect(player.onGround).toBe(true);
  });

  it('makes the player fall in the water when walking into the pool', () => {
    const player = placePlayer(POOL_FIRST_COLUMN - 2);
    let touchedWater = false;
    for (let frame = 0; frame < 120; frame += 1) {
      frames(player, WALK_RIGHT, 1);
      touchedWater = touchedWater || isBodyInHazard(player);
    }
    expect(touchedWater).toBe(true);
  });

  it('lets the player climb on the branch platform with one jump', () => {
    const player = placePlayer(PLATFORM_FIRST_COLUMN - 1.5);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 40);
    frames(player, STAND, 40);
    expect(player.y).toBe(PLATFORM_TOP);
    expect(player.x).toBeGreaterThan(PLATFORM_FIRST_COLUMN);
    expect(player.x).toBeLessThan(PLATFORM_LAST_COLUMN + 1);
  });

  it('starts the player in front of the house and the benches at the right end', () => {
    expect(platformerLevel2.player.x).toBeLessThan(20);
    expect(platformerLevel2.triggers[0].when.area.minX).toBeGreaterThan(POOL_LAST_COLUMN);
  });
});
