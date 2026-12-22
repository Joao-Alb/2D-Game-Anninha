import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FACING_RIGHT } from '../../src/config/platformer/actors.js';
import { platformerLevel7 } from '../../src/config/platformer/levels/level7.js';
import {
  GROUND_Y,
  STAGE_DECK_Y,
  SINGER_ID,
  SABRINA_ID,
  SABRINA_LANDING_X,
  DANCER_IDS,
  DANCER_ARENA_XS,
} from '../../src/config/platformer/levels/level7Cast.js';
import {
  startPlatformerLevel,
  getPlatformerPlayer,
  getPlatformerActorById,
} from '../../src/controllers/platformerLevelController.js';
import { isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import { resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { getPlatformerEnemies, updatePlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { updatePlatformerCompanions, settleActorsOnGround } from '../../src/controllers/platformerCompanionController.js';
import { isAlive } from '../../src/controllers/damageController.js';
import { isPlatformerLevelWon } from '../../src/controllers/platformerObjectiveController.js';
import { resetPlatformerTriggers, takeFiredPlatformerTrigger } from '../../src/controllers/platformerTriggerController.js';
import { resetPlatformerCutscene } from '../../src/controllers/platformerCutsceneController.js';
import { setPlatformerViewport, resetPlatformerCamera } from '../../src/controllers/platformerCameraController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { COMPANION_TELEPORT_DISTANCE } from '../../src/config/platformer/physics.js';
import {
  STAND,
  WALK_RIGHT,
  WALK_RIGHT_AND_JUMP,
  frames,
  FRAME_SECONDS,
  placePlayerAt,
  walkRightLikeABot,
  jumpRightFromEdge,
  jumpRightUntilLanded,
  fireOneShot,
  playWholeCutscene,
} from '../helpers/platformerPlayHelpers.js';

const CASE_ROOF_TOP = 5;
const TRUCK_ROOF_TOP = 6;
const FIRST_CASES_COLUMN = 17;
const SECOND_SPEAKERS_LAST_COLUMN = 49;
const TRUCK_FIRST_COLUMN = 50;
const TRUCK_LAST_COLUMN = 55;
const FIRST_SPEAKERS_LAST_COLUMN = 26;
const SECOND_CASES_FIRST_COLUMN = 32;
const FIRST_PUDDLE = { firstColumn: 40, lastColumn: 42 };
const SECOND_PUDDLE = { firstColumn: 60, lastColumn: 62 };
const ARENA_FIRST_COLUMN = 64;
const ARENA_ENTRANCE_X = 72;
const JUST_BEFORE_ARENA_X = 71.9;
const FIRST_CASES_APPROACH_COLUMNS = 4;
const FIRST_CASES_JUMP_DISTANCE = 1.5;
const ROOF_EDGE_OFFSET = 0.6;
const ROOF_STEP_OFFSET = 0.4;
const PUDDLE_WALK_FRAMES = 120;
const PUDDLE_JUMP_FRAMES = 80;
const PUDDLE_APPROACH_COLUMNS = 2;
const PUDDLE_EDGE_OFFSET = 0.4;
const ENEMY_DISTANCE_FROM_PLAYER = 4;
const SETTLE_FRAMES = 10;
const BLOCKED_WALK_FRAMES = 240;
const SETTLE_SECONDS = 1;
const ENEMY_FRAME_SECONDS = 0.05;
const LEAP_WAIT_SECONDS = 5;
const LEAP_START_DISTANCE = 12;
const WALK_SECONDS = 2;
const ENEMY_COUNT = 5;
const GROUND_EPSILON = 0.001;

function placePlayer(x, y = GROUND_Y) {
  return placePlayerAt(x, y);
}

function getSabrina() {
  return getPlatformerEnemies().find((enemy) => enemy.id === SABRINA_ID);
}

function getDancers() {
  return getPlatformerEnemies().filter((enemy) => DANCER_IDS.includes(enemy.id));
}

function getShotsToDefeat(enemyType) {
  return PLATFORMER_ENEMY_TYPES[enemyType].maxLife / PLATFORMER_WEAPONS.pistol.damage;
}

function placeEnemyInFrontOfPlayer(enemy) {
  const player = getPlatformerPlayer();
  player.facing = FACING_RIGHT;
  enemy.visible = true;
  enemy.x = player.x + ENEMY_DISTANCE_FROM_PLAYER;
  enemy.y = GROUND_Y;
  return enemy;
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

describe('level 7 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel7));

  it('lets the player and the friend start on the ground', () => {
    const player = placePlayer(platformerLevel7.player.x);
    const friend = getPlatformerActorById('eu1');
    frames(friend, STAND, SETTLE_FRAMES);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(GROUND_Y);
    expect(isBodyInHazard(player)).toBe(false);
    expect(friend.onGround).toBe(true);
    expect(friend.y).toBe(GROUND_Y);
  });

  it('is blocked by the first stack of cases when just walking', () => {
    const player = placePlayer(FIRST_CASES_COLUMN - FIRST_CASES_APPROACH_COLUMNS);
    frames(player, WALK_RIGHT, BLOCKED_WALK_FRAMES);
    expect(player.x).toBeLessThan(FIRST_CASES_COLUMN);
  });

  it('lets the player climb on the first stack of cases with one jump', () => {
    const player = placePlayer(FIRST_CASES_COLUMN - FIRST_CASES_JUMP_DISTANCE);
    jumpRightUntilLanded(player);
    expect(player.y).toBe(CASE_ROOF_TOP);
    expect(player.x).toBeGreaterThan(FIRST_CASES_COLUMN);
  });

  it('hurts the player who walks into the first puddle', () => {
    expect(walkIntoPuddle(FIRST_PUDDLE)).toBe(true);
  });

  it('hurts the player who walks into the second puddle', () => {
    expect(walkIntoPuddle(SECOND_PUDDLE)).toBe(true);
  });

  it('lets the player cross each puddle with one jump from the edge', () => {
    [FIRST_PUDDLE, SECOND_PUDDLE].forEach((puddle) => {
      const { player, touchedWater } = jumpOverPuddle(puddle);
      expect(touchedWater).toBe(false);
      expect(player.x).toBeGreaterThan(puddle.lastColumn + 1);
      expect(player.onGround).toBe(true);
    });
  });

  it('crosses the gap between the first speakers and the second cases with the single and the double jump', () => {
    const roofEdgeX = FIRST_SPEAKERS_LAST_COLUMN + ROOF_EDGE_OFFSET;
    const withSingleJump = jumpRightFromEdge(roofEdgeX, CASE_ROOF_TOP, false);
    expect(withSingleJump.y).toBe(CASE_ROOF_TOP);
    expect(withSingleJump.x).toBeGreaterThan(SECOND_CASES_FIRST_COLUMN);
    const withDoubleJump = jumpRightFromEdge(roofEdgeX, CASE_ROOF_TOP, true);
    expect(withDoubleJump.y).toBe(CASE_ROOF_TOP);
    expect(withDoubleJump.x).toBeGreaterThan(SECOND_CASES_FIRST_COLUMN);
  });

  it('lets the player step from the second speakers onto the higher food truck roof with one jump', () => {
    const player = placePlayer(SECOND_SPEAKERS_LAST_COLUMN + ROOF_STEP_OFFSET, CASE_ROOF_TOP);
    jumpRightUntilLanded(player);
    expect(player.y).toBe(TRUCK_ROOF_TOP);
    expect(player.x).toBeGreaterThan(TRUCK_FIRST_COLUMN);
    expect(player.x).toBeLessThan(TRUCK_LAST_COLUMN + 1);
  });

  it('lets a player who jumps at every wall and puddle walk from the start to the arena', () => {
    const player = placePlayer(platformerLevel7.player.x);
    const hazardTouches = walkRightLikeABot(player, ARENA_FIRST_COLUMN);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(ARENA_FIRST_COLUMN);
  });

  it('lets the friend follow the player all the way to the arena without being left behind', () => {
    const player = placePlayer(platformerLevel7.player.x);
    const companion = getPlatformerActorById('eu1');
    let farthestDistance = 0;
    walkRightLikeABot(player, ARENA_ENTRANCE_X, () => {
      updatePlatformerCompanions(FRAME_SECONDS);
      farthestDistance = Math.max(farthestDistance, Math.abs(player.x - companion.x));
    });
    expect(farthestDistance).toBeLessThan(COMPANION_TELEPORT_DISTANCE);
  });

  it('keeps Sabrina singing in the air over the deck, since she floats', () => {
    const singer = getPlatformerActorById(SINGER_ID);
    settleActorsOnGround(SETTLE_SECONDS);
    expect(singer.visible).toBe(true);
    expect(singer.y).toBe(STAGE_DECK_Y);
  });

  it('starts the enemy Sabrina and the four dancers hidden on the arena floor', () => {
    expect(getPlatformerEnemies()).toHaveLength(ENEMY_COUNT);
    getPlatformerEnemies().forEach((enemy) => {
      expect(enemy.visible).toBe(false);
      expect(enemy.y).toBe(GROUND_Y);
      expect(enemy.x).toBeGreaterThan(ARENA_ENTRANCE_X);
    });
  });

  it('only counts the level as won when Sabrina and the four dancers are defeated', () => {
    const enemies = getPlatformerEnemies();
    enemies.slice(0, -1).forEach((enemy) => {
      enemy.life = 0;
    });
    expect(isPlatformerLevelWon()).toBe(false);
    enemies.at(-1).life = 0;
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 7 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel7);
    resetPlatformerProjectiles();
    placePlayer(ARENA_ENTRANCE_X);
  });

  it('defeats Sabrina with exactly six pistol shots', () => {
    const sabrina = placeEnemyInFrontOfPlayer(getSabrina());
    for (let shot = 1; shot < getShotsToDefeat('sabrina'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(sabrina)).toBe(true);
    fireOneShot();
    expect(isAlive(sabrina)).toBe(false);
  });

  it('defeats a dancer of each look with exactly two pistol shots', () => {
    [getDancers()[0], getDancers()[1]].forEach((dancer) => {
      placeEnemyInFrontOfPlayer(dancer);
      fireOneShot();
      expect(isAlive(dancer)).toBe(true);
      fireOneShot();
      expect(isAlive(dancer)).toBe(false);
    });
  });

  it('does not hurt Sabrina while she is still hidden', () => {
    const sabrina = getSabrina();
    sabrina.x = getPlatformerPlayer().x + ENEMY_DISTANCE_FROM_PLAYER;
    fireOneShot();
    expect(sabrina.life).toBe(sabrina.maxLife);
  });

  it('wins the level after the last of the five enemies is shot', () => {
    getPlatformerEnemies().slice(0, -1).forEach((enemy) => {
      enemy.life = 0;
    });
    const last = placeEnemyInFrontOfPlayer(getPlatformerEnemies().at(-1));
    for (let shot = 0; shot < getShotsToDefeat(last.type); shot += 1) {
      fireOneShot();
    }
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 7 enemies in the arena', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel7);
    resetPlatformerProjectiles();
  });

  it('makes a dancer walk toward the player on the arena floor', () => {
    placePlayer(ARENA_ENTRANCE_X);
    const dancer = getDancers()[0];
    dancer.visible = true;
    const startX = dancer.x;
    for (let frame = 0; frame < WALK_SECONDS / ENEMY_FRAME_SECONDS; frame += 1) {
      updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
    }
    expect(dancer.x).toBeLessThan(startX);
    expect(dancer.y).toBe(GROUND_Y);
    expect(dancer.leapFlight ?? null).toBeNull();
  });

  it('makes Sabrina leap at a player who is a few tiles away, rise above the floor and land on it again', () => {
    placePlayer(SABRINA_LANDING_X - LEAP_START_DISTANCE);
    const sabrina = getSabrina();
    sabrina.visible = true;
    let highestY = GROUND_Y;
    let leaped = false;
    let landedY = null;
    for (let frame = 0; frame < LEAP_WAIT_SECONDS / ENEMY_FRAME_SECONDS && landedY === null; frame += 1) {
      updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
      highestY = Math.max(highestY, sabrina.y);
      leaped = leaped || sabrina.leapFlight !== null;
      landedY = leaped && sabrina.leapFlight === null ? sabrina.y : null;
    }
    expect(leaped).toBe(true);
    expect(highestY - GROUND_Y).toBeGreaterThan(1);
    expect(highestY - GROUND_Y).toBeLessThanOrEqual(PLATFORMER_ENEMY_TYPES.sabrina.leap.height + GROUND_EPSILON);
    expect(landedY).toBe(GROUND_Y);
  });
});

describe('level 7 triggers', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel7);
    resetPlatformerTriggers();
  });

  it('waits for the player to reach the arena before Sabrina shows up, and only once', () => {
    placePlayer(JUST_BEFORE_ARENA_X);
    getPlatformerPlayer().x = JUST_BEFORE_ARENA_X;
    expect(takeFiredPlatformerTrigger()).toBeNull();
    getPlatformerPlayer().x = ARENA_ENTRANCE_X;
    expect(takeFiredPlatformerTrigger().id).toBe('sabrinaEntrance');
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });
});

