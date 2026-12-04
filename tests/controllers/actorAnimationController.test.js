import { describe, it, expect, beforeEach } from 'vitest';
import {
  startActorAnimation,
  completeActorAnimation,
  updateActorAnimations,
} from '../../src/controllers/actorAnimationController.js';
import { startLevel, getPlayer, getActorById } from '../../src/controllers/levelController.js';
import { ACTOR_POSES } from '../../src/config/actors.js';

const FRAME_SECONDS = 0.25;

function buildLevel() {
  return {
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
  };
}

describe('actor animations', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('records the animation name, elapsed time and duration on the actor', () => {
    startActorAnimation(getPlayer(), 'jump', 1);
    expect(getPlayer().animation).toEqual({ name: 'jump', elapsed: 0, duration: 1 });
  });

  it('advances the elapsed time with the delta', () => {
    startActorAnimation(getPlayer(), 'jump', 1);
    updateActorAnimations(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().animation.elapsed).toBe(FRAME_SECONDS * 2);
  });

  it('clears the animation when its duration has passed', () => {
    startActorAnimation(getPlayer(), 'spin', 0.5);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().animation).not.toBeNull();
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().animation).toBeNull();
  });

  it('animates every actor on its own', () => {
    startActorAnimation(getPlayer(), 'spin', 0.25);
    startActorAnimation(getActorById('eu1'), 'hop', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().animation).toBeNull();
    expect(getActorById('eu1').animation.elapsed).toBe(FRAME_SECONDS);
  });

  it('keeps the actor standing after an animation that is not a fall', () => {
    startActorAnimation(getPlayer(), 'jump', 0.25);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().pose).toBe(ACTOR_POSES.standing);
  });

  it('lies the actor down when a fall ends', () => {
    startActorAnimation(getPlayer(), 'fall', 0.5);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().pose).toBe(ACTOR_POSES.standing);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().pose).toBe(ACTOR_POSES.lying);
  });

  it('does not start a fall on an actor that is already lying', () => {
    getPlayer().pose = ACTOR_POSES.lying;
    startActorAnimation(getPlayer(), 'fall', 1);
    expect(getPlayer().animation).toBeNull();
  });

  it('completes an animation right away when its duration is zero', () => {
    startActorAnimation(getPlayer(), 'fall', 0);
    expect(getPlayer().animation).toBeNull();
    expect(getPlayer().pose).toBe(ACTOR_POSES.lying);
  });

  it('completes a running animation on demand', () => {
    startActorAnimation(getPlayer(), 'fall', 5);
    completeActorAnimation(getPlayer(), 'fall');
    expect(getPlayer()).toMatchObject({ animation: null, pose: ACTOR_POSES.lying });
  });

  it('does nothing for an actor without animation', () => {
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().animation).toBeNull();
  });
});

describe('walk time', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('advances only while the actor is moving', () => {
    const player = getPlayer();
    player.moving = true;
    updateActorAnimations(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(player.walkTime).toBe(FRAME_SECONDS * 2);
    player.moving = false;
    updateActorAnimations(FRAME_SECONDS);
    expect(player.walkTime).toBe(FRAME_SECONDS * 2);
  });

  it('is tracked by each actor separately', () => {
    getPlayer().moving = true;
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().walkTime).toBe(FRAME_SECONDS);
    expect(getActorById('eu1').walkTime).toBe(0);
  });

  it('continues from where it stopped when the actor walks again', () => {
    const player = getPlayer();
    player.moving = true;
    updateActorAnimations(FRAME_SECONDS);
    player.moving = false;
    updateActorAnimations(FRAME_SECONDS);
    player.moving = true;
    updateActorAnimations(FRAME_SECONDS);
    expect(player.walkTime).toBe(FRAME_SECONDS * 2);
  });
});
