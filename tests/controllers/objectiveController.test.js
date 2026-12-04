import { describe, it, expect, beforeEach } from 'vitest';
import { isLevelWon, isLevelLost } from '../../src/controllers/objectiveController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { damageEnemy } from '../../src/controllers/enemyController.js';
import { damagePlayer } from '../../src/controllers/playerController.js';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const ROBOT_LIFE = ENEMY_TYPES.robot.maxLife;

function buildEnemy(id) {
  return { id, type: 'robot', x: 0, z: 0, facing: 0 };
}

function buildLevel(overrides = {}) {
  return {
    objective: { type: 'defeatAllEnemies' },
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [buildEnemy('robo1'), buildEnemy('robo2')],
    ...overrides,
  };
}

describe('isLevelWon with the defeatAllEnemies objective', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('is not won while every enemy is alive', () => {
    expect(isLevelWon()).toBe(false);
  });

  it('is not won while some enemy is still alive', () => {
    damageEnemy(getActorById('robo1'), ROBOT_LIFE);
    expect(isLevelWon()).toBe(false);
  });

  it('is won when no enemy is alive', () => {
    damageEnemy(getActorById('robo1'), ROBOT_LIFE);
    damageEnemy(getActorById('robo2'), ROBOT_LIFE);
    expect(isLevelWon()).toBe(true);
  });

  it('is won in a level that has no enemies', () => {
    startLevel(buildLevel({ enemies: [] }));
    expect(isLevelWon()).toBe(true);
  });
});

describe('isLevelWon with invisible enemies', () => {
  function buildInvisibleEnemy(id) {
    return { ...buildEnemy(id), visible: false };
  }

  it('does not win while an invisible enemy is still alive', () => {
    startLevel(buildLevel({ enemies: [buildEnemy('robo1'), buildInvisibleEnemy('robo2')] }));
    damageEnemy(getActorById('robo1'), ROBOT_LIFE);
    expect(isLevelWon()).toBe(false);
  });

  it('does not win a level whose only enemy has not appeared yet', () => {
    startLevel(buildLevel({ enemies: [buildInvisibleEnemy('robo1')] }));
    expect(isLevelWon()).toBe(false);
  });

  it('cannot be won by damaging an invisible enemy', () => {
    startLevel(buildLevel({ enemies: [buildInvisibleEnemy('robo1')] }));
    damageEnemy(getActorById('robo1'), ROBOT_LIFE);
    expect(isLevelWon()).toBe(false);
  });

  it('wins after the enemy appears and is defeated', () => {
    startLevel(buildLevel({ enemies: [buildInvisibleEnemy('robo1')] }));
    getActorById('robo1').visible = true;
    damageEnemy(getActorById('robo1'), ROBOT_LIFE);
    expect(isLevelWon()).toBe(true);
  });
});

describe('isLevelWon with other objectives', () => {
  it('never wins an unknown objective type', () => {
    startLevel(buildLevel({ objective: { type: 'danceUntilDawn' }, enemies: [] }));
    expect(isLevelWon()).toBe(false);
  });

  it('never wins a level without objective', () => {
    startLevel(buildLevel({ objective: undefined, enemies: [] }));
    expect(isLevelWon()).toBe(false);
  });
});

describe('isLevelLost', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('is not lost while the player has life', () => {
    expect(isLevelLost()).toBe(false);
  });

  it('is not lost when the player is only hurt', () => {
    damagePlayer(PLAYER_MAX_LIFE - 1);
    expect(isLevelLost()).toBe(false);
  });

  it('is lost when the player life reaches zero', () => {
    damagePlayer(PLAYER_MAX_LIFE);
    expect(getPlayer().life).toBe(0);
    expect(isLevelLost()).toBe(true);
  });
});
