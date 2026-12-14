import { CUTSCENE_CONTROLS } from '../config/cutscene.js';
import { MOUSE_BUTTON_CODES } from '../config/controls.js';
import { setInputEnabled } from './inputController.js';
import { setPlatformerCameraOverride } from './platformerCameraController.js';
import { advanceDialogue, hideDialogue } from './dialogueController.js';
import { resetFade } from './fadeController.js';
import { buildPlatformerRuntimeSteps, startPlatformerStep, updatePlatformerStep } from './platformerCutsceneStepsController.js';

const NO_TIME_LEFT = 0;

let pendingSteps = [];
let currentStep = null;
let playing = false;

export function isPlatformerCutscenePlaying() {
  return playing;
}

function endCutscene() {
  playing = false;
  pendingSteps = [];
  currentStep = null;
  hideDialogue();
  setPlatformerCameraOverride(null);
  setInputEnabled(true);
}

export function resetPlatformerCutscene() {
  playing = false;
  pendingSteps = [];
  currentStep = null;
  hideDialogue();
  resetFade();
}

export function playPlatformerCutscene(steps) {
  if (playing) {
    endCutscene();
  }
  pendingSteps = buildPlatformerRuntimeSteps(steps);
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
  startPlatformerStep(currentStep);
  return true;
}

export function updatePlatformerCutscene(delta) {
  let timeLeftInFrame = delta;
  while (playing) {
    if (currentStep === null && !startNextStep()) {
      return;
    }
    if (!updatePlatformerStep(currentStep, timeLeftInFrame)) {
      return;
    }
    currentStep = null;
    timeLeftInFrame = NO_TIME_LEFT;
  }
}

export function handlePlatformerCutsceneKey(code, isRepeat) {
  if (!playing || isRepeat) {
    return;
  }
  if (CUTSCENE_CONTROLS.advance.includes(code)) {
    advanceDialogue();
  }
}

export function handlePlatformerCutsceneMouse(button) {
  handlePlatformerCutsceneKey(MOUSE_BUTTON_CODES[button], false);
}
