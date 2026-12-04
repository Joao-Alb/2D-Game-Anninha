import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  startLevel,
  getActors,
  getActorById,
  getPlayer,
  getLevelActorIds,
  getActorIdsOfLevel,
} from '../../src/controllers/levelController.js';
import { ACTORS, ACTOR_ROLES, PLAYER_ID } from '../../src/config/actors.js';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';

const KNOWN_ENEMY_TYPE = 'robot';
const UNKNOWN_ENEMY_TYPE = 'ghost';
const MOVED_X = 99;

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
      { id: PLAYER_ID, actorId: 'ela', role: ACTOR_ROLES.player, x: 1, z: 2, facing: 3, moving: false },
      { id: 'eu1', actorId: 'eu', role: ACTOR_ROLES.companion, x: 4, z: 5, facing: 6, moving: false },
      { id: 'robo1', actorId: ENEMY_TYPES[KNOWN_ENEMY_TYPE].actorId, role: ACTOR_ROLES.enemy, x: 7, z: 8, facing: 9, moving: false },
    ]);
  });

  it('finds an actor by its instance id', () => {
    startLevel(buildLevel());
    expect(getActorById('robo1').x).toBe(7);
  });

  it('returns null when the instance id does not exist', () => {
    startLevel(buildLevel());
    expect(getActorById('nobody')).toBeNull();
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
