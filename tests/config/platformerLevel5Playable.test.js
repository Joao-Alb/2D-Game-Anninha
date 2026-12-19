import { describe, it, expect, beforeEach, vi } from 'vitest';
import { platformerLevel5 } from '../../src/config/platformer/levels/level5.js';
import {
  ARENA_FLOOR_Y,
  ARENA_ENTRANCE_X,
  ARENA_FRIEND_XS,
  FRIEND_IDS,
  ISA_ID,
  KAYNA_ID,
  RODRIGO_ID,
  DUDA_ID,
  REINALDO_ID,
  DUDA_ROBOT_ID,
  REINALDO_ROBOT_ID,
} from '../../src/config/platformer/levels/level5Cast.js';
import {
  startPlatformerLevel,
  getPlatformerPlayer,
  getPlatformerActorById,
} from '../../src/controllers/platformerLevelController.js';
import { isBodyInHazard, isSolidAt } from '../../src/controllers/platformerMapController.js';
import { resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { getPlatformerEnemies, updatePlatformerEnemies } from '../../src/controllers/platformerEnemyController.js';
import { updatePlatformerCompanions } from '../../src/controllers/platformerCompanionController.js';
import { updatePlatformerParticles, resetPlatformerParticles, getPlatformerParticles } from '../../src/controllers/platformerParticleController.js';
import { isAlive, tickActorDamageTimers } from '../../src/controllers/damageController.js';
import { isPlatformerLevelWon, isPlatformerLevelLost } from '../../src/controllers/platformerObjectiveController.js';
import { resetPlatformerTriggers, takeFiredPlatformerTrigger } from '../../src/controllers/platformerTriggerController.js';
import { resetPlatformerCutscene } from '../../src/controllers/platformerCutsceneController.js';
import { setPlatformerViewport, resetPlatformerCamera } from '../../src/controllers/platformerCameraController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_STATES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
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

const START_GROUND_Y = 3;
const JUST_BEFORE_ARENA_X = 73.9;
const WELL_INSIDE_ARENA_X = 78;
const FRIEND_SETTLE_FRAMES = 60;
const SETTLE_FRAMES = 10;
const SHOT_DISTANCE = 4;
const CRAB_COUNT = 3;
const CRAB_CHASE_SECONDS = 6;
const CRAB_APPROACH_DISTANCE = 6;
const ENEMY_FRAME_SECONDS = 0.05;
const ROBOT_AGGRO_FRAME_SECONDS = 0.1;
const ROBOT_WALK_SECONDS = 2;
const CONTACT_FRAME_SECONDS = 0.1;
const MAX_CONTACT_SECONDS = 120;
const ROBOT_CONTACT_DAMAGE = 5;
const FRIEND_COUNT = 5;
const CRAB_ARRIVAL_MAX_SECONDS = 90;
const CRAB_TOUCH_DISTANCE = 1;
const SITTING = 'sitting';
const STANDING = 'standing';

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
  return PLATFORMER_ENEMY_TYPES[enemyType].maxLife / PLATFORMER_WEAPONS.waterGun.damage;
}

function getSurfaceTop(x) {
  const column = Math.floor(x);
  for (let row = platformerLevel5.map.rows.length; row >= 0; row -= 1) {
    if (isSolidAt(column, row)) {
      return row + 1;
    }
  }
  return 0;
}

function getCrabs() {
  return getPlatformerEnemies().filter((enemy) => enemy.type === 'crab');
}

function getRobots() {
  return [getPlatformerActorById(DUDA_ROBOT_ID), getPlatformerActorById(REINALDO_ROBOT_ID)];
}

function defeatAll(enemies) {
  enemies.forEach((enemy) => {
    enemy.life = 0;
  });
}

function playRobotReveal() {
  playWholeCutscene(platformerLevel5.cutscenes.robotReveal);
  resetPlatformerCutscene();
}

