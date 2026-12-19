import { describe, it, expect, beforeEach, vi } from 'vitest';
import { platformerLevel3 } from '../../src/config/platformer/levels/level3.js';
import { startPlatformerLevel, getPlatformerPlayer, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { resetPlatformerCutscene } from '../../src/controllers/platformerCutsceneController.js';
import { setPlatformerViewport, resetPlatformerCamera } from '../../src/controllers/platformerCameraController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { CAR_SPAWN_X, CAR_STOP_X } from '../../src/config/platformer/levels/level3Cast.js';
import { isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import { tryFirePlatformerProjectile, resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { getPlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { isAlive } from '../../src/controllers/damageController.js';
import { isPlatformerLevelWon } from '../../src/controllers/platformerObjectiveController.js';
import {
  STAND,
  WALK_RIGHT,
  WALK_RIGHT_AND_JUMP,
  frames,
  placePlayerAt,
  walkRightLikeABot,
  jumpRightFromEdge,
  jumpRightUntilLanded,
  fireOneShot,
  flyProjectilesUntilGone,
  playWholeCutscene,
} from '../helpers/platformerPlayHelpers.js';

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
const FIRST_CAR_APPROACH_COLUMNS = 4;
const FIRST_CAR_JUMP_DISTANCE = 1.5;
const ROOF_EDGE_OFFSET = 0.6;
const BLUE_ROOF_EDGE_OFFSET = 0.4;
const PUDDLE_WALK_FRAMES = 120;
const PUDDLE_JUMP_FRAMES = 80;
const PUDDLE_APPROACH_COLUMNS = 2;
const PUDDLE_EDGE_OFFSET = 0.4;
const BANDIT_DISTANCE_FROM_PLAYER = 4;
const BANDIT_COUNT = 5;
const SETTLE_FRAMES = 10;
const BLOCKED_WALK_FRAMES = 240;

function placePlayer(x, y = GROUND_TOP) {
  return placePlayerAt(x, y);
}

function walkIntoPuddle(puddle) {
  const player = placePlayer(puddle.firstColumn - PUDDLE_APPROACH_COLUMNS);
  let touchedWater = false;
  for (let frame = 0; frame < PUDDLE_WALK_FRAMES; frame += 1) {
    frames(player, WALK_RIGHT, 1);
    touchedWater = touchedWater || isBodyInHazard(player);
  }
  return touchedWater;
}

function jumpOverPuddle(puddle) {
  const player = placePlayer(puddle.firstColumn - PUDDLE_EDGE_OFFSET);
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
    frames(friend, STAND, SETTLE_FRAMES);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(player)).toBe(false);
    expect(friend.onGround).toBe(true);
    expect(friend.y).toBe(GROUND_TOP);
    expect(isBodyInHazard(friend)).toBe(false);
  });

  it('starts agune on the ground, hidden, near the end', () => {
    const agune = getPlatformerActorById('agune1');
    frames(agune, STAND, SETTLE_FRAMES);
    expect(agune.visible).toBe(false);
    expect(agune.y).toBe(GROUND_TOP);
    expect(agune.x).toBeGreaterThan(ARENA_FIRST_COLUMN);
  });

  it('is blocked by the first parked car when just walking', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - FIRST_CAR_APPROACH_COLUMNS);
    frames(player, WALK_RIGHT, BLOCKED_WALK_FRAMES);
    expect(player.x).toBeLessThan(FIRST_CAR_COLUMN);
  });

  it('lets the player climb on the first parked car with one jump', () => {
    const player = placePlayer(FIRST_CAR_COLUMN - FIRST_CAR_JUMP_DISTANCE);
    jumpRightUntilLanded(player);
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

  it('crosses the gap between the yellow and the white car with the single jump and with the double jump', () => {
    const roofEdgeX = YELLOW_CAR_LAST_COLUMN + ROOF_EDGE_OFFSET;
    const withSingleJump = jumpRightFromEdge(roofEdgeX, CAR_ROOF_TOP, false);
    expect(withSingleJump.y).toBe(CAR_ROOF_TOP);
    expect(withSingleJump.x).toBeGreaterThan(WHITE_CAR_FIRST_COLUMN);
    const withDoubleJump = jumpRightFromEdge(roofEdgeX, CAR_ROOF_TOP, true);
    expect(withDoubleJump.y).toBe(CAR_ROOF_TOP);
    expect(withDoubleJump.x).toBeGreaterThan(WHITE_CAR_FIRST_COLUMN);
  });

  it('lets the player step from the blue car roof onto the higher bus stop roof with one jump', () => {
    const player = placePlayer(BLUE_CAR_LAST_COLUMN + BLUE_ROOF_EDGE_OFFSET, CAR_ROOF_TOP);
    jumpRightUntilLanded(player);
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
    expect(platformerLevel3.enemies).toHaveLength(BANDIT_COUNT);
    platformerLevel3.enemies.forEach((bandit) => {
      expect(bandit.visible).toBe(false);
      expect(bandit.x).toBeGreaterThan(arenaTrigger.when.area.minX);
    });
    expect(getPlatformerEnemies()).toHaveLength(BANDIT_COUNT);
  });

  it('only counts the level as won when all five bandits are defeated', () => {
    const bandits = getPlatformerEnemies();
    bandits.slice(0, -1).forEach((bandit) => {
      bandit.life = 0;
    });
    expect(isPlatformerLevelWon()).toBe(false);
    bandits.at(-1).life = 0;
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

function placeBanditInFrontOfPlayer(bandit) {
  const player = getPlatformerPlayer();
  player.facing = 1;
  bandit.visible = true;
  bandit.x = player.x + BANDIT_DISTANCE_FROM_PLAYER;
  bandit.y = GROUND_TOP;
}

describe('level 3 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel3);
    resetPlatformerProjectiles();
    placePlayer(platformerLevel3.player.x);
  });

  it('defeats a bandit with exactly two pistol shots', () => {
    const [bandit] = getPlatformerEnemies();
    placeBanditInFrontOfPlayer(bandit);
    fireOneShot();
    expect(isAlive(bandit)).toBe(true);
    fireOneShot();
    expect(isAlive(bandit)).toBe(false);
  });

  it('does not hurt a bandit that is still hidden', () => {
    const [bandit] = getPlatformerEnemies();
    const player = getPlatformerPlayer();
    bandit.x = player.x + BANDIT_DISTANCE_FROM_PLAYER;
    tryFirePlatformerProjectile();
    flyProjectilesUntilGone();
    expect(bandit.life).toBe(bandit.maxLife);
  });
});

describe('level 3 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel3);
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel3.cutscenes).forEach((steps) => {
      playWholeCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('keeps the car hidden at the right edge of the map until the victory', () => {
    const car = getPlatformerActorById('carro1');
    expect(car.visible).toBe(false);
    expect(car.x).toBe(CAR_SPAWN_X);
    expect(car.x).toBeLessThanOrEqual(platformerLevel3.map.rows[0].length);
  });

  it('shows the car driving in from the right and the agune only after it has stopped', () => {
    const car = getPlatformerActorById('carro1');
    const agune = getPlatformerActorById('agune1');
    let carWasMovingWhileVisible = false;
    let aguneShownBeforeCarStopped = false;
    let farthestCarX = 0;
    playWholeCutscene(platformerLevel3.cutscenes.victory, () => {
      carWasMovingWhileVisible = carWasMovingWhileVisible || (car.visible && car.moving);
      aguneShownBeforeCarStopped = aguneShownBeforeCarStopped || (agune.visible && car.x !== CAR_STOP_X);
      farthestCarX = Math.max(farthestCarX, car.x);
    });
    expect(carWasMovingWhileVisible).toBe(true);
    expect(aguneShownBeforeCarStopped).toBe(false);
    expect(farthestCarX).toBeLessThanOrEqual(CAR_SPAWN_X);
    expect(car.x).toBe(CAR_STOP_X);
    expect(car.y).toBe(GROUND_TOP);
    expect(car.facing).toBe(-1);
    expect(car.moving).toBe(false);
  });

  it('puts agune next to the car and facing the friends, who wait for the ride', () => {
    const agune = getPlatformerActorById('agune1');
    const ela = getPlatformerActorById('player');
    playWholeCutscene(platformerLevel3.cutscenes.victory);
    expect(agune.visible).toBe(true);
    expect(agune.x).toBeLessThan(CAR_STOP_X);
    expect(agune.x).toBeGreaterThan(ela.x);
    expect(agune.facing).toBe(-1);
    expect(ela.facing).toBe(1);
    expect(getFadeOpacity()).toBe(1);
  });

  it('does not make the car an enemy, so enemies and shots ignore it', () => {
    const enemyIds = getPlatformerEnemies().map((enemy) => enemy.id);
    expect(enemyIds).not.toContain('carro1');
    expect(getPlatformerActorById('carro1').role).toBe('npc');
  });
});
