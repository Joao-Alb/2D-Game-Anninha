import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  startLevel,
  getActors,
  getActorById,
  getActorByReference,
  getPlayer,
  getLevelActorIds,
  getActorIdsOfLevel,
  getLevelObstacles,
  getLevelBounds,
  getLevelObjective,
  getPlayerWeaponId,
} from '../../src/controllers/levelController.js';
import { ACTORS, ACTOR_ROLES, ACTOR_POSES, PLAYER_ID } from '../../src/config/actors.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const KNOWN_ENEMY_TYPE = 'robot';
const UNKNOWN_ENEMY_TYPE = 'ghost';
const MOVED_X = 99;
const LEVEL_BOUNDS = { minX: -10, maxX: 10, minZ: -20, maxZ: 20 };
const BASE_STATE = {
  moving: false,
  visible: true,
  pose: ACTOR_POSES.standing,
  animation: null,
  clip: 'idle',
  attackAnimationRemaining: 0,
  walkTime: 0,
  hitFlashRemaining: 0,
  invulnerableRemaining: 0,
};

function buildLevel(overrides = {}) {
  return {
    player: { actorId: 'ela', x: 1, z: 2, facing: 3 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 4, z: 5, facing: 6 }],
    enemies: [{ id: 'robo1', type: KNOWN_ENEMY_TYPE, x: 7, z: 8, facing: 9 }],
    ...overrides,
  };
}

