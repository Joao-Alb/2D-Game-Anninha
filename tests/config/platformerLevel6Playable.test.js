import { describe, it, expect, beforeEach, vi } from 'vitest';
import { platformerLevel6 } from '../../src/config/platformer/levels/level6.js';
import {
  ARENA_FLOOR_Y,
  SAUCER_HOVER_X,
  SAUCER_HOVER_Y,
  SAUCER_HIDING_Y,
  FRIEND_IDS,
} from '../../src/config/platformer/levels/level6Cast.js';
import {
  startPlatformerLevel,
  getPlatformerPlayer,
  getPlatformerActorById,
} from '../../src/controllers/platformerLevelController.js';
import { isBodyInHazard, isSolidAt } from '../../src/controllers/platformerMapController.js';
import { resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { getPlatformerEnemies, updatePlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { updatePlatformerCompanions } from '../../src/controllers/platformerCompanionController.js';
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
  frames,
  FRAME_SECONDS,
  placePlayerAt,
  walkRightLikeABot,
  fireOneShot,
  playWholeCutscene,
} from '../helpers/platformerPlayHelpers.js';

const START_GROUND_Y = 2;
const ARENA_ENTRANCE_X = 74;
const JUST_BEFORE_ARENA_X = 73.9;
const WELL_INSIDE_ARENA_X = 78;
const FRIEND_SETTLE_FRAMES = 60;
const SETTLE_FRAMES = 10;
const SHOT_DISTANCE = 4;
const ETZINHO_COUNT = 5;
const ETZINHO_CHASE_SECONDS = 6;
const ETZINHO_APPROACH_DISTANCE = 6;
const ENEMY_FRAME_SECONDS = 0.05;
const ET_AGGRO_FRAME_SECONDS = 0.1;
const ET_WALK_SECONDS = 2;
const FRIEND_COUNT = 4;

function placePlayer(x, y = START_GROUND_Y) {
  return placePlayerAt(x, y);
}

function placeEnemyInFrontOfPlayer(enemy) {
  const player = getPlatformerPlayer();
  player.facing = 1;
  enemy.visible = true;
  enemy.x = player.x + SHOT_DISTANCE;
  enemy.y = player.y;
  return enemy;
}

function getShotsToDefeat(enemyType) {
  return PLATFORMER_ENEMY_TYPES[enemyType].maxLife / PLATFORMER_WEAPONS.quartzChip.damage;
}

function getSurfaceTop(x) {
  const column = Math.floor(x);
  for (let row = platformerLevel6.map.rows.length; row >= 0; row -= 1) {
    if (isSolidAt(column, row)) {
      return row + 1;
    }
  }
  return 0;
}

function getEtzinhos() {
  return getPlatformerEnemies().filter((enemy) => enemy.type === 'etzinho');
}

function getBoss() {
  return getPlatformerEnemies().find((enemy) => enemy.type === 'et');
}

describe('level 5 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel6));

  it('lets the player and the friend start on the ground, outside the pool', () => {
    const player = placePlayer(platformerLevel6.player.x);
    const companion = getPlatformerActorById('eu1');
    frames(companion, STAND, SETTLE_FRAMES);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(START_GROUND_Y);
    expect(isBodyInHazard(player)).toBe(false);
    expect(companion.onGround).toBe(true);
    expect(companion.y).toBe(START_GROUND_Y);
  });

  it('lets the four friends of the waterfall stand on the ground ahead of the player', () => {
    const player = getPlatformerPlayer();
    FRIEND_IDS.forEach((friendId) => {
      const friend = getPlatformerActorById(friendId);
      frames(friend, STAND, SETTLE_FRAMES);
      expect(friend.visible).toBe(true);
      expect(friend.onGround).toBe(true);
      expect(friend.y).toBe(START_GROUND_Y);
      expect(friend.x).toBeGreaterThan(player.x);
    });
    expect(FRIEND_IDS).toHaveLength(FRIEND_COUNT);
  });

  it('lets a player who jumps at every wall walk from the start to the arena', () => {
    const player = placePlayer(platformerLevel6.player.x);
    const hazardTouches = walkRightLikeABot(player, WELL_INSIDE_ARENA_X);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(WELL_INSIDE_ARENA_X);
    expect(player.y).toBe(ARENA_FLOOR_Y);
  });

  it('lets the friend follow the player all the way to the arena without being left behind', () => {
    const player = placePlayer(platformerLevel6.player.x);
    const companion = getPlatformerActorById('eu1');
    let farthestDistance = 0;
    walkRightLikeABot(player, WELL_INSIDE_ARENA_X, () => {
      updatePlatformerCompanions(FRAME_SECONDS);
      farthestDistance = Math.max(farthestDistance, Math.abs(player.x - companion.x));
    });
    expect(farthestDistance).toBeLessThan(COMPANION_TELEPORT_DISTANCE);
    frames(player, STAND, FRIEND_SETTLE_FRAMES);
    for (let frame = 0; frame < FRIEND_SETTLE_FRAMES; frame += 1) {
      updatePlatformerCompanions(FRAME_SECONDS);
    }
    expect(companion.y).toBe(ARENA_FLOOR_Y);
  });

  it('starts the saucer hidden in the sky and the ET hidden on the arena floor', () => {
    const saucer = getPlatformerActorById('disco1');
    const boss = getBoss();
    expect(saucer.visible).toBe(false);
    expect(saucer.y).toBe(SAUCER_HIDING_Y);
    expect(boss.visible).toBe(false);
    expect(boss.y).toBe(ARENA_FLOOR_Y);
    expect(boss.x).toBeGreaterThan(ARENA_ENTRANCE_X);
  });

  it('only counts the level as won when the five etzinhos and the ET are defeated', () => {
    expect(isPlatformerLevelWon()).toBe(false);
    getEtzinhos().forEach((etzinho) => {
      etzinho.life = 0;
    });
    expect(getEtzinhos()).toHaveLength(ETZINHO_COUNT);
    expect(isPlatformerLevelWon()).toBe(false);
    getBoss().life = 0;
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 5 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel6);
    resetPlatformerProjectiles();
    placePlayer(WELL_INSIDE_ARENA_X, ARENA_FLOOR_Y);
  });

  it('defeats an etzinho with exactly as many quartz chips as its life asks for', () => {
    const [etzinho] = getEtzinhos();
    placeEnemyInFrontOfPlayer(etzinho);
    for (let shot = 1; shot < getShotsToDefeat('etzinho'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(etzinho)).toBe(true);
    fireOneShot();
    expect(isAlive(etzinho)).toBe(false);
  });

  it('defeats the ET with exactly as many quartz chips as its life asks for and wins the level', () => {
    getEtzinhos().forEach((etzinho) => {
      etzinho.life = 0;
    });
    const boss = placeEnemyInFrontOfPlayer(getBoss());
    for (let shot = 1; shot < getShotsToDefeat('et'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(boss)).toBe(true);
    expect(isPlatformerLevelWon()).toBe(false);
    fireOneShot();
    expect(isAlive(boss)).toBe(false);
    expect(isPlatformerLevelWon()).toBe(true);
  });

  it('does not hurt the ET while it is still hidden', () => {
    const boss = getBoss();
    boss.x = getPlatformerPlayer().x + SHOT_DISTANCE;
    fireOneShot();
    expect(boss.life).toBe(boss.maxLife);
  });
});

describe('level 5 enemies on the stone slope', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel6);
    resetPlatformerProjectiles();
  });

  it('makes every etzinho climb the slope toward a player who stands close ahead of it, ending on the ground', () => {
    getEtzinhos().forEach((etzinho) => {
      const playerX = etzinho.x + ETZINHO_APPROACH_DISTANCE;
      placePlayer(playerX, getSurfaceTop(playerX));
      for (let frame = 0; frame < ETZINHO_CHASE_SECONDS / ENEMY_FRAME_SECONDS; frame += 1) {
        updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
      }
      expect(etzinho.y).toBe(getSurfaceTop(etzinho.x));
      expect(Math.abs(etzinho.x - playerX)).toBeLessThan(SHOT_DISTANCE);
    });
  });

  it('makes the ET walk toward the player on the arena floor', () => {
    placePlayer(WELL_INSIDE_ARENA_X, ARENA_FLOOR_Y);
    const boss = getBoss();
    boss.visible = true;
    const startX = boss.x;
    for (let frame = 0; frame < ET_WALK_SECONDS / ET_AGGRO_FRAME_SECONDS; frame += 1) {
      updatePlatformerEnemies(ET_AGGRO_FRAME_SECONDS);
    }
    expect(boss.x).toBeLessThan(startX);
    expect(boss.y).toBe(ARENA_FLOOR_Y);
  });
});

