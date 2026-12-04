import { ACTOR_POSES } from '../config/actors.js';
import { ACTOR_ANIMATIONS } from '../config/actorAnimation.js';
import { getActors } from './levelController.js';

export function completeActorAnimation(actor, animationName) {
  if (animationName === ACTOR_ANIMATIONS.fall) {
    actor.pose = ACTOR_POSES.lying;
  }
  actor.animation = null;
}

function isFallingWhileLying(actor, animationName) {
  return animationName === ACTOR_ANIMATIONS.fall && actor.pose === ACTOR_POSES.lying;
}

export function startActorAnimation(actor, animationName, duration) {
  if (isFallingWhileLying(actor, animationName)) {
    return;
  }
  if (duration <= 0) {
    completeActorAnimation(actor, animationName);
    return;
  }
  actor.animation = { name: animationName, elapsed: 0, duration };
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

export function updateActorAnimations(delta) {
  getActors().forEach((actor) => {
    tickAnimation(actor, delta);
    tickWalkTime(actor, delta);
  });
}
