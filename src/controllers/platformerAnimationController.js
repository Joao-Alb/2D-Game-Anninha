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
  EMERGE_DEPTH_TILES,
  EMERGE_SHAKE_CYCLES,
  EMERGE_SHAKE_DISTANCE,
  NO_CLIP_BELOW_Y,
  DOWNED_OPACITY,
  DEFAULT_STEP_BOB_HEIGHT,
  PLATFORMER_POSES,
  POSE_TRANSITION_SECONDS,
  NORMAL_SCALE,
  SITTING_SCALE_X,
  SITTING_SCALE_Y,
} from '../config/platformer/animation.js';
import { PLATFORMER_ACTORS, DRAWN_ACTORS, WALK_FRAME_SECONDS, FACING_RIGHT } from '../config/platformer/actors.js';
import { PLATFORMER_ENEMY_TYPES } from '../config/platformer/enemyTypes.js';
import { getPlatformerActors } from './platformerLevelController.js';
import { getProgress, lerp, moveToward } from './easingController.js';

const FULL_TURN = Math.PI * 2;
const HALF_BLINK_COUNT = 2;
const DEFEAT_ANIMATIONS = [PLATFORMER_ANIMATIONS.fall, PLATFORMER_ANIMATIONS.collapse];
const INVISIBLE = 0;
const NO_STEP_BOB = 0;
const FULLY_VISIBLE = 1;

export function isPlatformerAnimationAvailable(animationName) {
  return Object.hasOwn(PLATFORMER_ANIMATIONS, animationName);
}

export function isPlatformerPoseAvailable(poseName) {
  return Object.hasOwn(PLATFORMER_POSES, poseName);
}

export function getPlatformerSpriteMirror(actor) {
  const artFacing = PLATFORMER_ACTORS[actor.actorId]?.artFacing ?? FACING_RIGHT;
  return actor.facing * artFacing;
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

export function isFloatingPlatformerActor(actor) {
  return DRAWN_ACTORS[actor.actorId]?.floating === true;
}

function updateWalkCycleTime(actor, delta) {
  if (actor.moving || isFloatingPlatformerActor(actor)) {
    actor.walkCycleTime += delta;
  }
}

export function getPlatformerStepLook(actor) {
  return PLATFORMER_ENEMY_TYPES[actor.type] ?? DRAWN_ACTORS[actor.actorId];
}

function updateStepFrame(actor) {
  const look = getPlatformerStepLook(actor);
  if (look?.stepSeconds === undefined) {
    return;
  }
  if (look.sittingFrame !== undefined && actor.poseAmount > 0) {
    actor.frameIndex = look.sittingFrame;
    return;
  }
  const stepFrameCount = look.stepFrameCount ?? look.spriteIds.length;
  actor.frameIndex = Math.floor(actor.walkCycleTime / look.stepSeconds) % stepFrameCount;
}

export function getPlatformerStepBob(actor) {
  const look = getPlatformerStepLook(actor);
  if (!actor.moving || look?.stepSeconds === undefined) {
    return NO_STEP_BOB;
  }
  const bobHeight = look.stepBobHeight ?? DEFAULT_STEP_BOB_HEIGHT;
  return Math.abs(Math.sin((actor.walkCycleTime * Math.PI) / look.stepSeconds)) * bobHeight;
}

function updatePose(actor, delta) {
  const targetAmount = PLATFORMER_POSES[actor.pose];
  actor.poseAmount = moveToward(actor.poseAmount, targetAmount, delta / POSE_TRANSITION_SECONDS);
  actor.scaleX = lerp(NORMAL_SCALE, SITTING_SCALE_X, actor.poseAmount);
  actor.scaleY = lerp(NORMAL_SCALE, SITTING_SCALE_Y, actor.poseAmount);
}

function clearVisualEffects(actor) {
  actor.offsetX = 0;
  actor.offsetY = 0;
  actor.rotation = 0;
  actor.opacity = FULLY_VISIBLE;
  actor.clipBelowY = NO_CLIP_BELOW_Y;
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

function applyEmerge(actor, progress) {
  actor.offsetY = -(1 - progress) * EMERGE_DEPTH_TILES;
  actor.offsetX = Math.sin(FULL_TURN * EMERGE_SHAKE_CYCLES * progress) * EMERGE_SHAKE_DISTANCE * (1 - progress);
  actor.clipBelowY = actor.y;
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
  [PLATFORMER_ANIMATIONS.emerge]: applyEmerge,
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
    updatePose(actor, delta);
    updateStepFrame(actor);
    startPendingAirJumpSpin(actor);
    updateAnimation(actor, delta);
  });
}