describe('level 5 triggers', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel6);
    resetPlatformerTriggers();
  });

  it('waits for the player to reach the arena before the saucer shows up, and only once', () => {
    placePlayer(JUST_BEFORE_ARENA_X, ARENA_FLOOR_Y);
    getPlatformerPlayer().x = JUST_BEFORE_ARENA_X;
    expect(takeFiredPlatformerTrigger()).toBeNull();
    getPlatformerPlayer().x = ARENA_ENTRANCE_X;
    expect(takeFiredPlatformerTrigger().id).toBe('saucerEntrance');
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });
});

describe('level 5 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel6);
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel6.cutscenes).forEach((steps) => {
      playWholeCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('brings the saucer down to its hover spot and shows the ET under it', () => {
    const saucer = getPlatformerActorById('disco1');
    const boss = getBoss();
    let lowestSaucerY = SAUCER_HIDING_Y;
    let saucerWasHiddenWhileLow = false;
    playWholeCutscene(platformerLevel6.cutscenes.saucerEntrance, () => {
      lowestSaucerY = Math.min(lowestSaucerY, saucer.y);
      saucerWasHiddenWhileLow = saucerWasHiddenWhileLow || (!saucer.visible && saucer.y < SAUCER_HIDING_Y);
    });
    expect(saucerWasHiddenWhileLow).toBe(false);
    expect(saucer.visible).toBe(true);
    expect(saucer.x).toBe(SAUCER_HOVER_X);
    expect(saucer.y).toBe(SAUCER_HOVER_Y);
    expect(lowestSaucerY).toBe(SAUCER_HOVER_Y);
    expect(boss.visible).toBe(true);
    expect(boss.y).toBe(ARENA_FLOOR_Y);
    expect(isAlive(boss)).toBe(true);
  });

  it('sends the saucer away and brings the four friends to the arena in the victory', () => {
    const saucer = getPlatformerActorById('disco1');
    const player = getPlatformerPlayer();
    playWholeCutscene(platformerLevel6.cutscenes.saucerEntrance);
    resetPlatformerCutscene();
    const highestSaucerY = { value: saucer.y };
    playWholeCutscene(platformerLevel6.cutscenes.victory, () => {
      highestSaucerY.value = Math.max(highestSaucerY.value, saucer.y);
    });
    expect(highestSaucerY.value).toBeGreaterThan(SAUCER_HOVER_Y);
    expect(saucer.visible).toBe(false);
    FRIEND_IDS.forEach((friendId) => {
      const friend = getPlatformerActorById(friendId);
      expect(friend.visible).toBe(true);
      expect(friend.y).toBe(ARENA_FLOOR_Y);
      expect(Math.abs(friend.x - player.x)).toBeLessThan(COMPANION_TELEPORT_DISTANCE);
    });
    expect(getFadeOpacity()).toBe(1);
  });
});
