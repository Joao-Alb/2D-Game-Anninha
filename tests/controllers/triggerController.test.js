import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  resetTriggers,
  takeFiredTrigger,
  isKnownTriggerType,
  isTriggerConditionWellFormed,
} from '../../src/controllers/triggerController.js';
import { startLevel, getPlayer, getActorById } from '../../src/controllers/levelController.js';
import { damageEnemy } from '../../src/controllers/enemyController.js';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';

const ROBOT_MAX_LIFE = ENEMY_TYPES.robot.maxLife;
const FRAME_SECONDS = 0.25;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const AREA = { minX: 10, maxX: 20, minZ: -5, maxZ: 5 };
const INSIDE_AREA = { x: 15, z: 0 };
const OUTSIDE_AREA = { x: 0, z: 0 };
const HALF = 0.5;

function buildTrigger(when, overrides = {}) {
  return { id: 'trigger1', when, cutscene: 'scene1', once: true, ...overrides };
}

function buildEnemy(id) {
  return { id, type: 'robot', x: 50, z: 0, facing: 0 };
}

function enterLevel(triggers) {
  startLevel({
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [buildEnemy('robo1'), buildEnemy('robo2')],
    triggers,
  });
  resetTriggers();
}

function movePlayerTo(point) {
  getPlayer().x = point.x;
  getPlayer().z = point.z;
}

function runSeconds(seconds) {
  let fired = null;
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames && fired === null; frame += 1) {
    fired = takeFiredTrigger(FRAME_SECONDS);
  }
  return fired;
}

