import { getActorByReference } from './levelController.js';
import { ACTOR_STEPS } from './cutsceneActorSteps.js';
import { PRESENTATION_STEPS } from './cutscenePresentationSteps.js';

const TIMED_STEP = {
  isValid: (step) => Number.isFinite(step.seconds),
  start(step) {
    step.elapsed = 0;
  },
  update(step, delta) {
    step.elapsed += delta;
    return step.elapsed >= step.seconds;
  },
  finish() {},
};

const PARALLEL_STEP = {
  isValid: (step) => Array.isArray(step.steps),
  start: (step) => step.steps.forEach(startStep),
  update(step, delta) {
    step.steps.forEach((child) => {
      child.finished = child.finished || updateStep(child, delta);
    });
    return step.steps.every((child) => child.finished);
  },
  finish: (step) => step.steps.forEach(finishStep),
};

const STEP_HANDLERS = {
  ...ACTOR_STEPS,
  ...PRESENTATION_STEPS,
  wait: TIMED_STEP,
  parallel: PARALLEL_STEP,
};

export function startStep(step) {
  STEP_HANDLERS[step.type].start(step);
}

export function updateStep(step, delta) {
  return STEP_HANDLERS[step.type].update(step, delta);
}

export function finishStep(step) {
  STEP_HANDLERS[step.type].finish(step);
}

function getReferencedActors(step) {
  const references = [step.actorId, step.target].filter((reference) => typeof reference === 'string');
  return references.map(getActorByReference);
}

function isPlayableStep(step) {
  const handler = STEP_HANDLERS[step.type];
  if (!handler) {
    console.warn(`Cutscene step skipped: unknown type "${step.type}"`);
    return false;
  }
  if (getReferencedActors(step).includes(null) || handler.isValid?.(step) === false) {
    console.warn(`Cutscene step skipped: invalid "${step.type}" step`, step);
    return false;
  }
  return true;
}

function buildRuntimeStep(step) {
  const runtimeStep = { ...step, finished: false };
  if (step.steps) {
    runtimeStep.steps = buildRuntimeSteps(step.steps);
  }
  return runtimeStep;
}

export function buildRuntimeSteps(steps) {
  return steps.filter(isPlayableStep).map(buildRuntimeStep);
}
