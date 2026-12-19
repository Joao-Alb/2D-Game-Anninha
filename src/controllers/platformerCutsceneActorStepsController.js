import { DEFAULT_ANIMATION_SECONDS } from '../config/platformer/animation.js';
import { CUTSCENE_WALK_SPEED } from '../config/cutscene.js';
import { hasActorId, alwaysFinished } from './platformerStepChecksController.js';
import { getPlatformerActorByReference } from './platformerLevelController.js';
import {
  startPlatformerAnimation,
  isPlatformerAnimationAvailable,
  isPlatformerPoseAvailable,
} from './platformerAnimationController.js';
import { hasLifeBar, restoreLife } from './damageController.js';
import { isSlithering, placeSlitherOnGround, updateSlitherSegments } from './platformerSlitherController.js';

function getStepActor(step) {
  return getPlatformerActorByReference(step.actorId);
}

function faceToward(actor, targetX) {
  const direction = Math.sign(targetX - actor.x);
  if (direction !== 0) {
    actor.facing = direction;
  }
}

function resolveFaceTargetX(target) {
  if (typeof target === 'string') {
    return getPlatformerActorByReference(target).x;
  }
  return target.x;
}

function applyFace(step) {
  faceToward(getStepActor(step), resolveFaceTargetX(step.target));
}

function walkTowardDestination(actor, step, delta) {
  const destinationY = step.y ?? actor.y;
  const distance = Math.hypot(step.x - actor.x, destinationY - actor.y);
  const stepLength = (step.speed ?? CUTSCENE_WALK_SPEED) * delta;
  faceToward(actor, step.x);
  if (distance <= stepLength) {
    actor.x = step.x;
    actor.y = destinationY;
    actor.moving = false;
    return true;
  }
  const progress = stepLength / distance;
  actor.x += (step.x - actor.x) * progress;
  actor.y += (destinationY - actor.y) * progress;
  actor.moving = true;
  return false;
}

function moveActorTowardDestination(step, delta) {
  const actor = getStepActor(step);
  const arrived = walkTowardDestination(actor, step, delta);
  if (isSlithering(actor)) {
    updateSlitherSegments(actor, delta);
  }
  return arrived;
}

function applyTeleport(step) {
  const actor = getStepActor(step);
  actor.x = step.x;
  actor.y = step.y ?? actor.y;
  actor.velocityX = 0;
  actor.velocityY = 0;
  if (isSlithering(actor)) {
    placeSlitherOnGround(actor);
  }
}

function applyVisibility(step) {
  getStepActor(step).visible = step.visible;
}

function applyPose(step) {
  getStepActor(step).pose = step.pose;
}

function applyRestoreLife(step) {
  const actor = getPlatformerActorByReference(step.target);
  if (hasLifeBar(actor)) {
    restoreLife(actor);
  }
}

function getAnimationSeconds(step) {
  return step.seconds ?? DEFAULT_ANIMATION_SECONDS;
}

function isMoveActorStepValid(step) {
  if (!hasActorId(step) || !Number.isFinite(step.x)) {
    return false;
  }
  if (step.y !== undefined && !Number.isFinite(step.y)) {
    return false;
  }
  return step.speed === undefined || step.speed > 0;
}

function isFaceTargetValid(target) {
  return typeof target === 'string' || Number.isFinite(target?.x);
}

export const PLATFORMER_ACTOR_STEPS = {
  moveActor: {
    isValid: isMoveActorStepValid,
    start() {},
    update: moveActorTowardDestination,
  },
  face: {
    isValid: (step) => hasActorId(step) && isFaceTargetValid(step.target),
    start: applyFace,
    update: alwaysFinished,
  },
  animate: {
    isValid: (step) => hasActorId(step) && isPlatformerAnimationAvailable(step.animation),
    start(step) {
      step.elapsed = 0;
      startPlatformerAnimation(getStepActor(step), step.animation, getAnimationSeconds(step));
    },
    update(step, delta) {
      step.elapsed += delta;
      return step.elapsed >= getAnimationSeconds(step);
    },
  },
  setVisible: {
    isValid: (step) => hasActorId(step) && typeof step.visible === 'boolean',
    start: applyVisibility,
    update: alwaysFinished,
  },
  setPose: {
    isValid: (step) => hasActorId(step) && isPlatformerPoseAvailable(step.pose),
    start: applyPose,
    update: alwaysFinished,
  },
  restoreLife: {
    isValid: (step) => typeof step.target === 'string',
    start: applyRestoreLife,
    update: alwaysFinished,
  },
  teleport: {
    isValid: (step) => hasActorId(step) && Number.isFinite(step.x) && (step.y === undefined || Number.isFinite(step.y)),
    start: applyTeleport,
    update: alwaysFinished,
  },
};