describe('level 7 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel7);
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel7.cutscenes).forEach((steps) => {
      playWholeCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('brings Sabrina down from the deck to the arena floor and swaps her for the enemy in the same place', () => {
    const singer = getPlatformerActorById(SINGER_ID);
    const sabrina = getSabrina();
    expect(singer.y).toBe(STAGE_DECK_Y);
    playWholeCutscene(platformerLevel7.cutscenes.sabrinaEntrance);
    expect(singer.y).toBe(GROUND_Y);
    expect(singer.x).toBe(SABRINA_LANDING_X);
    expect(singer.visible).toBe(false);
    expect(sabrina.visible).toBe(true);
    expect(sabrina.x).toBe(singer.x);
    expect(sabrina.y).toBe(singer.y);
    expect(isAlive(sabrina)).toBe(true);
  });

  it('shows the four dancers walking from the sides of the stage to their places in the arena', () => {
    playWholeCutscene(platformerLevel7.cutscenes.sabrinaEntrance);
    getDancers().forEach((dancer, index) => {
      expect(dancer.visible).toBe(true);
      expect(dancer.x).toBe(DANCER_ARENA_XS[index]);
      expect(dancer.y).toBe(GROUND_Y);
      expect(isAlive(dancer)).toBe(true);
    });
  });

  it('keeps every enemy hidden during the intro', () => {
    const visibleEarly = [];
    playWholeCutscene(platformerLevel7.cutscenes.intro, () => {
      visibleEarly.push(...getPlatformerEnemies().filter((enemy) => enemy.visible));
    });
    expect(visibleEarly).toEqual([]);
  });

  it('ends the victory on black after the two heroes cheer', () => {
    playWholeCutscene(platformerLevel7.cutscenes.sabrinaEntrance);
    resetPlatformerCutscene();
    playWholeCutscene(platformerLevel7.cutscenes.victory);
    expect(getFadeOpacity()).toBe(1);
  });
});