describe('level 5 can be played', () => {
  beforeEach(() => startPlatformerLevel(platformerLevel5));

  it('lets the player and the companion start on the sand', () => {
    const player = placePlayer(platformerLevel5.player.x);
    const companion = getPlatformerActorById('eu1');
    frames(companion, STAND, SETTLE_FRAMES);
    expect(player.onGround).toBe(true);
    expect(player.y).toBe(START_GROUND_Y);
    expect(isBodyInHazard(player)).toBe(false);
    expect(companion.onGround).toBe(true);
    expect(companion.y).toBe(START_GROUND_Y);
  });

  it('lets the five friends stand on the sand ahead of the player', () => {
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

  it('lets a player who jumps at every wall walk from the start to the arena over the dunes and the rock', () => {
    const player = placePlayer(platformerLevel5.player.x);
    const hazardTouches = walkRightLikeABot(player, WELL_INSIDE_ARENA_X);
    expect(hazardTouches).toBe(0);
    expect(player.x).toBeGreaterThanOrEqual(WELL_INSIDE_ARENA_X);
    expect(player.y).toBe(ARENA_FLOOR_Y);
  });

  it('lets the companion follow the player all the way to the arena without being left behind', () => {
    const player = placePlayer(platformerLevel5.player.x);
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

  it('starts the two robots hidden on the arena floor, where the people will stand', () => {
    const [dudaRobot, reinaldoRobot] = getRobots();
    [dudaRobot, reinaldoRobot].forEach((robot) => {
      expect(robot.visible).toBe(false);
      expect(robot.y).toBe(ARENA_FLOOR_Y);
      expect(robot.x).toBeGreaterThan(ARENA_ENTRANCE_X);
    });
    expect(dudaRobot.x).toBe(ARENA_FRIEND_XS[DUDA_ID]);
    expect(reinaldoRobot.x).toBe(ARENA_FRIEND_XS[REINALDO_ID]);
  });

  it('only counts the level as won when the three crabs and the two robots are defeated', () => {
    expect(isPlatformerLevelWon()).toBe(false);
    defeatAll(getCrabs());
    expect(getCrabs()).toHaveLength(CRAB_COUNT);
    expect(isPlatformerLevelWon()).toBe(false);
    getRobots()[0].life = 0;
    expect(isPlatformerLevelWon()).toBe(false);
    getRobots()[1].life = 0;
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 5 combat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel5);
    resetPlatformerProjectiles();
    placePlayer(WELL_INSIDE_ARENA_X, ARENA_FLOOR_Y);
  });

  it('defeats a crab with exactly as many water drops as its life asks for', () => {
    const [crab] = getCrabs();
    placeEnemyInFrontOfPlayer(crab);
    for (let shot = 1; shot < getShotsToDefeat('crab'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(crab)).toBe(true);
    fireOneShot();
    expect(isAlive(crab)).toBe(false);
  });

  it('defeats each robot with exactly six water drops and wins only after the second one', () => {
    defeatAll(getCrabs());
    const [dudaRobot, reinaldoRobot] = getRobots();
    placeEnemyInFrontOfPlayer(dudaRobot);
    for (let shot = 1; shot < getShotsToDefeat('disguisedRobotDuda'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(dudaRobot)).toBe(true);
    fireOneShot();
    expect(isAlive(dudaRobot)).toBe(false);
    expect(isPlatformerLevelWon()).toBe(false);
    placeEnemyInFrontOfPlayer(reinaldoRobot);
    for (let shot = 1; shot < getShotsToDefeat('disguisedRobotReinaldo'); shot += 1) {
      fireOneShot();
    }
    expect(isAlive(reinaldoRobot)).toBe(true);
    expect(isPlatformerLevelWon()).toBe(false);
    fireOneShot();
    expect(isAlive(reinaldoRobot)).toBe(false);
    expect(isPlatformerLevelWon()).toBe(true);
  });

  it('does not hurt a robot while it is still hidden', () => {
    const [dudaRobot] = getRobots();
    dudaRobot.x = getPlatformerPlayer().x + SHOT_DISTANCE;
    fireOneShot();
    expect(dudaRobot.life).toBe(dudaRobot.maxLife);
  });
});

function walkToArenaWakingTheEnemies() {
  const player = placePlayer(platformerLevel5.player.x);
  walkRightLikeABot(player, WELL_INSIDE_ARENA_X, () => updatePlatformerEnemies(FRAME_SECONDS));
  return player;
}

function waitUntilCrabsReach(player) {
  const maxFrames = CRAB_ARRIVAL_MAX_SECONDS / ENEMY_FRAME_SECONDS;
  const haveArrived = () => getCrabs().every((crab) => Math.abs(crab.x - player.x) < CRAB_TOUCH_DISTANCE);
  for (let frame = 0; frame < maxFrames && !haveArrived(); frame += 1) {
    updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
  }
  return haveArrived();
}

function defeatWithShots(enemy) {
  placeEnemyInFrontOfPlayer(enemy);
  while (isAlive(enemy)) {
    fireOneShot();
  }
}

describe('level 5 victory is never blocked by a crab', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel5);
    resetPlatformerProjectiles();
    resetPlatformerParticles();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('wakes every crab on a straight walk to the arena, so none stays asleep behind the player', () => {
    walkToArenaWakingTheEnemies();
    getCrabs().forEach((crab) => expect(crab.state).toBe(ENEMY_STATES.chasing));
  });

  it('brings every crab to the player in the arena, even from the farthest one', () => {
    const player = walkToArenaWakingTheEnemies();
    expect(waitUntilCrabsReach(player)).toBe(true);
  });

  it('wins after a straight walk to the arena by defeating only the robots and the crabs that came after the player', () => {
    const player = walkToArenaWakingTheEnemies();
    placePlayer(player.x, ARENA_FLOOR_Y);
    playRobotReveal();
    getRobots().forEach(defeatWithShots);
    expect(isPlatformerLevelWon()).toBe(false);
    getCrabs().forEach(defeatWithShots);
    expect(isPlatformerLevelWon()).toBe(true);
  });
});

describe('level 5 enemies on the sand', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel5);
    resetPlatformerProjectiles();
  });

  it('makes every crab walk toward a player who stands close ahead of it, ending on the sand', () => {
    getCrabs().forEach((crab) => {
      const playerX = crab.x + CRAB_APPROACH_DISTANCE;
      placePlayer(playerX, getSurfaceTop(playerX));
      for (let frame = 0; frame < CRAB_CHASE_SECONDS / ENEMY_FRAME_SECONDS; frame += 1) {
        updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
      }
      expect(crab.y).toBe(getSurfaceTop(crab.x));
      expect(Math.abs(crab.x - playerX)).toBeLessThan(SHOT_DISTANCE);
    });
  });

  it('leaves a crab alone while the player is far away', () => {
    const [crab] = getCrabs();
    const startX = crab.x;
    placePlayer(platformerLevel5.player.x);
    for (let frame = 0; frame < CRAB_CHASE_SECONDS / ENEMY_FRAME_SECONDS; frame += 1) {
      updatePlatformerEnemies(ENEMY_FRAME_SECONDS);
    }
    expect(crab.x).toBe(startX);
  });

  it('makes both robots walk toward the player on the arena floor once they are shown', () => {
    placePlayer(WELL_INSIDE_ARENA_X, ARENA_FLOOR_Y);
    const robots = getRobots();
    robots.forEach((robot) => {
      robot.visible = true;
    });
    const startXs = robots.map((robot) => robot.x);
    for (let frame = 0; frame < ROBOT_WALK_SECONDS / ROBOT_AGGRO_FRAME_SECONDS; frame += 1) {
      updatePlatformerEnemies(ROBOT_AGGRO_FRAME_SECONDS);
    }
    robots.forEach((robot, index) => {
      expect(robot.x).toBeLessThan(startXs[index]);
      expect(robot.y).toBe(ARENA_FLOOR_Y);
    });
  });
});