describe('playerInArea trigger', () => {
  beforeEach(() => {
    enterLevel([buildTrigger({ type: 'playerInArea', area: AREA })]);
  });

  it('does not fire while the player is outside the area', () => {
    movePlayerTo(OUTSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('fires when the player is inside the area', () => {
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).toMatchObject({ id: 'trigger1', cutscene: 'scene1' });
  });

  it('fires exactly on the edge of the area', () => {
    movePlayerTo({ x: AREA.maxX, z: AREA.minZ });
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });

  it('does not fire when the player is only past one of the limits', () => {
    movePlayerTo({ x: AREA.maxX + 1, z: 0 });
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    movePlayerTo({ x: 15, z: AREA.maxZ + 1 });
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });
});

describe('enemyLifeBelow trigger', () => {
  beforeEach(() => {
    enterLevel([buildTrigger({ type: 'enemyLifeBelow', actorId: 'robo1', ratio: HALF })]);
  });

  it('does not fire while the enemy has full life', () => {
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('does not fire when the life is exactly at the ratio', () => {
    damageEnemy(getActorById('robo1'), ROBOT_MAX_LIFE * HALF);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('fires when the life drops below the ratio', () => {
    damageEnemy(getActorById('robo1'), ROBOT_MAX_LIFE * HALF + 1);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });

  it('ignores the life of other enemies', () => {
    damageEnemy(getActorById('robo2'), ROBOT_MAX_LIFE);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('accepts the actor definition id instead of the instance id', () => {
    enterLevel([buildTrigger({ type: 'enemyLifeBelow', actorId: 'robo', ratio: HALF })]);
    damageEnemy(getActorById('robo1'), ROBOT_MAX_LIFE);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });

  it('never fires for an actor that does not exist', () => {
    enterLevel([buildTrigger({ type: 'enemyLifeBelow', actorId: 'ghost', ratio: HALF })]);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });
});

describe('elapsedSeconds trigger', () => {
  beforeEach(() => {
    enterLevel([buildTrigger({ type: 'elapsedSeconds', seconds: 2 })]);
  });

  it('does not fire before the time has passed', () => {
    expect(runSeconds(1.5)).toBeNull();
  });

  it('fires once the time has passed', () => {
    expect(runSeconds(2)).not.toBeNull();
  });

  it('starts counting again from zero after resetTriggers', () => {
    runSeconds(1.5);
    resetTriggers();
    expect(runSeconds(1.5)).toBeNull();
  });
});

describe('enemiesDefeated trigger', () => {
  beforeEach(() => {
    enterLevel([buildTrigger({ type: 'enemiesDefeated', count: 2 })]);
  });

  it('does not fire before enough enemies are defeated', () => {
    damageEnemy(getActorById('robo1'), ROBOT_MAX_LIFE);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('fires when the count is reached', () => {
    damageEnemy(getActorById('robo1'), ROBOT_MAX_LIFE);
    damageEnemy(getActorById('robo2'), ROBOT_MAX_LIFE);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });
});

describe('firing rules', () => {
  it('fires only once by default', () => {
    enterLevel([buildTrigger({ type: 'playerInArea', area: AREA }, { once: undefined })]);
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    movePlayerTo(OUTSIDE_AREA);
    takeFiredTrigger(FRAME_SECONDS);
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('fires again after leaving and re-entering when it is not once', () => {
    enterLevel([buildTrigger({ type: 'playerInArea', area: AREA }, { once: false })]);
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    movePlayerTo(OUTSIDE_AREA);
    takeFiredTrigger(FRAME_SECONDS);
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });

  it('fires one trigger per call and the other one on the next call', () => {
    enterLevel([
      buildTrigger({ type: 'playerInArea', area: AREA }, { id: 'first', cutscene: 'sceneA' }),
      buildTrigger({ type: 'playerInArea', area: AREA }, { id: 'second', cutscene: 'sceneB' }),
    ]);
    movePlayerTo(INSIDE_AREA);
    expect(takeFiredTrigger(FRAME_SECONDS).id).toBe('first');
    expect(takeFiredTrigger(FRAME_SECONDS).id).toBe('second');
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });

  it('fires the triggers again after resetTriggers', () => {
    enterLevel([buildTrigger({ type: 'playerInArea', area: AREA })]);
    movePlayerTo(INSIDE_AREA);
    takeFiredTrigger(FRAME_SECONDS);
    resetTriggers();
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });

  it('works for a level without triggers', () => {
    enterLevel(undefined);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
  });
});

describe('invalid triggers', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('ignores a trigger with an unknown condition type and warns', () => {
    enterLevel([buildTrigger({ type: 'moonRises' })]);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it('ignores a trigger whose condition has missing data', () => {
    enterLevel([buildTrigger({ type: 'playerInArea' }), buildTrigger({ type: 'elapsedSeconds' })]);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(2);
  });

  it('ignores a trigger without condition or without cutscene', () => {
    enterLevel([buildTrigger(undefined), buildTrigger({ type: 'elapsedSeconds', seconds: 0 }, { cutscene: undefined })]);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(2);
  });

  it('ignores a trigger that is null or not an object without throwing', () => {
    enterLevel([null, 'trigger', 42, undefined]);
    expect(takeFiredTrigger(FRAME_SECONDS)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(4);
  });

  it('keeps the valid triggers next to the invalid ones', () => {
    enterLevel([buildTrigger({ type: 'moonRises' }), buildTrigger({ type: 'elapsedSeconds', seconds: 0 })]);
    expect(takeFiredTrigger(FRAME_SECONDS)).not.toBeNull();
  });
});

describe('trigger condition checks', () => {
  it('knows only the registered condition types', () => {
    expect(isKnownTriggerType('playerInArea')).toBe(true);
    expect(isKnownTriggerType('moonRises')).toBe(false);
    expect(isKnownTriggerType('toString')).toBe(false);
  });

  it('checks the data of each condition type', () => {
    expect(isTriggerConditionWellFormed({ type: 'playerInArea', area: AREA })).toBe(true);
    expect(isTriggerConditionWellFormed({ type: 'playerInArea', area: { minX: 0 } })).toBe(false);
    expect(isTriggerConditionWellFormed({ type: 'enemyLifeBelow', actorId: 'robo', ratio: HALF })).toBe(true);
    expect(isTriggerConditionWellFormed({ type: 'enemyLifeBelow', ratio: HALF })).toBe(false);
    expect(isTriggerConditionWellFormed({ type: 'elapsedSeconds', seconds: 'soon' })).toBe(false);
    expect(isTriggerConditionWellFormed({ type: 'enemiesDefeated', count: 1 })).toBe(true);
  });
});
