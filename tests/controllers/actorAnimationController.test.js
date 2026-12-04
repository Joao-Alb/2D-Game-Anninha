import { describe, it, expect, beforeEach } from 'vitest';
import {
  startActorAnimation,
  completeActorAnimation,
  startAttackAnimation,
  updateActorAnimations,
  resolveActorClip,
  isAnimationAvailable,
  getAvailableAnimations,
} from '../../src/controllers/actorAnimationController.js';
import { startLevel, getPlayer, getActorById } from '../../src/controllers/levelController.js';
import { ACTOR_POSES } from '../../src/config/actors.js';
import { ATTACK_ANIMATION_SECONDS } from '../../src/config/actorAnimation.js';

const FRAME_SECONDS = 0.25;

function buildLevel() {
  return {
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
    enemies: [{ id: 'robo1', type: 'robot', x: 10, z: 0, facing: 0 }],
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

describe('fall interrupted by another animation', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('lies the actor down when a shake replaces a running fall', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', 1);
    startActorAnimation(robot, 'shake', 1);
    expect(robot.pose).toBe(ACTOR_POSES.lying);
    expect(robot.animation.name).toBe('shake');
  });

  it('ends lying down after the shake that interrupted the fall', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', 1);
    startActorAnimation(robot, 'shake', FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot).toMatchObject({ pose: ACTOR_POSES.lying, animation: null });
  });

  it('restarts a running fall without lying the actor down early', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', 1);
    startActorAnimation(robot, 'fall', 2);
    expect(robot.pose).toBe(ACTOR_POSES.standing);
    expect(robot.animation.duration).toBe(2);
  });

  it('does not lie an actor down when an animation replaces something else', () => {
    startActorAnimation(getPlayer(), 'hop', 1);
    startActorAnimation(getPlayer(), 'shake', 1);
    expect(getPlayer().pose).toBe(ACTOR_POSES.standing);
  });
});

describe('logical clip of an actor', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('starts as idle', () => {
    expect(getActorById('robo1').clip).toBe('idle');
  });

  it('is idle when the actor is standing still', () => {
    updateActorAnimations(FRAME_SECONDS);
    expect(getActorById('robo1').clip).toBe('idle');
  });

  it('is walk while the actor is moving', () => {
    const robot = getActorById('robo1');
    robot.moving = true;
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('walk');
    robot.moving = false;
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('idle');
  });

  it('is attack for a short while after an attack starts, then expires', () => {
    const robot = getActorById('robo1');
    startAttackAnimation(robot);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('attack');
    updateActorAnimations(ATTACK_ANIMATION_SECONDS);
    expect(robot.clip).toBe('idle');
    expect(robot.attackAnimationRemaining).toBe(0);
  });

  it('prefers attack over walk', () => {
    const robot = getActorById('robo1');
    robot.moving = true;
    startAttackAnimation(robot);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('attack');
  });

  it('is fall while the actor is lying, even if it moves or attacks', () => {
    const robot = getActorById('robo1');
    robot.pose = ACTOR_POSES.lying;
    robot.moving = true;
    startAttackAnimation(robot);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('fall');
  });

  it('is fall while a fall animation is running', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('fall');
  });

  it('stays fall after the fall animation ends', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('fall');
  });

  it('is fall after a shake interrupted the fall', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'fall', 1);
    startActorAnimation(robot, 'shake', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('fall');
  });

  it('is the cutscene animation when the actor has that clip', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'dance', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('dance');
  });

  it('lets a cutscene clip win over walking, attacking and lying', () => {
    const robot = getActorById('robo1');
    robot.moving = true;
    robot.pose = ACTOR_POSES.lying;
    startAttackAnimation(robot);
    startActorAnimation(robot, 'wave', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('wave');
  });

  it('goes back to idle when the cutscene clip ends', () => {
    const robot = getActorById('robo1');
    startActorAnimation(robot, 'dance', FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('idle');
  });

  it('ignores a cutscene animation the actor has no clip for', () => {
    const robot = getActorById('robo1');
    robot.moving = true;
    startActorAnimation(robot, 'shake', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(robot.clip).toBe('walk');
  });

  it('ignores clip animations on an actor without clips', () => {
    startActorAnimation(getPlayer(), 'dance', 1);
    updateActorAnimations(FRAME_SECONDS);
    expect(getPlayer().clip).toBe('idle');
  });

  it('resolves the clip of an actor without changing it', () => {
    const robot = getActorById('robo1');
    robot.moving = true;
    expect(resolveActorClip(robot)).toBe('walk');
    expect(robot.clip).toBe('idle');
  });
});

describe('available animations', () => {
  it('accepts the procedural animations for every actor', () => {
    expect(isAnimationAvailable('ela', 'jump')).toBe(true);
    expect(isAnimationAvailable('robo', 'shake')).toBe(true);
  });

  it('accepts the clips defined by the actor', () => {
    expect(isAnimationAvailable('robo', 'dance')).toBe(true);
  });

  it('rejects clips of another actor and unknown names', () => {
    expect(isAnimationAvailable('ela', 'dance')).toBe(false);
    expect(isAnimationAvailable('robo', 'moonwalk')).toBe(false);
    expect(isAnimationAvailable('ghost', 'moonwalk')).toBe(false);
  });

  it('lists procedural animations plus the clips of the actor', () => {
    expect(getAvailableAnimations('ela')).toContain('spin');
    expect(getAvailableAnimations('ela')).not.toContain('dance');
    expect(getAvailableAnimations('robo')).toEqual(expect.arrayContaining(['spin', 'dance', 'wave']));
  });
});
