import { FADE_TARGETS } from '../config/cutscene.js';
import { hasActorId, hasTextKey, hasValidSpeakerNameKey, alwaysFinished } from './platformerStepChecksController.js';
import { getPlatformerActorByReference } from './platformerLevelController.js';
import {
  getPlatformerCameraX,
  getFollowCameraX,
  setPlatformerCameraOverride,
} from './platformerCameraController.js';
import { showDialogue, showNarration, hideDialogue, consumeAdvanceRequest } from './dialogueController.js';
import { getFadeOpacity, setFadeOpacity } from './fadeController.js';
import { getProgress, smoothStep, lerp } from './easingController.js';
import { spawnPlatformerBurst, isPlatformerParticleEffectAvailable } from './platformerParticleController.js';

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

function updateDialogueStep(step, delta) {
  step.elapsed += delta;
  const wasAdvanced = consumeAdvanceRequest();
  if (!wasAdvanced && !hasTimedOut(step)) {
    return false;
  }
  hideDialogue();
  return true;
}

function isBurstStepValid(step) {
  const hasPosition = Number.isFinite(step.x) && Number.isFinite(step.y);
  return hasPosition && Number.isInteger(step.count) && step.count > 0 && isPlatformerParticleEffectAvailable(step.effect);
}

export const PLATFORMER_PRESENTATION_STEPS = {
  say: {
    isValid: (step) => hasActorId(step) && hasTextKey(step) && hasValidSpeakerNameKey(step),
    start(step) {
      step.elapsed = 0;
      showDialogue(getPlatformerActorByReference(step.actorId), step.textKey, step.speakerNameKey);
    },
    update: updateDialogueStep,
  },
  narrate: {
    isValid: hasTextKey,
    start(step) {
      step.elapsed = 0;
      showNarration(step.textKey);
    },
    update: updateDialogueStep,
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
  burst: {
    isValid: isBurstStepValid,
    start: spawnPlatformerBurst,
    update: alwaysFinished,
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
