import { TEXTS } from '../config/texts.js';
import { FADE_TARGETS } from '../config/cutscene.js';
import { hasActorId, hasPoint } from './cutsceneStepChecksController.js';
import { getPlayer, getActorByReference } from './levelController.js';
import { getCameraPose, getFollowPose, setCameraOverride, blendCameraPoses } from './cameraController.js';
import { showDialogue, hideDialogue, consumeAdvanceRequest } from './dialogueController.js';
import { getFadeOpacity, setFadeOpacity } from './fadeController.js';
import { getProgress, smoothStep, lerp } from './easingController.js';

function getStepSeconds(step) {
  return step.seconds ?? 0;
}

function hasTimedOut(step) {
  return step.seconds !== undefined && step.elapsed >= step.seconds;
}

function getTargetPose(step) {
  return { position: step.position, lookAt: step.lookAt };
}

function getSmoothProgress(step, delta) {
  step.elapsed += delta;
  return smoothStep(getProgress(step.elapsed, getStepSeconds(step)));
}

function isTransitionDone(step) {
  return getProgress(step.elapsed, getStepSeconds(step)) >= 1;
}

function releaseCamera() {
  setCameraOverride(null);
}

function startCameraTransition(step) {
  step.elapsed = 0;
  step.from = getCameraPose(getPlayer());
}

function updateFollowTransition(step, delta) {
  const ratio = getSmoothProgress(step, delta);
  if (isTransitionDone(step)) {
    releaseCamera();
    return true;
  }
  setCameraOverride(blendCameraPoses(step.from, getFollowPose(getPlayer()), ratio));
  return false;
}

function updateFade(step, delta) {
  const ratio = getSmoothProgress(step, delta);
  setFadeOpacity(lerp(step.fromOpacity, FADE_TARGETS[step.to], ratio));
  return isTransitionDone(step);
}

export const PRESENTATION_STEPS = {
  say: {
    isValid: (step) => hasActorId(step) && Object.hasOwn(TEXTS, step.textKey),
    start(step) {
      step.elapsed = 0;
      showDialogue(getActorByReference(step.actorId), step.textKey);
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
    finish: hideDialogue,
  },
  camera: {
    isValid: (step) => hasPoint(step.position ?? {}) && hasPoint(step.lookAt ?? {}),
    start: startCameraTransition,
    update(step, delta) {
      setCameraOverride(blendCameraPoses(step.from, getTargetPose(step), getSmoothProgress(step, delta)));
      return isTransitionDone(step);
    },
    finish() {},
  },
  cameraFollow: {
    start: startCameraTransition,
    update: updateFollowTransition,
    finish: releaseCamera,
  },
  fade: {
    isValid: (step) => Object.hasOwn(FADE_TARGETS, step.to),
    start(step) {
      step.elapsed = 0;
      step.fromOpacity = getFadeOpacity();
    },
    update: updateFade,
    finish: (step) => setFadeOpacity(FADE_TARGETS[step.to]),
  },
};
