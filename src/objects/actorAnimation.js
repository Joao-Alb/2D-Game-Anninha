import { ACTOR_POSES } from '../config/actors.js';
import {
  ACTOR_ANIMATIONS,
  ACTOR_CLIPS,
  LYING_TILT_X,
  WALK_BOB_HEIGHT,
  WALK_BOB_SPEED,
  WALK_SWAY_ANGLE,
  WALK_SWAY_SPEED,
  JUMP_HEIGHT,
  JUMP_STRETCH,
  SPIN_TURNS,
  SHAKE_CYCLES,
  SHAKE_DISTANCE,
  SHAKE_ANGLE,
  HOP_COUNT,
  HOP_HEIGHT,
} from '../config/actorAnimation.js';

const FULL_TURN = Math.PI * 2;
const FULL_TILT_RATIO = 1;

function getAnimationProgress(animation) {
  return Math.min(1, animation.elapsed / animation.duration);
}

function isAnimating(actorState, animationName) {
  return actorState.animation !== null && actorState.animation.name === animationName;
}

function applyLyingPose(visual, tiltRatio, lyingHeight) {
  visual.rotation.x = LYING_TILT_X * tiltRatio;
  visual.position.y += lyingHeight * tiltRatio;
}

function applyPose(visual, actorState, lyingHeight, clipNames) {
  if (clipNames.has(ACTOR_CLIPS.fall)) {
    return;
  }
  if (isAnimating(actorState, ACTOR_ANIMATIONS.fall)) {
    applyLyingPose(visual, getAnimationProgress(actorState.animation), lyingHeight);
    return;
  }
  if (actorState.pose === ACTOR_POSES.lying) {
    applyLyingPose(visual, FULL_TILT_RATIO, lyingHeight);
  }
}

function applyWalk(visual, actorState, clipNames) {
  if (!actorState.moving || clipNames.has(ACTOR_CLIPS.walk)) {
    return;
  }
  visual.position.y += Math.abs(Math.sin(actorState.walkTime * WALK_BOB_SPEED)) * WALK_BOB_HEIGHT;
  visual.rotation.z += Math.sin(actorState.walkTime * WALK_SWAY_SPEED) * WALK_SWAY_ANGLE;
}

function applyJump(visual, progress) {
  const arc = Math.sin(progress * Math.PI);
  visual.position.y += arc * JUMP_HEIGHT;
  visual.scale.y += arc * JUMP_STRETCH;
}

function applySpin(visual, progress) {
  visual.rotation.y += progress * SPIN_TURNS * FULL_TURN;
}

function applyShake(visual, progress) {
  const wobble = Math.sin(progress * SHAKE_CYCLES * FULL_TURN);
  visual.position.x += wobble * SHAKE_DISTANCE;
  visual.rotation.z += wobble * SHAKE_ANGLE;
}

function applyHop(visual, progress) {
  visual.position.y += Math.abs(Math.sin(progress * HOP_COUNT * Math.PI)) * HOP_HEIGHT;
}

const ANIMATION_APPLIERS = {
  [ACTOR_ANIMATIONS.jump]: applyJump,
  [ACTOR_ANIMATIONS.spin]: applySpin,
  [ACTOR_ANIMATIONS.shake]: applyShake,
  [ACTOR_ANIMATIONS.hop]: applyHop,
};

function applyAnimation(visual, actorState, clipNames) {
  const { animation } = actorState;
  if (animation === null || clipNames.has(animation.name)) {
    return;
  }
  ANIMATION_APPLIERS[animation.name]?.(visual, getAnimationProgress(animation));
}

export function applyActorAnimation(visual, actorState, lyingHeight, clipNames) {
  visual.position.set(0, 0, 0);
  visual.rotation.set(0, 0, 0);
  visual.scale.set(1, 1, 1);
  applyPose(visual, actorState, lyingHeight, clipNames);
  applyWalk(visual, actorState, clipNames);
  applyAnimation(visual, actorState, clipNames);
}
