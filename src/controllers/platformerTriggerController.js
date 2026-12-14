import { getPlatformerLevel, getPlatformerPlayer, getPlatformerActorByReference } from './platformerLevelController.js';
import { getLifeRatio } from './damageController.js';

let triggerStates = [];

function isObject(value) {
  return typeof value === 'object' && value !== null;
}

function isInsideArea(point, area) {
  return point.x >= area.minX && point.x <= area.maxX;
}

function isActorLifeBelow(when) {
  const actor = getPlatformerActorByReference(when.actorId);
  return actor !== null && getLifeRatio(actor) < when.ratio;
}

const TRIGGER_CONDITIONS = {
  playerInArea: {
    isWellFormed: (when) => isObject(when.area) && Number.isFinite(when.area.minX) && Number.isFinite(when.area.maxX),
    isMet: (when) => isInsideArea(getPlatformerPlayer(), when.area),
  },
  enemyLifeBelow: {
    isWellFormed: (when) => typeof when.actorId === 'string' && Number.isFinite(when.ratio),
    isMet: isActorLifeBelow,
  },
};

export function isKnownPlatformerTriggerType(type) {
  return Object.hasOwn(TRIGGER_CONDITIONS, type);
}

export function isPlatformerTriggerConditionWellFormed(when) {
  return TRIGGER_CONDITIONS[when.type].isWellFormed(when);
}

function hasUsableCondition(when) {
  return isObject(when) && isKnownPlatformerTriggerType(when.type) && isPlatformerTriggerConditionWellFormed(when);
}

function isUsableTrigger(trigger) {
  const isUsable = isObject(trigger) && hasUsableCondition(trigger.when) && typeof trigger.cutscene === 'string';
  if (!isUsable) {
    console.warn(`Trigger "${trigger?.id}" ignored: invalid condition or cutscene`);
  }
  return isUsable;
}

export function resetPlatformerTriggers() {
  const triggers = getPlatformerLevel().triggers ?? [];
  triggerStates = triggers.filter(isUsableTrigger).map((trigger) => ({ trigger, armed: true, met: false }));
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

export function takeFiredPlatformerTrigger() {
  triggerStates.forEach(refreshState);
  const readyState = triggerStates.find((state) => state.met && state.armed);
  if (readyState === undefined) {
    return null;
  }
  readyState.armed = false;
  return readyState.trigger;
}
