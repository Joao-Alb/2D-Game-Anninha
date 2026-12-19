import { TEXTS } from '../config/texts.js';

export function hasActorId(step) {
  return typeof step.actorId === 'string';
}

export function hasTextKey(step) {
  return typeof step.textKey === 'string' && Object.hasOwn(TEXTS, step.textKey);
}

export function alwaysFinished() {
  return true;
}
