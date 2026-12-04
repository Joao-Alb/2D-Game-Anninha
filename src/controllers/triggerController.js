import { getLevelTriggers, getPlayer, getActorByReference } from './levelController.js';
import { getEnemies } from './enemyController.js';
import { getLifeRatio, isAlive } from './damageController.js';

let triggerStates = [];
let playingSeconds = 0;

function isInsideArea(point, area) {
  return point.x >= area.minX && point.x <= area.maxX && point.z >= area.minZ && point.z <= area.maxZ;
}

function isObject(value) {
  return typeof value === 'object' && value !== null;
}

function isAreaWellFormed(area) {
  if (!isObject(area)) {
    return false;
  }
  return [area.minX, area.maxX, area.minZ, area.maxZ].every(Number.isFinite);
}

function isActorLifeBelow(when) {
  const actor = getActorByReference(when.actorId);
  return actor !== null && getLifeRatio(actor) < when.ratio;
}

function countDefeatedEnemies() {
  return getEnemies().filter((enemy) => !isAlive(enemy)).length;
}

const TRIGGER_CONDITIONS = {
  playerInArea: {
    isWellFormed: (when) => isAreaWellFormed(when.area),
    isMet: (when) => isInsideArea(getPlayer(), when.area),
  },
  enemyLifeBelow: {
    isWellFormed: (when) => typeof when.actorId === 'string' && Number.isFinite(when.ratio),
    isMet: isActorLifeBelow,
  },
  elapsedSeconds: {
    isWellFormed: (when) => Number.isFinite(when.seconds),
    isMet: (when) => playingSeconds >= when.seconds,
  },
  enemiesDefeated: {
    isWellFormed: (when) => Number.isFinite(when.count),
    isMet: (when) => countDefeatedEnemies() >= when.count,
  },
};

export function isKnownTriggerType(type) {
  return Object.hasOwn(TRIGGER_CONDITIONS, type);
}

export function isTriggerConditionWellFormed(when) {
  return TRIGGER_CONDITIONS[when.type].isWellFormed(when);
}

function hasUsableCondition(when) {
  return isObject(when) && isKnownTriggerType(when.type) && isTriggerConditionWellFormed(when);
}

function isUsableTrigger(trigger) {
  const isUsable = isObject(trigger) && hasUsableCondition(trigger.when) && typeof trigger.cutscene === 'string';
  if (!isUsable) {
    console.warn(`Trigger "${trigger?.id}" ignored: invalid condition or cutscene`);
  }
  return isUsable;
}

function buildTriggerState(trigger) {
  return { trigger, armed: true, met: false };
}

export function resetTriggers() {
  playingSeconds = 0;
  triggerStates = getLevelTriggers().filter(isUsableTrigger).map(buildTriggerState);
}

function firesOnlyOnce(trigger) {
  return trigger.once !== false;
}

function refreshState(state) {
  const { when } = state.trigger;
  state.met = TRIGGER_CONDITIONS[when.type].isMet(when);
  if (!state.met && !firesOnlyOnce(state.trigger)) {
    state.armed = true;
  }
}

function isReadyToFire(state) {
  return state.met && state.armed;
}

export function takeFiredTrigger(delta) {
  playingSeconds += delta;
  triggerStates.forEach(refreshState);
  const readyState = triggerStates.find(isReadyToFire);
  if (readyState === undefined) {
    return null;
  }
  readyState.armed = false;
  return readyState.trigger;
}
