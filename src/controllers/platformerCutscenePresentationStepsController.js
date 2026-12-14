import { TEXTS } from '../config/texts.js';
import { FADE_TARGETS } from '../config/cutscene.js';
import { hasActorId } from './platformerStepChecksController.js';
import { getPlatformerActorByReference } from './platformerLevelController.js';
import {
  getPlatformerCameraX,
  getFollowCameraX,
  setPlatformerCameraOverride,
} from './platformerCameraController.js';
import { showDialogue, hideDialogue, consumeAdvanceRequest } from './dialogueController.js';
import { getFadeOpacity, setFadeOpacity } from './fadeController.js';
import { getProgress, smoothStep, lerp } from './easingController.js';

function getStepSeconds(step) {
  return step.seconds ?? 0;
}

function hasTimedOut(step) {
  return step.seconds !== undefined && step.elapsed >= step.seconds;
}

function getSmoothProgress(step, delta) {
  step.elapsed += delta;
  return smoothStep(getProgress(step.elapsed, getStepSeconds(step)));
}

function isTransitionDone(step) {
  return getProgress(step.elapsed, getStepSeconds(step)) >= 1;
}

function startCameraTransition(step) {
  step.elapsed = 0;
  step.fromX = getPlatformerCameraX();
}

function updateCameraPan(step, delta) {
  setPlatformerCameraOverride(lerp(step.fromX, step.x, getSmoothProgress(step, delta)));
  return isTransitionDone(step);
}

function updateCameraFollow(step, delta) {
  const ratio = getSmoothProgress(step, delta);
  if (isTransitionDone(step)) {
    setPlatformerCameraOverride(null);
    return true;
  }
  setPlatformerCameraOverride(lerp(step.fromX, getFollowCameraX(), ratio));
  return false;
}

function updateFade(step, delta) {
  const ratio = getSmoothProgress(step, delta);
  setFadeOpacity(lerp(step.fromOpacity, FADE_TARGETS[step.to], ratio));
  return isTransitionDone(step);
}

export const PLATFORMER_PRESENTATION_STEPS = {
  say: {
    isValid: (step) => hasActorId(step) && Object.hasOwn(TEXTS, step.textKey),
    start(step) {
      step.elapsed = 0;
      showDialogue(getPlatformerActorByReference(step.actorId), step.textKey);
    },
    update(step, delta) {
      step.elapsed += delta;
      const wasAdvanced = consumeAdvanceRequest();
      if (!wasAdvanced && !hasTimedOut(step)) {
        return false;
      }
      hideDialogue();
      return true;
    },
  },
  cameraPan: {
    isValid: (step) => Number.isFinite(step.x),
    start: startCameraTransition,
    update: updateCameraPan,
  },
  cameraFollow: {
    start: startCameraTransition,
    update: updateCameraFollow,
  },
  fade: {
    isValid: (step) => Object.hasOwn(FADE_TARGETS, step.to),
    start(step) {
      step.elapsed = 0;
      step.fromOpacity = getFadeOpacity();
    },
    update: updateFade,
  },
};
