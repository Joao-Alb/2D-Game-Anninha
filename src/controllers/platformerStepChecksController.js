import { TEXTS } from '../config/texts.js';

export function hasActorId(step) {
  return typeof step.actorId === 'string';
}

function isKnownTextKey(key) {
  return typeof key === 'string' && Object.hasOwn(TEXTS, key);
}

export function hasTextKey(step) {
  return isKnownTextKey(step.textKey);
}

export function hasValidSpeakerNameKey(step) {
  if (step.speakerNameKey === undefined) {
    return true;
  }
  return isKnownTextKey(step.speakerNameKey);
}

export function alwaysFinished() {
  return true;
}
