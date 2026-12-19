import { ACTOR_NAME_KEYS } from '../config/platformer/actors.js';

const NARRATOR_NAME_KEY = null;

let currentDialogue = null;
let advanceRequested = false;

export function showDialogue(speaker, textKey, speakerNameKey = ACTOR_NAME_KEYS[speaker.actorId]) {
  currentDialogue = { speakerNameKey, textKey };
  advanceRequested = false;
}

export function showNarration(textKey) {
  currentDialogue = { speakerNameKey: NARRATOR_NAME_KEY, textKey };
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
