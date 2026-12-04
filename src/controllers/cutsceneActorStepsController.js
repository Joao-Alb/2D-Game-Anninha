import { DEFAULT_ANIMATION_SECONDS } from '../config/actorAnimation.js';
import { CUTSCENE_WALK_SPEED } from '../config/cutscene.js';
import { hasActorId, hasPosition } from './cutsceneStepChecksController.js';
import { getActorByReference } from './levelController.js';
import { getFacingToward } from './actorMovementController.js';
import { startActorAnimation, completeActorAnimation, isAnimationAvailable } from './actorAnimationController.js';

function getStepActor(step) {
  return getActorByReference(step.actorId);
}

function alwaysFinished() {
  return true;
}

function faceToward(actor, point) {
  const offsetX = point.x - actor.x;
  const offsetZ = point.z - actor.z;
  if (offsetX !== 0 || offsetZ !== 0) {
    actor.facing = getFacingToward(offsetX, offsetZ);
  }
}

function resolveFaceTarget(target) {
  if (typeof target === 'string') {
    return getActorByReference(target);
  }
  return target;
}

function applyFace(step) {
  faceToward(getStepActor(step), resolveFaceTarget(step.target));
}

function arriveAtDestination(actor, destination) {
  faceToward(actor, destination);
  actor.x = destination.x;
  actor.z = destination.z;
  actor.moving = false;
}

function walkTowardDestination(actor, step, delta) {
  const offsetX = step.to.x - actor.x;
  const offsetZ = step.to.z - actor.z;
  const distance = Math.hypot(offsetX, offsetZ);
  const stepLength = (step.speed ?? CUTSCENE_WALK_SPEED) * delta;
  if (distance <= stepLength) {
    arriveAtDestination(actor, step.to);
    return true;
  }
  actor.x += (offsetX / distance) * stepLength;
  actor.z += (offsetZ / distance) * stepLength;
  actor.facing = getFacingToward(offsetX, offsetZ);
  actor.moving = true;
  return false;
}

function getAnimationSeconds(step) {
  return step.seconds ?? DEFAULT_ANIMATION_SECONDS;
}

function applyTeleport(step) {
  const actor = getStepActor(step);
  actor.x = step.x;
  actor.z = step.z;
  if (step.facing !== undefined) {
    actor.facing = step.facing;
  }
}

function applyVisibility(step) {
  getStepActor(step).visible = step.visible;
}

function isMoveActorStepValid(step) {
  if (!hasActorId(step) || !hasPosition(step.to ?? {})) {
    return false;
  }
  return step.speed === undefined || step.speed > 0;
}

export const ACTOR_STEPS = {
  moveActor: {
    isValid: isMoveActorStepValid,
    start() {},
    update: (step, delta) => walkTowardDestination(getStepActor(step), step, delta),
    finish: (step) => arriveAtDestination(getStepActor(step), step.to),
  },
  face: {
    isValid: (step) => hasActorId(step) && step.target !== undefined,
    start: applyFace,
    update: alwaysFinished,
    finish: applyFace,
  },
  animate: {
    isValid: (step) => hasActorId(step) && typeof step.animation === 'string',
    isSupportedByActor: (step, actorDefinitionId) => isAnimationAvailable(actorDefinitionId, step.animation),
    start(step) {
      step.elapsed = 0;
      startActorAnimation(getStepActor(step), step.animation, getAnimationSeconds(step));
    },
    update(step, delta) {
      step.elapsed += delta;
      return step.elapsed >= getAnimationSeconds(step);
    },
    finish: (step) => completeActorAnimation(getStepActor(step), step.animation),
  },
  setVisible: {
    isValid: (step) => hasActorId(step) && typeof step.visible === 'boolean',
    start: applyVisibility,
    update: alwaysFinished,
    finish: applyVisibility,
  },
  teleport: {
    isValid: (step) => hasActorId(step) && hasPosition(step),
    start: applyTeleport,
    update: alwaysFinished,
    finish: applyTeleport,
  },
};
