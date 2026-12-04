import { CUTSCENE_CONTROLS } from '../config/cutscene.js';
import { MOUSE_BUTTON_CODES } from '../config/controls.js';
import { setInputEnabled } from './inputController.js';
import { setCameraOverride } from './cameraController.js';
import { advanceDialogue, hideDialogue } from './dialogueController.js';
import { resetFade } from './fadeController.js';
import { buildRuntimeSteps, startStep, updateStep, finishStep } from './cutsceneSteps.js';

export { advanceDialogue, getCurrentDialogue } from './dialogueController.js';
export { getFadeOpacity } from './fadeController.js';

const NO_TIME_LEFT = 0;

let pendingSteps = [];
let currentStep = null;
let playing = false;

export function isCutscenePlaying() {
  return playing;
}

function endCutscene() {
  playing = false;
  pendingSteps = [];
  currentStep = null;
  hideDialogue();
  setCameraOverride(null);
  setInputEnabled(true);
}

export function resetCutscene() {
  playing = false;
  pendingSteps = [];
  currentStep = null;
  hideDialogue();
  resetFade();
}

export function playCutscene(steps) {
  if (playing) {
    endCutscene();
  }
  pendingSteps = buildRuntimeSteps(steps);
  if (pendingSteps.length === 0) {
    return;
  }
  playing = true;
  setInputEnabled(false);
}

function startNextStep() {
  if (pendingSteps.length === 0) {
    endCutscene();
    return false;
  }
  currentStep = pendingSteps.shift();
  startStep(currentStep);
  return true;
}

export function updateCutscene(delta) {
  let timeLeftInFrame = delta;
  while (playing) {
    if (currentStep === null && !startNextStep()) {
      return;
    }
    if (!updateStep(currentStep, timeLeftInFrame)) {
      return;
    }
    currentStep = null;
    timeLeftInFrame = NO_TIME_LEFT;
  }
}

export function skipCutscene() {
  if (!playing) {
    return;
  }
  if (currentStep !== null) {
    finishStep(currentStep);
  }
  pendingSteps.forEach(finishStep);
  endCutscene();
}

export function handleCutsceneKey(code, isRepeat) {
  if (!playing || isRepeat) {
    return;
  }
  if (CUTSCENE_CONTROLS.advance.includes(code)) {
    advanceDialogue();
  }
  if (CUTSCENE_CONTROLS.skip.includes(code)) {
    skipCutscene();
  }
}

export function handleCutsceneMouse(button) {
  handleCutsceneKey(MOUSE_BUTTON_CODES[button], false);
}