describe('levelController', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('builds the player, companions and enemies at their starting positions', () => {
    startLevel(buildLevel());
    expect(getActors()).toEqual([
      { ...BASE_STATE, id: PLAYER_ID, actorId: 'ela', role: ACTOR_ROLES.player, x: 1, z: 2, facing: 3, life: PLAYER_MAX_LIFE, maxLife: PLAYER_MAX_LIFE },
      { ...BASE_STATE, id: 'eu1', actorId: 'eu', role: ACTOR_ROLES.companion, x: 4, z: 5, facing: 6 },
      {
        ...BASE_STATE,
        id: 'robo1',
        actorId: ENEMY_TYPES[KNOWN_ENEMY_TYPE].actorId,
        role: ACTOR_ROLES.enemy,
        x: 7,
        z: 8,
        facing: 9,
        type: KNOWN_ENEMY_TYPE,
        life: ENEMY_TYPES[KNOWN_ENEMY_TYPE].maxLife,
        maxLife: ENEMY_TYPES[KNOWN_ENEMY_TYPE].maxLife,
        state: ENEMY_STATES.idle,
        attackCooldownRemaining: 0,
      },
    ]);
  });

  it('gives each enemy its own life', () => {
    const firstRobot = { id: 'robo1', type: KNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0 };
    const secondRobot = { id: 'robo2', type: KNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0 };
    startLevel(buildLevel({ enemies: [firstRobot, secondRobot] }));
    getActorById('robo1').life = 1;
    expect(getActorById('robo2').life).toBe(ENEMY_TYPES[KNOWN_ENEMY_TYPE].maxLife);
  });

  it('exposes the obstacles built from the solid scenery', () => {
    const wall = { shape: 'box', size: { width: 4, height: 2, depth: 2 }, position: { x: 3, y: 1, z: 5 }, solid: true };
    const decoration = { shape: 'box', size: { width: 1, height: 1, depth: 1 }, position: { x: 0, y: 0, z: 0 }, solid: false };
    startLevel(buildLevel({ scenery: [wall, decoration] }));
    expect(getLevelObstacles()).toEqual([{ type: 'rectangle', x: 3, z: 5, halfWidth: 2, halfDepth: 1, rotationY: 0 }]);
  });

  it('has no obstacles when the level has no scenery', () => {
    startLevel(buildLevel({ scenery: [] }));
    expect(getLevelObstacles()).toEqual([]);
  });

  it('exposes the bounds of the level', () => {
    startLevel(buildLevel({ bounds: LEVEL_BOUNDS }));
    expect(getLevelBounds()).toEqual(LEVEL_BOUNDS);
  });

  it('exposes the objective and the player weapon of the level', () => {
    startLevel(buildLevel({ objective: { type: 'defeatAllEnemies' }, playerWeapon: 'popcorn' }));
    expect(getLevelObjective()).toEqual({ type: 'defeatAllEnemies' });
    expect(getPlayerWeaponId()).toBe('popcorn');
  });

  it('has no objective and no weapon when the level omits them', () => {
    startLevel(buildLevel());
    expect(getLevelObjective()).toBeNull();
    expect(getPlayerWeaponId()).toBeNull();
  });

  it('ignores an unknown player weapon with a warning', () => {
    startLevel(buildLevel({ playerWeapon: 'laser' }));
    expect(getPlayerWeaponId()).toBeNull();
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it('finds an actor by its instance id', () => {
    startLevel(buildLevel());
    expect(getActorById('robo1').x).toBe(7);
  });

  it('returns null when the instance id does not exist', () => {
    startLevel(buildLevel());
    expect(getActorById('nobody')).toBeNull();
  });

  it('finds an actor by its definition id when no instance has that id', () => {
    startLevel(buildLevel());
    expect(getActorByReference('eu').id).toBe('eu1');
    expect(getActorByReference('ela').id).toBe(PLAYER_ID);
  });

  it('prefers the instance id over the definition id', () => {
    startLevel(buildLevel());
    expect(getActorByReference('robo1').id).toBe('robo1');
  });

  it('returns null when the reference matches nothing', () => {
    startLevel(buildLevel());
    expect(getActorByReference('nobody')).toBeNull();
  });

  it('starts an actor hidden when the level data says so', () => {
    startLevel(buildLevel({ enemies: [{ id: 'robo1', type: KNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0, visible: false }] }));
    expect(getActorById('robo1').visible).toBe(false);
    expect(getPlayer().visible).toBe(true);
  });

  it('returns the player with the fixed player id', () => {
    startLevel(buildLevel());
    expect(getPlayer().id).toBe(PLAYER_ID);
    expect(getPlayer().actorId).toBe('ela');
  });

  it('builds a level without companions and without enemies', () => {
    startLevel(buildLevel({ companions: [], enemies: [] }));
    expect(getActors()).toHaveLength(1);
    expect(getPlayer().role).toBe(ACTOR_ROLES.player);
  });

  it('builds a level that omits the companions and enemies lists', () => {
    startLevel({ player: { actorId: 'ela', x: 0, z: 0, facing: 0 } });
    expect(getActors()).toHaveLength(1);
  });

  it('ignores enemies of an unknown type and keeps the others', () => {
    const ghost = { id: 'ghost1', type: UNKNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0 };
    const robot = { id: 'robo1', type: KNOWN_ENEMY_TYPE, x: 7, z: 8, facing: 9 };
    startLevel(buildLevel({ enemies: [ghost, robot] }));
    expect(getActorById('ghost1')).toBeNull();
    expect(getActorById('robo1')).not.toBeNull();
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it('lists each actor id of the level only once', () => {
    const secondRobot = { id: 'robo2', type: KNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0 };
    const firstRobot = { id: 'robo1', type: KNOWN_ENEMY_TYPE, x: 0, z: 0, facing: 0 };
    startLevel(buildLevel({ enemies: [firstRobot, secondRobot] }));
    const actorIds = getLevelActorIds();
    expect(actorIds).toHaveLength(3);
    expect(actorIds).toEqual(expect.arrayContaining(['ela', 'eu', ENEMY_TYPES[KNOWN_ENEMY_TYPE].actorId]));
    actorIds.forEach((actorId) => expect(ACTORS[actorId]).toBeDefined());
  });

  it('lists the actor ids of a level without starting it', () => {
    startLevel(buildLevel({ enemies: [], companions: [] }));
    expect(getActorIdsOfLevel(buildLevel())).toHaveLength(3);
    expect(getActors()).toHaveLength(1);
  });

  it('restarts the state when the level starts again', () => {
    const level = buildLevel();
    startLevel(level);
    getPlayer().x = MOVED_X;
    startLevel(level);
    expect(getPlayer().x).toBe(level.player.x);
  });

  it('does not change the level data when an actor moves', () => {
    const level = buildLevel();
    startLevel(level);
    getActorById('robo1').x = MOVED_X;
    expect(level.enemies[0].x).toBe(7);
  });

  it('replaces the previous actors when another level starts', () => {
    startLevel(buildLevel());
    startLevel(buildLevel({ companions: [], enemies: [] }));
    expect(getActorById('robo1')).toBeNull();
  });
});
