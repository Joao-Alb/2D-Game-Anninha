import { describe, it, expect, beforeEach, vi } from 'vitest';
import { platformerLevel4 } from '../../src/config/platformer/levels/level4.js';
import {
  startPlatformerLevel,
  getPlatformerPlayer,
  getPlatformerActorById,
} from '../../src/controllers/platformerLevelController.js';
import { isSolidAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import { resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { damagePlatformerEnemy, updatePlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { placeSlitherOnGround } from '../../src/controllers/platformerSlitherController.js';
import { updatePlatformerCompanions } from '../../src/controllers/platformerCompanionController.js';
import { isAlive } from '../../src/controllers/damageController.js';
import { isPlatformerLevelWon } from '../../src/controllers/platformerObjectiveController.js';
import { resetPlatformerTriggers, takeFiredPlatformerTrigger } from '../../src/controllers/platformerTriggerController.js';
import {
  playPlatformerCutscene,
  updatePlatformerCutscene,
  isPlatformerCutscenePlaying,
  handlePlatformerCutsceneKey,
  resetPlatformerCutscene,
} from '../../src/controllers/platformerCutsceneController.js';
import { updatePlatformerAnimations } from '../../src/controllers/platformerAnimationController.js';
import { getCurrentDialogue } from '../../src/controllers/dialogueController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { setPlatformerViewport, resetPlatformerCamera } from '../../src/controllers/platformerCameraController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { COMPANION_TELEPORT_DISTANCE } from '../../src/config/platformer/physics.js';
import { SLITHER_LOOK_UP_ROWS } from '../../src/config/platformer/slither.js';
import {
  STAND,
  frames,
  FRAME_SECONDS,
  placePlayerAt,
  walkRightLikeABot,
  jumpRightFromEdge,
  jumpRightUntilLanded,
  fireOneShot,
} from '../helpers/platformerPlayHelpers.js';

const START_GROUND_Y = 2;
const GAP_FLOOR_Y = 5;
const OUTCROP_ROOF_Y = 7;
const SUMMIT_Y = 8;
const FIRST_OUTCROP_FIRST_COLUMN = 39;
const FIRST_OUTCROP_LAST_COLUMN = 44;
const SECOND_OUTCROP_FIRST_COLUMN = 50;
const SECOND_OUTCROP_LAST_COLUMN = 55;
const ROCK_COLUMNS = [
  [FIRST_OUTCROP_FIRST_COLUMN, FIRST_OUTCROP_LAST_COLUMN],
  [SECOND_OUTCROP_FIRST_COLUMN, SECOND_OUTCROP_LAST_COLUMN],
];
const SUMMIT_FIRST_COLUMN = 72;
const AMARU_FRAME_SECONDS = 0.05;
const AMARU_TRAIL_SECONDS = 60;
const AMARU_START_X = 94;
const TRAIL_START_X = platformerLevel4.player.x;
const FRIEND_SETTLE_FRAMES = 60;
const SUMMIT_LAST_COLUMN = 99;
const ARENA_TRIGGER_X = 74;
const WELL_INSIDE_SUMMIT_X = 78;
const JUST_BEFORE_ARENA_X = 73.9;
const OUTCROP_APPROACH_DISTANCE = 1.5;
const OUTCROP_EDGE_OFFSET = 0.6;
const SETTLE_FRAMES = 10;
const AMARU_DISTANCE_FROM_PLAYER = 4;
const SHOT_PLAYER_X = 80;
const CUTSCENE_FRAME_SECONDS = 0.1;
const MAX_CUTSCENE_FRAMES = 2000;
const WEAK_LIFE = 20;
const MUNA_ELA_X = 79;
const SUMMIT_ELA_X = 94.4;
const WOMAN_OFFER_TEXT = 'level4MunaWomanOffer';
const SITTING_POSE = 'sitting';
const STANDING_POSE = 'standing';

function placePlayer(x, y = START_GROUND_Y) {
  return placePlayerAt(x, y);
}

function placeAmaruInFrontOfPlayer() {
  const amaru = getPlatformerActorById('amaru1');
  const player = getPlatformerPlayer();
  player.facing = 1;
  amaru.visible = true;
  amaru.x = player.x + AMARU_DISTANCE_FROM_PLAYER;
  amaru.y = SUMMIT_Y;
  return amaru;
}

function getShotsToDefeatAmaru() {
  return PLATFORMER_ENEMY_TYPES.amaru.maxLife / PLATFORMER_WEAPONS.sling.damage;
}

function isRockColumn(column) {
  return ROCK_COLUMNS.some(([firstColumn, lastColumn]) => column >= firstColumn && column <= lastColumn);
}

function getSurfaceTop(column) {
  for (let row = platformerLevel4.map.rows.length; row >= 0; row -= 1) {
    if (isSolidAt(column, row)) {
      return row + 1;
    }
  }
  return 0;
}

describe('level 4 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel4));

  it('lets the player and the friend start on the ground', () => {
    const player = placePlayer(platformerLevel4.player.x);
    const friend = getPlatformerActorById('eu1');
    frames(friend, STAND, SETTLE_FRAMES);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(START_GROUND_Y);
    expect(isBodyInHazard(player)).toBe(false);
    expect(friend.onGround).toBe(true);
    expect(friend.y).toBe(START_GROUND_Y);
  });

  it('starts the old woman hidden on the summit and the Amaru hidden after the arena trigger', () => {
    const woman = getPlatformerActorById('senhora1');
    frames(woman, STAND, SETTLE_FRAMES);
    expect(woman.visible).toBe(false);
    expect(woman.y).toBe(SUMMIT_Y);
    expect(woman.x).toBeLessThan(ARENA_TRIGGER_X);
    const amaru = getPlatformerActorById('amaru1');
    expect(amaru.visible).toBe(false);
    expect(amaru.x).toBeGreaterThan(ARENA_TRIGGER_X);
    expect(amaru.y).toBe(SUMMIT_Y);
  });

  it('climbs higher and higher from the left to the right, not counting the rocks', () => {
    const columns = Array.from({ length: SUMMIT_LAST_COLUMN + 1 }, (_, column) => column);
    const groundTops = columns.filter((column) => !isRockColumn(column)).map(getSurfaceTop);
    groundTops.slice(1).forEach((top, index) => expect(top).toBeGreaterThanOrEqual(groundTops[index]));
    expect(groundTops[0]).toBe(START_GROUND_Y);
    expect(groundTops.at(-1)).toBe(SUMMIT_Y);
  });

  it('lets a player who jumps at every wall walk from the start to the summit', () => {
    const player = placePlayer(platformerLevel4.player.x);
    const hazardTouches = walkRightLikeABot(player, WELL_INSIDE_SUMMIT_X);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(WELL_INSIDE_SUMMIT_X);
    expect(player.y).toBe(SUMMIT_Y);
  });

  it('lets the friend follow the player all the way to the summit without being left behind', () => {
    const player = placePlayer(platformerLevel4.player.x);
    const friend = getPlatformerActorById('eu1');
    let farthestDistance = 0;
    walkRightLikeABot(player, WELL_INSIDE_SUMMIT_X, () => {
      updatePlatformerCompanions(FRAME_SECONDS);
      farthestDistance = Math.max(farthestDistance, Math.abs(player.x - friend.x));
    });
    expect(farthestDistance).toBeLessThan(COMPANION_TELEPORT_DISTANCE);
    frames(player, STAND, FRIEND_SETTLE_FRAMES);
    for (let frame = 0; frame < FRIEND_SETTLE_FRAMES; frame += 1) {
      updatePlatformerCompanions(FRAME_SECONDS);
    }
    expect(friend.y).toBe(SUMMIT_Y);
  });

  it('lets the player climb on the first rock with one jump', () => {
    const player = placePlayer(FIRST_OUTCROP_FIRST_COLUMN - OUTCROP_APPROACH_DISTANCE, GAP_FLOOR_Y);
    jumpRightUntilLanded(player);
    expect(player.y).toBe(OUTCROP_ROOF_Y);
    expect(player.x).toBeGreaterThan(FIRST_OUTCROP_FIRST_COLUMN);
  });

  it('crosses the gap between the two rocks with the single jump and with the double jump', () => {
    const edgeX = FIRST_OUTCROP_LAST_COLUMN + OUTCROP_EDGE_OFFSET;
    const withSingleJump = jumpRightFromEdge(edgeX, OUTCROP_ROOF_Y, false);
    expect(withSingleJump.y).toBe(OUTCROP_ROOF_Y);
    expect(withSingleJump.x).toBeGreaterThan(SECOND_OUTCROP_FIRST_COLUMN);
    const withDoubleJump = jumpRightFromEdge(edgeX, OUTCROP_ROOF_Y, true);
    expect(withDoubleJump.y).toBe(OUTCROP_ROOF_Y);
    expect(withDoubleJump.x).toBeGreaterThan(SECOND_OUTCROP_FIRST_COLUMN);
  });

  it('keeps the whole summit flat and free of blocks above the floor', () => {
    for (let column = SUMMIT_FIRST_COLUMN; column <= SUMMIT_LAST_COLUMN; column += 1) {
      expect(getSurfaceTop(column)).toBe(SUMMIT_Y);
      expect(isSolidAt(column, SUMMIT_Y)).toBe(false);
    }
  });

  it('only counts the level as won when the Amaru is defeated', () => {
    expect(isPlatformerLevelWon()).toBe(false);
    getPlatformerActorById('amaru1').life = 0;
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 4 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel4);
    resetPlatformerProjectiles();
    placePlayer(SHOT_PLAYER_X, SUMMIT_Y);
  });

  it('defeats the Amaru with exactly as many sling shots as its life asks for', () => {
    const amaru = placeAmaruInFrontOfPlayer();
    const shotsToDefeat = getShotsToDefeatAmaru();
    for (let shot = 1; shot < shotsToDefeat; shot += 1) {
      fireOneShot();
    }
    expect(isAlive(amaru)).toBe(true);
    expect(isPlatformerLevelWon()).toBe(false);
    fireOneShot();
    expect(isAlive(amaru)).toBe(false);
    expect(isPlatformerLevelWon()).toBe(true);
  });

  it('does not hurt the Amaru while it is still hidden', () => {
    const amaru = getPlatformerActorById('amaru1');
    amaru.x = getPlatformerPlayer().x + AMARU_DISTANCE_FROM_PLAYER;
    fireOneShot();
    expect(amaru.life).toBe(amaru.maxLife);
  });
});

function slitherAlongTheTrail(amaru) {
  let farthestFromGround = 0;
  for (let frame = 0; frame < AMARU_TRAIL_SECONDS / AMARU_FRAME_SECONDS; frame += 1) {
    updatePlatformerEnemies(AMARU_FRAME_SECONDS);
    amaru.segments.forEach((segment) => {
      const ground = getSurfaceTop(Math.floor(amaru.x + segment.offsetX));
      farthestFromGround = Math.max(farthestFromGround, Math.abs(segment.y - ground));
    });
  }
  return farthestFromGround;
}

describe('level 4 Amaru on the trail', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel4);
    resetPlatformerProjectiles();
  });

  it('slithers down every step of the trail to reach a player at the start, always close to the ground', () => {
    placePlayer(TRAIL_START_X);
    const amaru = getPlatformerActorById('amaru1');
    amaru.visible = true;
    amaru.x = AMARU_START_X;
    damagePlatformerEnemy(amaru, 1);
    const farthestFromGround = slitherAlongTheTrail(amaru);
    expect(farthestFromGround).toBeLessThanOrEqual(SLITHER_LOOK_UP_ROWS);
    expect(amaru.x).toBeLessThan(TRAIL_START_X + amaru.width);
    amaru.segments.forEach((segment) => {
      expect(segment.y).toBe(getSurfaceTop(Math.floor(amaru.x + segment.offsetX)));
    });
    expect(amaru.y).toBeLessThan(SUMMIT_Y);
  });

  it('slithers up the trail toward a player who waits on the summit', () => {
    placePlayer(WELL_INSIDE_SUMMIT_X, SUMMIT_Y);
    const amaru = getPlatformerActorById('amaru1');
    amaru.visible = true;
    amaru.x = TRAIL_START_X;
    amaru.y = START_GROUND_Y;
    placeSlitherOnGround(amaru);
    damagePlatformerEnemy(amaru, 1);
    const farthestFromGround = slitherAlongTheTrail(amaru);
    expect(farthestFromGround).toBeLessThanOrEqual(SLITHER_LOOK_UP_ROWS);
    expect(amaru.y).toBe(SUMMIT_Y);
  });
});

