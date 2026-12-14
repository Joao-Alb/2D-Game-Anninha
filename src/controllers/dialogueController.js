import { ACTOR_NAME_KEYS } from '../config/platformer/actors.js';

let currentDialogue = null;
let advanceRequested = false;

export function showDialogue(speaker, textKey) {
  currentDialogue = { speakerNameKey: ACTOR_NAME_KEYS[speaker.actorId], textKey };
  advanceRequested = false;
}

export function hideDialogue() {
  currentDialogue = null;
  advanceRequested = false;
}

export function getCurrentDialogue() {
  return currentDialogue;
}

export function advanceDialogue() {
  if (currentDialogue !== null) {
    advanceRequested = true;
  }
}

export function consumeAdvanceRequest() {
  const wasRequested = advanceRequested;
  advanceRequested = false;
  return wasRequested;
}