describe('level 5 defeat', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel5);
    placePlayer(WELL_INSIDE_ARENA_X, ARENA_FLOOR_Y);
  });

  it('is not lost while the player is full of life', () => {
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
    expect(isPlatformerLevelLost()).toBe(false);
  });

  it('is lost when the two robots keep touching the player until the life reaches zero', () => {
    const player = getPlatformerPlayer();
    getRobots().forEach((robot, index) => {
      robot.visible = true;
      robot.x = player.x + index;
    });
    let seconds = 0;
    let lifeAfterFirstHit = null;
    while (!isPlatformerLevelLost() && seconds < MAX_CONTACT_SECONDS) {
      updatePlatformerEnemies(CONTACT_FRAME_SECONDS);
      tickActorDamageTimers(player, CONTACT_FRAME_SECONDS);
      lifeAfterFirstHit = lifeAfterFirstHit ?? (player.life < PLAYER_MAX_LIFE ? player.life : null);
      seconds += CONTACT_FRAME_SECONDS;
    }
    expect(lifeAfterFirstHit).toBe(PLAYER_MAX_LIFE - ROBOT_CONTACT_DAMAGE);
    expect(isPlatformerLevelLost()).toBe(true);
    expect(player.life).toBe(0);
    expect(seconds).toBeLessThan(MAX_CONTACT_SECONDS);
  });
});

