import {
  PLATFORMER_ANIMATIONS,
  AIR_JUMP_SPIN_ANIMATION,
  AIR_JUMP_SPIN_SECONDS,
  HOP_COUNT,
  HOP_HEIGHT,
  SHAKE_CYCLES,
  SHAKE_DISTANCE,
  FALL_BLINKS,
  FALL_SINK_DISTANCE,
  COLLAPSE_ANGLE,
  COLLAPSE_BLINK_START,
  DOWNED_OPACITY,
  DEFAULT_STEP_BOB_HEIGHT,
} from '../config/platformer/animation.js';
import { PLATFORMER_ACTORS, WALK_FRAME_SECONDS } from '../config/platformer/actors.js';
import { PLATFORMER_ENEMY_TYPES } from '../config/platformer/enemyTypes.js';
import { getPlatformerActors } from './platformerLevelController.js';
import { getProgress } from './easingController.js';

const FULL_TURN = Math.PI * 2;
const HALF_BLINK_COUNT = 2;
const DEFEAT_ANIMATIONS = [PLATFORMER_ANIMATIONS.fall, PLATFORMER_ANIMATIONS.collapse];
const INVISIBLE = 0;
const NO_STEP_BOB = 0;
const FULLY_VISIBLE = 1;

export function isPlatformerAnimationAvailable(animationName) {
  return Object.hasOwn(PLATFORMER_ANIMATIONS, animationName);
}

export function startPlatformerAnimation(actor, name, seconds) {
  actor.animation = { name, elapsed: 0, seconds };
}

function getFrameKey(actor) {
  if (!actor.onGround) {
    return 'jump';
  }
  if (actor.moving) {
    return 'walk';
  }
  return 'idle';
}

function updateFrame(actor, delta) {
  const definition = PLATFORMER_ACTORS[actor.actorId];
  if (definition === undefined) {
    return;
  }
  actor.walkTime = actor.moving ? actor.walkTime + delta : 0;
  const frames = definition.frames[getFrameKey(actor)];
  actor.frameIndex = frames[Math.floor(actor.walkTime / WALK_FRAME_SECONDS) % frames.length];
}

function updateWalkCycleTime(actor, delta) {
  if (actor.moving) {
    actor.walkCycleTime += delta;
  }
}

function updateStepFrame(actor) {
  const enemyType = PLATFORMER_ENEMY_TYPES[actor.type];
  if (enemyType?.stepSeconds === undefined) {
    return;
  }
  actor.frameIndex = Math.floor(actor.walkCycleTime / enemyType.stepSeconds) % enemyType.spriteIds.length;
}

export function getPlatformerStepBob(actor) {
  const enemyType = PLATFORMER_ENEMY_TYPES[actor.type];
  if (!actor.moving || enemyType?.stepSeconds === undefined) {
    return NO_STEP_BOB;
  }
  const bobHeight = enemyType.stepBobHeight ?? DEFAULT_STEP_BOB_HEIGHT;
  return Math.abs(Math.sin((actor.walkCycleTime * Math.PI) / enemyType.stepSeconds)) * bobHeight;
}

function clearVisualEffects(actor) {
  actor.offsetX = 0;
  actor.offsetY = 0;
  actor.rotation = 0;
  actor.opacity = FULLY_VISIBLE;
}

function applyHop(actor, progress) {
  actor.offsetY = Math.abs(Math.sin(Math.PI * HOP_COUNT * progress)) * HOP_HEIGHT;
}

function applyShake(actor, progress) {
  actor.offsetX = Math.sin(FULL_TURN * SHAKE_CYCLES * progress) * SHAKE_DISTANCE * (1 - progress);
}

function getBlinkOpacity(progress) {
  const blinkOn = Math.floor(progress * FALL_BLINKS * HALF_BLINK_COUNT) % HALF_BLINK_COUNT === 0;
  return blinkOn ? FULLY_VISIBLE : DOWNED_OPACITY;
}

function applyFall(actor, progress) {
  actor.opacity = getBlinkOpacity(progress);
  actor.offsetY = -progress * FALL_SINK_DISTANCE;
}

function applyCollapse(actor, progress) {
  actor.rotation = actor.facing * COLLAPSE_ANGLE * progress * progress;
  actor.opacity = progress < COLLAPSE_BLINK_START ? FULLY_VISIBLE : getBlinkOpacity(progress);
}

function applyAirJumpSpin(actor, progress) {
  actor.rotation = -actor.facing * progress * FULL_TURN;
}

const ANIMATION_EFFECTS = {
  [AIR_JUMP_SPIN_ANIMATION]: applyAirJumpSpin,
  [PLATFORMER_ANIMATIONS.hop]: applyHop,
  [PLATFORMER_ANIMATIONS.shake]: applyShake,
  [PLATFORMER_ANIMATIONS.fall]: applyFall,
  [PLATFORMER_ANIMATIONS.collapse]: applyCollapse,
};

function startPendingAirJumpSpin(actor) {
  if (!actor.airJumpEffectPending) {
    return;
  }
  actor.airJumpEffectPending = false;
  startPlatformerAnimation(actor, AIR_JUMP_SPIN_ANIMATION, AIR_JUMP_SPIN_SECONDS);
}

function finishAnimation(actor) {
  const wasDefeatAnimation = DEFEAT_ANIMATIONS.includes(actor.animation.name);
  actor.animation = null;
  clearVisualEffects(actor);
  if (wasDefeatAnimation) {
    actor.opacity = INVISIBLE;
  }
}

function updateAnimation(actor, delta) {
  if (actor.animation === null) {
    return;
  }
  actor.animation.elapsed += delta;
  const progress = getProgress(actor.animation.elapsed, actor.animation.seconds);
  if (progress >= 1) {
    finishAnimation(actor);
    return;
  }
  ANIMATION_EFFECTS[actor.animation.name](actor, progress);
}

export function updatePlatformerAnimations(delta) {
  getPlatformerActors().forEach((actor) => {
    updateFrame(actor, delta);
    updateWalkCycleTime(actor, delta);
    updateStepFrame(actor);
    startPendingAirJumpSpin(actor);
    updateAnimation(actor, delta);
  });
}
