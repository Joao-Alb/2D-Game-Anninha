import { describe, it, expect, beforeEach } from 'vitest';
import { getHudState } from '../../src/controllers/hudController.js';
import { startLevel, getActorById } from '../../src/controllers/levelController.js';
import { damagePlayer } from '../../src/controllers/playerController.js';
import { damageEnemy } from '../../src/controllers/enemyController.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const ROBOT = ENEMY_TYPES.robot;
const PLAYER_DAMAGE = 25;
const ENEMY_DAMAGE = 5;
const HUGE_DAMAGE = 100000;

function buildLevel() {
  return {
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [{ id: 'robo1', type: 'robot', x: 50, z: 0, facing: 0 }],
  };
}

describe('getHudState', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('shows the full player life and no enemy at the start', () => {
    expect(getHudState()).toEqual({ playerLifeRatio: 1, enemyNameKey: null, enemyLifeRatio: null });
  });

  it('shows the fraction of life the player has left', () => {
    damagePlayer(PLAYER_DAMAGE);
    expect(getHudState().playerLifeRatio).toBe((PLAYER_MAX_LIFE - PLAYER_DAMAGE) / PLAYER_MAX_LIFE);
  });

  it('does not show an enemy that is only idle', () => {
    expect(getHudState().enemyNameKey).toBeNull();
  });

  it('shows the engaged enemy name key and its life', () => {
    const robot = getActorById('robo1');
    robot.state = ENEMY_STATES.chasing;
    damageEnemy(robot, ENEMY_DAMAGE);
    expect(getHudState()).toEqual({
      playerLifeRatio: 1,
      enemyNameKey: ROBOT.nameKey,
      enemyLifeRatio: (ROBOT.maxLife - ENEMY_DAMAGE) / ROBOT.maxLife,
    });
  });

  it('hides the enemy again once it is defeated', () => {
    const robot = getActorById('robo1');
    robot.state = ENEMY_STATES.chasing;
    damageEnemy(robot, HUGE_DAMAGE);
    expect(getHudState().enemyNameKey).toBeNull();
    expect(getHudState().enemyLifeRatio).toBeNull();
  });

  it('does not show an invisible enemy', () => {
    const robot = getActorById('robo1');
    robot.state = ENEMY_STATES.chasing;
    robot.visible = false;
    expect(getHudState().enemyNameKey).toBeNull();
    expect(getHudState().enemyLifeRatio).toBeNull();
  });
});