describe('level 5 triggers', () => {
  beforeEach(() => {
    startPlatformerLevel(platformerLevel5);
    resetPlatformerTriggers();
  });

  it('waits for the player to reach the arena before the robots are revealed, and only once', () => {
    placePlayer(JUST_BEFORE_ARENA_X, ARENA_FLOOR_Y);
    getPlatformerPlayer().x = JUST_BEFORE_ARENA_X;
    expect(takeFiredPlatformerTrigger()).toBeNull();
    getPlatformerPlayer().x = ARENA_ENTRANCE_X;
    expect(takeFiredPlatformerTrigger().id).toBe('robotReveal');
    expect(takeFiredPlatformerTrigger()).toBeNull();
  });
});

describe('level 5 cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(platformerLevel5);
    resetPlatformerParticles();
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('plays every step of every cutscene of the level without skipping any', () => {
    Object.values(platformerLevel5.cutscenes).forEach((steps) => {
      playWholeCutscene(steps);
      resetPlatformerCutscene();
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('turns Duda and Reinaldo into robots in the same place and keeps the friends of the sand away from the fight', () => {
    const player = placePlayer(ARENA_ENTRANCE_X, ARENA_FLOOR_Y);
    playRobotReveal();
    [DUDA_ID, REINALDO_ID].forEach((personId, index) => {
      const person = getPlatformerActorById(personId);
      const robot = getRobots()[index];
      expect(person.visible).toBe(false);
      expect(robot.visible).toBe(true);
      expect(robot.x).toBe(person.x);
      expect(robot.y).toBe(person.y);
      expect(robot.x).toBeGreaterThan(player.x);
      expect(isAlive(robot)).toBe(true);
    });
    [ISA_ID, KAYNA_ID, RODRIGO_ID].forEach((friendId) => {
      const friend = getPlatformerActorById(friendId);
      expect(friend.visible).toBe(true);
      expect(friend.pose).toBe(SITTING);
      expect(friend.y).toBe(ARENA_FLOOR_Y);
      expect(friend.x).toBeLessThan(player.x);
    });
    expect(getPlatformerEnemies().map((enemy) => enemy.id)).not.toContain(RODRIGO_ID);
  });

  it('throws sparks while the people turn into robots', () => {
    placePlayer(ARENA_ENTRANCE_X, ARENA_FLOOR_Y);
    let mostSparks = 0;
    playWholeCutscene(platformerLevel5.cutscenes.robotReveal, () => {
      mostSparks = Math.max(mostSparks, getPlatformerParticles().length);
    });
    expect(mostSparks).toBeGreaterThan(0);
    updatePlatformerParticles(1);
    expect(getPlatformerParticles()).toHaveLength(0);
  });

  it('stands Isa, Kayna and Rodrigo up near the two heroes in the victory and ends on black', () => {
    placePlayer(ARENA_ENTRANCE_X, ARENA_FLOOR_Y);
    playRobotReveal();
    playWholeCutscene(platformerLevel5.cutscenes.victory);
    const player = getPlatformerPlayer();
    [ISA_ID, KAYNA_ID, RODRIGO_ID].forEach((friendId) => {
      const friend = getPlatformerActorById(friendId);
      expect(friend.pose).toBe(STANDING);
      expect(friend.visible).toBe(true);
      expect(Math.abs(friend.x - player.x)).toBeLessThan(COMPANION_TELEPORT_DISTANCE);
    });
    expect(getFadeOpacity()).toBe(1);
  });
});
