import { describe, it, expect, beforeEach } from 'vitest';
import { platformerLevel1 } from '../../src/config/platformer/levels/level1.js';
import { LEVEL1_MAP_ROWS } from '../../src/config/platformer/levels/level1Map.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { stepBody } from '../../src/controllers/platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';

const FRAME_SECONDS = 1 / 60;
const STAND = { moveX: 0, jumpPressed: false };
const WALK_RIGHT = { moveX: 1, jumpPressed: false };
const WALK_RIGHT_AND_JUMP = { moveX: 1, jumpPressed: true };
const GROUND_TOP = 3;
const CAR_ROOF_TOP = 5;
const VAN_ROOF_TOP = 6;
const FIRST_CAR_COLUMN = 14;
const YELLOW_CAR_LAST_COLUMN = 35;
const KIOSK_FIRST_COLUMN = 41;
const SCREEN_LEFT_EDGE = 73;
const BOT_KNEE_HEIGHT = 0.5;
const BOT_LOOKAHEAD = 0.7;
const BOT_MAX_SECONDS = 60;
const FRAMES_PER_SECOND = 60;
const JUMP_APEX_FRAMES = 19;
const MAX_AIR_FRAMES = 180;

function frames(player, intent, count) {
  for (let frame = 0; frame < count; frame += 1) {
    stepBody(player, intent, FRAME_SECONDS, isSolidAt);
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

function walkRightLikeABot(player, targetX) {
  const maxFrames = BOT_MAX_SECONDS * FRAMES_PER_SECOND;
  let hazardTouches = 0;
  for (let frame = 0; frame < maxFrames && player.x < targetX; frame += 1) {
    const jumpPressed = player.onGround && isWallAhead(player);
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

describe('level 1 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel1));

  it('lets the player and the friend start on the ground', () => {
    const player = placePlayer(platformerLevel1.player.x);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(player)).toBe(false);
  });

  it('is blocked by the first row of cars when just walking', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - 4);
    frames(player, WALK_RIGHT, 240);
    expect(player.x).toBeLessThan(FIRST_CAR_COLUMN);
  });

  it('lets the player climb on the first car with one jump', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - 1.5);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 40);
    expect(player.y).toBe(CAR_ROOF_TOP);
    expect(player.x).toBeGreaterThan(FIRST_CAR_COLUMN);
  });

  it('lets the player step from a car roof onto the higher van roof with one jump', () => {
    const vanFirstColumn = 18;
    const player = placePlayer(vanFirstColumn - 0.6, CAR_ROOF_TOP);
    frames(player, WALK_RIGHT_AND_JUMP, 1);
    frames(player, WALK_RIGHT, 40);
    expect(player.y).toBe(VAN_ROOF_TOP);
  });

  it('crosses the gap between the yellow car and the kiosk only with the double jump', () => {
    const withSingleJump = jumpRightFromRoofEdge(false);
    expect(withSingleJump.y).toBe(GROUND_TOP);
    const withDoubleJump = jumpRightFromRoofEdge(true);
    expect(withDoubleJump.y).toBe(CAR_ROOF_TOP);
    expect(withDoubleJump.x).toBeGreaterThan(KIOSK_FIRST_COLUMN);
  });

  it('lets a player who jumps at every wall walk from the start to the screen', () => {
    const player = placePlayer(platformerLevel1.player.x);
    const hazardTouches = walkRightLikeABot(player, SCREEN_LEFT_EDGE);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(SCREEN_LEFT_EDGE);
  });

  it('starts the robot hidden behind the screen, on the right of it', () => {
    const [robot] = platformerLevel1.enemies;
    expect(robot.visible).toBe(false);
    expect(robot.x).toBeGreaterThan(SCREEN_LEFT_EDGE + 14);
  });

  it('keeps the whole route to the screen free of water and pits', () => {
    const groundRow = LEVEL1_MAP_ROWS.at(-GROUND_TOP);
    expect(groundRow).toMatch(/^[gGDd]+$/);
  });
});
