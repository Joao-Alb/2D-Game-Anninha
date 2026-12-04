import { ACTORS, ACTOR_POSES } from '../config/actors.js';
import { ACTOR_ANIMATIONS, ACTOR_CLIPS, ATTACK_ANIMATION_SECONDS } from '../config/actorAnimation.js';
import { getActors } from './levelController.js';

const NO_CLIPS = {};

function getActorClips(actorDefinitionId) {
  return ACTORS[actorDefinitionId]?.clips ?? NO_CLIPS;
}

export function isAnimationAvailable(actorDefinitionId, animationName) {
  return Object.hasOwn(ACTOR_ANIMATIONS, animationName) || Object.hasOwn(getActorClips(actorDefinitionId), animationName);
}

export function getAvailableAnimations(actorDefinitionId) {
  return [...Object.keys(ACTOR_ANIMATIONS), ...Object.keys(getActorClips(actorDefinitionId))];
}

export function completeActorAnimation(actor, animationName) {
  if (animationName === ACTOR_ANIMATIONS.fall) {
    actor.pose = ACTOR_POSES.lying;
  }
  actor.animation = null;
}

function isFallingWhileLying(actor, animationName) {
  return animationName === ACTOR_ANIMATIONS.fall && actor.pose === ACTOR_POSES.lying;
}

function isFalling(actor) {
  return actor.animation?.name === ACTOR_ANIMATIONS.fall;
}

function finishRunningFall(actor) {
  if (isFalling(actor)) {
    completeActorAnimation(actor, ACTOR_ANIMATIONS.fall);
  }
}

export function startActorAnimation(actor, animationName, duration) {
  if (isFallingWhileLying(actor, animationName)) {
    return;
  }
  if (animationName !== ACTOR_ANIMATIONS.fall) {
    finishRunningFall(actor);
  }
  if (duration <= 0) {
    completeActorAnimation(actor, animationName);
    return;
  }
  actor.animation = { name: animationName, elapsed: 0, duration };
}

export function startAttackAnimation(actor) {
  actor.attackAnimationRemaining = ATTACK_ANIMATION_SECONDS;
}

function tickAnimation(actor, delta) {
  if (actor.animation === null) {
    return;
  }
  actor.animation.elapsed += delta;
  if (actor.animation.elapsed >= actor.animation.duration) {
    completeActorAnimation(actor, actor.animation.name);
  }
}

function tickWalkTime(actor, delta) {
  if (actor.moving) {
    actor.walkTime += delta;
  }
}

function tickAttackAnimation(actor, delta) {
  actor.attackAnimationRemaining = Math.max(0, actor.attackAnimationRemaining - delta);
}

function getCutsceneClip(actor) {
  if (actor.animation === null) {
    return null;
  }
  const clips = getActorClips(actor.actorId);
  return Object.hasOwn(clips, actor.animation.name) ? actor.animation.name : null;
}

function isDown(actor) {
  return actor.pose === ACTOR_POSES.lying || isFalling(actor);
}

export function resolveActorClip(actor) {
  const cutsceneClip = getCutsceneClip(actor);
  if (cutsceneClip !== null) {
    return cutsceneClip;
  }
  if (isDown(actor)) {
    return ACTOR_CLIPS.fall;
  }
  if (actor.attackAnimationRemaining > 0) {
    return ACTOR_CLIPS.attack;
  }
  if (actor.moving) {
    return ACTOR_CLIPS.walk;
  }
  return ACTOR_CLIPS.idle;
}

export function updateActorAnimations(delta) {
  getActors().forEach((actor) => {
    tickAnimation(actor, delta);
    tickWalkTime(actor, delta);
    tickAttackAnimation(actor, delta);
    actor.clip = resolveActorClip(actor);
  });
}
