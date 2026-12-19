import { describe, it, expect, beforeEach } from 'vitest';
import { platformerLevel1 } from '../../src/config/platformer/levels/level1.js';
import { LEVEL1_MAP_ROWS } from '../../src/config/platformer/levels/level1Map.js';
import { startPlatformerLevel } from '../../src/controllers/platformerLevelController.js';
import { isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import {
  WALK_RIGHT,
  frames,
  placePlayerAt,
  walkRightLikeABot,
  jumpRightFromEdge,
  jumpRightUntilLanded,
} from '../helpers/platformerPlayHelpers.js';

const GROUND_TOP = 3;
const CAR_ROOF_TOP = 5;
const VAN_ROOF_TOP = 6;
const FIRST_CAR_COLUMN = 14;
const YELLOW_CAR_LAST_COLUMN = 35;
const KIOSK_FIRST_COLUMN = 41;
const SCREEN_LEFT_EDGE = 73;
const ROOF_EDGE_OFFSET = 0.6;

function placePlayer(x, y = GROUND_TOP) {
  return placePlayerAt(x, y);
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
    jumpRightUntilLanded(player);
    expect(player.y).toBe(CAR_ROOF_TOP);
    expect(player.x).toBeGreaterThan(FIRST_CAR_COLUMN);
  });

  it('lets the player step from a car roof onto the higher van roof with one jump', () => {
    const vanFirstColumn = 18;
    const player = placePlayer(vanFirstColumn - 0.6, CAR_ROOF_TOP);
    jumpRightUntilLanded(player);
    expect(player.y).toBe(VAN_ROOF_TOP);
  });

  it('crosses the gap between the yellow car and the kiosk with the single jump and with the double jump', () => {
    const roofEdgeX = YELLOW_CAR_LAST_COLUMN + ROOF_EDGE_OFFSET;
    const withSingleJump = jumpRightFromEdge(roofEdgeX, CAR_ROOF_TOP, false);
    expect(withSingleJump.y).toBe(CAR_ROOF_TOP);
    expect(withSingleJump.x).toBeGreaterThan(KIOSK_FIRST_COLUMN);
    const withDoubleJump = jumpRightFromEdge(roofEdgeX, CAR_ROOF_TOP, true);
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