describe('level 4 triggers', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel4);
    resetPlatformerTriggers();
  });

  it('waits for the player to reach the summit before the Amaru shows up', () => {
    placePlayer(JUST_BEFORE_ARENA_X, START_GROUND_Y);
    getPlatformerPlayer().x = JUST_BEFORE_ARENA_X;
    expect(takeFiredPlatformerTrigger()).toBeNull();
    getPlatformerPlayer().x = ARENA_TRIGGER_X;
    expect(takeFiredPlatformerTrigger().id).toBe('amaruEntrance');
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });

  it('starts the muña scene when the Amaru goes below half of its life and only once', () => {
    const amaru = getPlatformerActorById('amaru1');
    amaru.visible = true;
    damagePlatformerEnemy(amaru, amaru.maxLife / 2);
    expect(takeFiredPlatformerTrigger()).toBeNull();
    damagePlatformerEnemy(amaru, 1);
    expect(takeFiredPlatformerTrigger().id).toBe('munaRescue');
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });
});

function runCutsceneUntil(isDone) {
  for (let frame = 0; frame < MAX_CUTSCENE_FRAMES && isPlatformerCutscenePlaying(); frame += 1) {
    updatePlatformerCutscene(CUTSCENE_FRAME_SECONDS);
    updatePlatformerAnimations(CUTSCENE_FRAME_SECONDS);
    if (isDone()) {
      return;
    }
    if (getCurrentDialogue() !== null) {
      handlePlatformerCutsceneKey('Enter', false);
    }
  }
}

