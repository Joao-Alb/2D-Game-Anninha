import { describe, it, expect, beforeEach, vi } from 'vitest';
import { platformerLevel1 } from '../../src/config/platformer/levels/level1.js';
import { LEVEL1_MAP_ROWS } from '../../src/config/platformer/levels/level1Map.js';
import { startPlatformerLevel, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { resetPlatformerCutscene } from '../../src/controllers/platformerCutsceneController.js';
import { getPlatformerParticles, resetPlatformerParticles } from '../../src/controllers/platformerParticleController.js';
import { setPlatformerViewport, resetPlatformerCamera } from '../../src/controllers/platformerCameraController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { NO_CLIP_BELOW_Y } from '../../src/config/platformer/animation.js';
import { isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import {
  WALK_RIGHT,
  frames,
  placePlayerAt,
  walkRightLikeABot,
  jumpRightFromEdge,
  jumpRightUntilLanded,
  playWholeCutscene,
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

  it('starts the robot hidden in the arena, ahead of the spot where the entrance is triggered', () => {
    const [robot] = platformerLevel1.enemies;
    const arenaFirstColumn = platformerLevel1.triggers[0].when.area.minX;
    expect(robot.visible).toBe(false);
    expect(robot.x).toBeGreaterThan(arenaFirstColumn);
    expect(robot.y).toBe(GROUND_TOP);
  });

  it('keeps the whole route to the screen free of water and pits', () => {
    const groundRow = LEVEL1_MAP_ROWS.at(-GROUND_TOP);
    expect(groundRow).toMatch(/^[gGDd]+$/);
  });
});

describe('level 1 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel1);
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    resetPlatformerParticles();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel1.cutscenes).forEach((steps) => {
      playWholeCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('keeps the robot buried and clipped at the ground line while it rises, with rocks in the air', () => {
    const robot = getPlatformerActorById('robo1');
    let sawRobotBuried = false;
    let mostRocksInTheAir = 0;
    playWholeCutscene(platformerLevel1.cutscenes.robotEntrance, () => {
      sawRobotBuried = sawRobotBuried || (robot.visible && robot.offsetY < 0 && robot.clipBelowY === robot.y);
      mostRocksInTheAir = Math.max(mostRocksInTheAir, getPlatformerParticles().length);
    });
    expect(sawRobotBuried).toBe(true);
    expect(mostRocksInTheAir).toBeGreaterThan(0);
  });

  it('leaves the robot standing on the ground where it rose, facing her, with no clip', () => {
    const robot = getPlatformerActorById('robo1');
    playWholeCutscene(platformerLevel1.cutscenes.robotEntrance);
    expect(robot.visible).toBe(true);
    expect(robot.x).toBe(platformerLevel1.enemies[0].x);
    expect(robot.y).toBe(GROUND_TOP);
    expect(robot.offsetY).toBe(0);
    expect(robot.clipBelowY).toBe(NO_CLIP_BELOW_Y);
    expect(robot.facing).toBe(-1);
  });
});
