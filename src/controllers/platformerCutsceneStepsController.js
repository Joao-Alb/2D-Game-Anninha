import { getPlatformerActorByReference } from './platformerLevelController.js';
import { PLATFORMER_ACTOR_STEPS } from './platformerCutsceneActorStepsController.js';
import { PLATFORMER_PRESENTATION_STEPS } from './platformerCutscenePresentationStepsController.js';

const TIMED_STEP = {
  isValid: (step) => Number.isFinite(step.seconds),
  start(step) {
    step.elapsed = 0;
  },
  update(step, delta) {
    step.elapsed += delta;
    return step.elapsed >= step.seconds;
  },
};

const PARALLEL_STEP = {
  isValid: (step) => Array.isArray(step.steps),
  start: (step) => step.steps.forEach(startPlatformerStep),
  update(step, delta) {
    step.steps.forEach((child) => {
      if (!child.finished) {
        child.finished = updatePlatformerStep(child, delta);
      }
    });
    return step.steps.every((child) => child.finished);
  },
};

const STEP_HANDLERS = {
  ...PLATFORMER_ACTOR_STEPS,
  ...PLATFORMER_PRESENTATION_STEPS,
  wait: TIMED_STEP,
  parallel: PARALLEL_STEP,
};

export function startPlatformerStep(step) {
  STEP_HANDLERS[step.type].start(step);
}

export function updatePlatformerStep(step, delta) {
  return STEP_HANDLERS[step.type].update(step, delta);
}

export function isKnownPlatformerStepType(type) {
  return Object.hasOwn(STEP_HANDLERS, type);
}

export function isPlatformerStepWellFormed(step) {
  const handler = STEP_HANDLERS[step.type];
  if (handler.isValid === undefined) {
    return true;
  }
  return handler.isValid(step);
}

export function getPlatformerStepActorReferences(step) {
  return [step.actorId, step.target].filter((reference) => typeof reference === 'string');
}

function referencesMissingActor(step) {
  return getPlatformerStepActorReferences(step).some((reference) => getPlatformerActorByReference(reference) === null);
}

function isPlayableStep(step) {
  if (!isKnownPlatformerStepType(step.type)) {
    console.warn(`Cutscene step skipped: unknown type "${step.type}"`);
    return false;
  }
  if (referencesMissingActor(step) || !isPlatformerStepWellFormed(step)) {
    console.warn(`Cutscene step skipped: invalid "${step.type}" step`, step);
    return false;
  }
  return true;
}

function buildRuntimeStep(step) {
  const runtimeStep = { ...step, finished: false };
  if (step.steps) {
    runtimeStep.steps = buildPlatformerRuntimeSteps(step.steps);
  }
  return runtimeStep;
}

export function buildPlatformerRuntimeSteps(steps) {
  return steps.filter(isPlayableStep).map(buildRuntimeStep);
}