function runWholeCutscene() {
  runCutsceneUntil(() => false);
}

function isShowingText(textKey) {
  return getCurrentDialogue()?.textKey === textKey;
}

describe('level 4 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel4);
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel4.cutscenes).forEach((steps) => {
      playPlatformerCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('brings the Amaru in and leaves it on the summit', () => {
    playPlatformerCutscene(platformerLevel4.cutscenes.amaruEntrance);
    runWholeCutscene();
    const amaru = getPlatformerActorById('amaru1');
    expect(amaru.visible).toBe(true);
    expect(amaru.x).toBeLessThan(platformerLevel4.enemies[0].x);
    expect(amaru.x).toBeGreaterThan(ARENA_TRIGGER_X);
  });

  it('makes her sit and the old woman come while her life is still low', () => {
    const player = getPlatformerPlayer();
    player.life = WEAK_LIFE;
    playPlatformerCutscene(platformerLevel4.cutscenes.munaRescue);
    runCutsceneUntil(() => isShowingText(WOMAN_OFFER_TEXT));
    const woman = getPlatformerActorById('senhora1');
    expect(woman.visible).toBe(true);
    expect(woman.x).toBeGreaterThan(platformerLevel4.npcs[0].x);
    expect(player.pose).toBe(SITTING_POSE);
    expect(player.poseAmount).toBe(1);
    expect(player.life).toBe(WEAK_LIFE);
  });

  it('gives her the full life back, makes her stand and sends the old woman away', () => {
    const player = getPlatformerPlayer();
    player.life = WEAK_LIFE;
    playPlatformerCutscene(platformerLevel4.cutscenes.munaRescue);
    runWholeCutscene();
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(player.life).toBe(PLAYER_MAX_LIFE);
    expect(player.pose).toBe(STANDING_POSE);
    expect(player.x).toBe(MUNA_ELA_X);
    expect(getPlatformerActorById('senhora1').visible).toBe(false);
    expect(getFadeOpacity()).toBe(0);
  });

  it('walks both of them to the summit sign after the Amaru is defeated', () => {
    getPlatformerActorById('amaru1').life = 0;
    playPlatformerCutscene(platformerLevel4.cutscenes.victory);
    runWholeCutscene();
    expect(getPlatformerPlayer().x).toBe(SUMMIT_ELA_X);
    expect(getPlatformerActorById('eu1').x).toBeLessThan(SUMMIT_ELA_X);
    expect(getFadeOpacity()).toBe(1);
  });
});
