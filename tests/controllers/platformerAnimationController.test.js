import { describe, it, expect, beforeEach } from 'vitest';
import {
  updatePlatformerAnimations,
  startPlatformerAnimation,
  isPlatformerAnimationAvailable,
  getPlatformerStepBob,
  getPlatformerStepLook,
  isPlatformerPoseAvailable,
  getPlatformerSpriteMirror,
  isFloatingPlatformerActor,
} from '../../src/controllers/platformerAnimationController.js';
import { startPlatformerLevel, getPlatformerActorById, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { PLATFORMER_ACTORS, WALK_FRAME_SECONDS, FACING_LEFT, FACING_RIGHT } from '../../src/config/platformer/actors.js';
import { DRAWN_ACTORS } from '../../src/config/platformer/actors.js';
import { POSE_TRANSITION_SECONDS, SITTING_SCALE_Y, SITTING_SCALE_X, DEFAULT_STEP_BOB_HEIGHT, HOP_HEIGHT, SHAKE_DISTANCE, AIR_JUMP_SPIN_SECONDS, COLLAPSE_ANGLE, COLLAPSE_BLINK_START, EMERGE_DEPTH_TILES, EMERGE_SHAKE_DISTANCE, NO_CLIP_BELOW_Y } from '../../src/config/platformer/animation.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { buildPlatformerLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAMES = PLATFORMER_ACTORS.ela.frames;
const ROBOT_STEP_SECONDS = PLATFORMER_ENEMY_TYPES.robot.stepSeconds;
const ROBOT_FRAME_COUNT = PLATFORMER_ENEMY_TYPES.robot.spriteIds.length;
const ROBOT = { id: 'robo1', type: 'robot', x: 30, y: GROUND_TOP, facing: 1, visible: true };

describe('platformer sprite frames', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('uses the idle frame when standing', () => {
    const player = getPlatformerPlayer();
    player.onGround = true;
    updatePlatformerAnimations(0.1);
    expect(player.frameIndex).toBe(FRAMES.idle[0]);
  });

  it('uses the jump frame in the air', () => {
    const player = getPlatformerPlayer();
    player.onGround = false;
    updatePlatformerAnimations(0.1);
    expect(player.frameIndex).toBe(FRAMES.jump[0]);
  });

  it('alternates the walk frames while walking', () => {
    const player = getPlatformerPlayer();
    player.onGround = true;
    player.moving = true;
    const seen = new Set();
    for (let step = 0; step < 6; step += 1) {
      updatePlatformerAnimations(WALK_FRAME_SECONDS);
      seen.add(player.frameIndex);
    }
    expect(seen).toEqual(new Set(FRAMES.walk));
  });

  it('goes back to the first frame when it stops', () => {
    const player = getPlatformerPlayer();
    player.onGround = true;
    player.moving = true;
    updatePlatformerAnimations(WALK_FRAME_SECONDS * 1.5);
    player.moving = false;
    updatePlatformerAnimations(0.1);
    expect(player.walkTime).toBe(0);
    expect(player.frameIndex).toBe(FRAMES.idle[0]);
  });

  it('does not give sprite frames to the caterpillar but counts its crawl time', () => {
    const enemy = getPlatformerActorById('taturana1');
    enemy.moving = true;
    updatePlatformerAnimations(0.5);
    expect(enemy.walkCycleTime).toBeCloseTo(0.5, 5);
    enemy.moving = false;
    updatePlatformerAnimations(0.5);
    expect(enemy.walkCycleTime).toBeCloseTo(0.5, 5);
  });
});

describe('robot step frames', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ enemies: [ROBOT] })));

  it('starts on the first step frame', () => {
    const robot = getPlatformerActorById('robo1');
    updatePlatformerAnimations(0.1);
    expect(robot.frameIndex).toBe(0);
  });

  it('alternates the step frame while the robot walks', () => {
    const robot = getPlatformerActorById('robo1');
    robot.moving = true;
    const seen = [];
    for (let step = 0; step < ROBOT_FRAME_COUNT * 2; step += 1) {
      updatePlatformerAnimations(ROBOT_STEP_SECONDS);
      seen.push(robot.frameIndex);
    }
    expect(seen).toEqual([1, 0, 1, 0]);
  });

  it('keeps the current step frame when the robot stops', () => {
    const robot = getPlatformerActorById('robo1');
    robot.moving = true;
    updatePlatformerAnimations(ROBOT_STEP_SECONDS);
    robot.moving = false;
    updatePlatformerAnimations(ROBOT_STEP_SECONDS * 3);
    expect(robot.frameIndex).toBe(1);
  });

  it('does not touch the frame of the caterpillar', () => {
    startPlatformerLevel(buildPlatformerLevel());
    const caterpillar = getPlatformerActorById('taturana1');
    caterpillar.moving = true;
    updatePlatformerAnimations(ROBOT_STEP_SECONDS);
    expect(caterpillar.frameIndex).toBe(0);
  });
});

describe('stepped enemy bob', () => {
  const QUARTER_STEP = 0.5;
  const CUSTOM_BOB_HEIGHT = 0.4;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ enemies: [ROBOT] })));

  it('does not bob while the enemy stands still', () => {
    const robot = getPlatformerActorById('robo1');
    robot.walkCycleTime = ROBOT_STEP_SECONDS * QUARTER_STEP;
    expect(getPlatformerStepBob(robot)).toBe(0);
  });

  it('bobs up to the default height at the middle of a step', () => {
    const robot = getPlatformerActorById('robo1');
    robot.moving = true;
    robot.walkCycleTime = ROBOT_STEP_SECONDS * QUARTER_STEP;
    expect(getPlatformerStepBob(robot)).toBeCloseTo(DEFAULT_STEP_BOB_HEIGHT, 5);
  });

  it('touches the ground at the start of a step', () => {
    const robot = getPlatformerActorById('robo1');
    robot.moving = true;
    robot.walkCycleTime = ROBOT_STEP_SECONDS;
    expect(getPlatformerStepBob(robot)).toBeCloseTo(0, 5);
  });

  it('uses the bob height of the enemy type when it has one', () => {
    const robot = getPlatformerActorById('robo1');
    const originalHeight = PLATFORMER_ENEMY_TYPES.robot.stepBobHeight;
    PLATFORMER_ENEMY_TYPES.robot.stepBobHeight = CUSTOM_BOB_HEIGHT;
    try {
      robot.moving = true;
      robot.walkCycleTime = ROBOT_STEP_SECONDS * QUARTER_STEP;
      expect(getPlatformerStepBob(robot)).toBeCloseTo(CUSTOM_BOB_HEIGHT, 5);
    } finally {
      PLATFORMER_ENEMY_TYPES.robot.stepBobHeight = originalHeight;
    }
  });

  it('does not bob an enemy type without step frames', () => {
    startPlatformerLevel(buildPlatformerLevel());
    const caterpillar = getPlatformerActorById('taturana1');
    caterpillar.moving = true;
    caterpillar.walkCycleTime = 1;
    expect(getPlatformerStepBob(caterpillar)).toBe(0);
  });

  it('does not bob an actor that is not an enemy', () => {
    const player = getPlatformerPlayer();
    player.moving = true;
    expect(getPlatformerStepBob(player)).toBe(0);
  });
});

describe('platformer cutscene animations', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('knows the supported animations', () => {
    expect(isPlatformerAnimationAvailable('hop')).toBe(true);
    expect(isPlatformerAnimationAvailable('shake')).toBe(true);
    expect(isPlatformerAnimationAvailable('fall')).toBe(true);
    expect(isPlatformerAnimationAvailable('collapse')).toBe(true);
    expect(isPlatformerAnimationAvailable('emerge')).toBe(true);
    expect(isPlatformerAnimationAvailable('spin')).toBe(false);
  });

  it('lifts the actor during a hop and puts it back at the end', () => {
    const companion = getPlatformerActorById('eu1');
    startPlatformerAnimation(companion, 'hop', 1);
    updatePlatformerAnimations(1 / 6);
    expect(companion.offsetY).toBeGreaterThan(0);
    expect(companion.offsetY).toBeLessThanOrEqual(HOP_HEIGHT);
    updatePlatformerAnimations(1);
    expect(companion.offsetY).toBe(0);
    expect(companion.animation).toBeNull();
  });

  it('moves the actor sideways during a shake and puts it back at the end', () => {
    const enemy = getPlatformerActorById('taturana1');
    startPlatformerAnimation(enemy, 'shake', 1);
    updatePlatformerAnimations(0.025);
    expect(Math.abs(enemy.offsetX)).toBeGreaterThan(0);
    expect(Math.abs(enemy.offsetX)).toBeLessThanOrEqual(SHAKE_DISTANCE);
    updatePlatformerAnimations(2);
    expect(enemy.offsetX).toBe(0);
  });

  it('blinks and sinks while falling and disappears at the end', () => {
    const enemy = getPlatformerActorById('taturana1');
    startPlatformerAnimation(enemy, 'fall', 1);
    const opacities = new Set();
    for (let step = 0; step < 20; step += 1) {
      updatePlatformerAnimations(0.04);
      opacities.add(enemy.opacity);
    }
    expect(opacities.size).toBeGreaterThan(1);
    expect(enemy.offsetY).toBeLessThan(0);
    updatePlatformerAnimations(1);
    expect(enemy.opacity).toBe(0);
    expect(enemy.animation).toBeNull();
  });
});

describe('platformer emerge animation', () => {
  const EMERGE_SECONDS = 2;
  const HALF = 0.5;
  const JUST_BEFORE_END_SECONDS = 0.01;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ enemies: [ROBOT] })));

  it('starts with the actor fully below the ground line, hidden by the clip at its feet', () => {
    const robot = getPlatformerActorById('robo1');
    startPlatformerAnimation(robot, 'emerge', EMERGE_SECONDS);
    updatePlatformerAnimations(0);
    expect(robot.offsetY).toBeCloseTo(-EMERGE_DEPTH_TILES, 5);
    expect(robot.clipBelowY).toBe(robot.y);
  });

  it('rises steadily until the feet are back on the ground', () => {
    const robot = getPlatformerActorById('robo1');
    startPlatformerAnimation(robot, 'emerge', EMERGE_SECONDS);
    updatePlatformerAnimations(EMERGE_SECONDS * HALF);
    expect(robot.offsetY).toBeCloseTo(-EMERGE_DEPTH_TILES * HALF, 5);
    updatePlatformerAnimations(EMERGE_SECONDS * HALF - JUST_BEFORE_END_SECONDS);
    expect(robot.offsetY).toBeGreaterThan(-EMERGE_DEPTH_TILES * JUST_BEFORE_END_SECONDS);
    expect(robot.offsetY).toBeLessThan(0);
  });

  it('trembles sideways while it rises, less and less', () => {
    const robot = getPlatformerActorById('robo1');
    startPlatformerAnimation(robot, 'emerge', EMERGE_SECONDS);
    updatePlatformerAnimations(0.05);
    expect(Math.abs(robot.offsetX)).toBeGreaterThan(0);
    expect(Math.abs(robot.offsetX)).toBeLessThanOrEqual(EMERGE_SHAKE_DISTANCE);
  });

  it('puts everything back and stops clipping when it finishes', () => {
    const robot = getPlatformerActorById('robo1');
    startPlatformerAnimation(robot, 'emerge', EMERGE_SECONDS);
    updatePlatformerAnimations(EMERGE_SECONDS + 1);
    expect(robot.offsetY).toBe(0);
    expect(robot.offsetX).toBe(0);
    expect(robot.clipBelowY).toBe(NO_CLIP_BELOW_Y);
    expect(robot.opacity).toBe(1);
    expect(robot.animation).toBeNull();
  });

  it('does not clip an actor that never emerges', () => {
    expect(getPlatformerActorById('robo1').clipBelowY).toBe(NO_CLIP_BELOW_Y);
    expect(getPlatformerPlayer().clipBelowY).toBe(NO_CLIP_BELOW_Y);
  });
});

describe('platformer collapse animation', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('tips the actor backwards more and more, never past the collapse angle', () => {
    const enemy = getPlatformerActorById('taturana1');
    enemy.facing = 1;
    startPlatformerAnimation(enemy, 'collapse', 1);
    updatePlatformerAnimations(0.25);
    const earlyRotation = enemy.rotation;
    updatePlatformerAnimations(0.5);
    expect(earlyRotation).toBeGreaterThan(0);
    expect(enemy.rotation).toBeGreaterThan(earlyRotation);
    expect(enemy.rotation).toBeLessThanOrEqual(COLLAPSE_ANGLE);
  });

  it('tips to the other side when the actor faces left', () => {
    const enemy = getPlatformerActorById('taturana1');
    enemy.facing = -1;
    startPlatformerAnimation(enemy, 'collapse', 1);
    updatePlatformerAnimations(0.5);
    expect(enemy.rotation).toBeLessThan(0);
  });

  it('stays fully visible until the blinking starts', () => {
    const enemy = getPlatformerActorById('taturana1');
    startPlatformerAnimation(enemy, 'collapse', 1);
    updatePlatformerAnimations(COLLAPSE_BLINK_START / 2);
    expect(enemy.opacity).toBe(1);
  });

  it('blinks at the end and disappears when it finishes', () => {
    const enemy = getPlatformerActorById('taturana1');
    startPlatformerAnimation(enemy, 'collapse', 1);
    const opacities = new Set();
    for (let step = 0; step < 24; step += 1) {
      updatePlatformerAnimations(0.04);
      opacities.add(enemy.opacity);
    }
    expect(opacities.size).toBeGreaterThan(1);
    updatePlatformerAnimations(1);
    expect(enemy.opacity).toBe(0);
    expect(enemy.rotation).toBe(0);
    expect(enemy.animation).toBeNull();
  });
});

describe('platformer air jump spin', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('spins the player after an air jump and puts the rotation back at the end', () => {
    const player = getPlatformerPlayer();
    player.airJumpEffectPending = true;
    updatePlatformerAnimations(AIR_JUMP_SPIN_SECONDS / 2);
    expect(player.airJumpEffectPending).toBe(false);
    expect(player.rotation).not.toBe(0);
    updatePlatformerAnimations(AIR_JUMP_SPIN_SECONDS);
    expect(player.rotation).toBe(0);
    expect(player.animation).toBeNull();
  });

  it('spins in the direction the player is facing', () => {
    const player = getPlatformerPlayer();
    player.facing = 1;
    player.airJumpEffectPending = true;
    updatePlatformerAnimations(AIR_JUMP_SPIN_SECONDS / 4);
    const rotationFacingRight = player.rotation;
    player.facing = -1;
    player.airJumpEffectPending = true;
    updatePlatformerAnimations(AIR_JUMP_SPIN_SECONDS / 4);
    expect(rotationFacingRight).toBeLessThan(0);
    expect(player.rotation).toBeGreaterThan(0);
  });

  it('does not spin without an air jump', () => {
    const player = getPlatformerPlayer();
    updatePlatformerAnimations(0.1);
    expect(player.rotation).toBe(0);
    expect(player.animation).toBeNull();
  });
});

describe('platformer poses', () => {
  const HALF = 0.5;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel()));

  it('knows the supported poses', () => {
    expect(isPlatformerPoseAvailable('standing')).toBe(true);
    expect(isPlatformerPoseAvailable('sitting')).toBe(true);
    expect(isPlatformerPoseAvailable('flying')).toBe(false);
  });

  it('squashes the actor gradually while it sits down', () => {
    const player = getPlatformerPlayer();
    player.pose = 'sitting';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS * HALF);
    expect(player.poseAmount).toBeCloseTo(HALF, 5);
    expect(player.scaleY).toBeLessThan(1);
    expect(player.scaleY).toBeGreaterThan(SITTING_SCALE_Y);
  });

  it('ends with the full sitting size and keeps it there', () => {
    const player = getPlatformerPlayer();
    player.pose = 'sitting';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS * 2);
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    expect(player.poseAmount).toBe(1);
    expect(player.scaleY).toBeCloseTo(SITTING_SCALE_Y, 5);
    expect(player.scaleX).toBeCloseTo(SITTING_SCALE_X, 5);
  });

  it('goes back to normal size when it stands up again', () => {
    const player = getPlatformerPlayer();
    player.pose = 'sitting';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    player.pose = 'standing';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    expect(player.poseAmount).toBe(0);
    expect(player.scaleX).toBe(1);
    expect(player.scaleY).toBe(1);
  });

  it('does not change the size of an actor that stays standing', () => {
    const companion = getPlatformerActorById('eu1');
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    expect(companion.scaleX).toBe(1);
    expect(companion.scaleY).toBe(1);
  });
});

describe('drawn npc step frames', () => {
  const NPC = { id: 'senhora1', actorId: 'senhora', x: 12, y: GROUND_TOP, facing: 1, visible: true };
  const WOMAN_STEP_SECONDS = DRAWN_ACTORS.senhora.stepSeconds;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ npcs: [NPC] })));

  it('takes the step look of a drawn npc and of an enemy type, and nothing for the player', () => {
    expect(getPlatformerStepLook(getPlatformerActorById('senhora1'))).toBe(DRAWN_ACTORS.senhora);
    expect(getPlatformerStepLook(getPlatformerActorById('taturana1'))).toBe(PLATFORMER_ENEMY_TYPES.caterpillar);
    expect(getPlatformerStepLook(getPlatformerPlayer())).toBeUndefined();
  });

  it('starts on the first step frame and alternates the frame while the npc walks', () => {
    const woman = getPlatformerActorById('senhora1');
    updatePlatformerAnimations(0.1);
    expect(woman.frameIndex).toBe(0);
    woman.moving = true;
    const seen = [];
    for (let step = 0; step < DRAWN_ACTORS.senhora.spriteIds.length * 2; step += 1) {
      updatePlatformerAnimations(WOMAN_STEP_SECONDS);
      seen.push(woman.frameIndex);
    }
    expect(seen).toEqual([1, 0, 1, 0]);
  });

  it('bobs the walking npc and not the standing one', () => {
    const woman = getPlatformerActorById('senhora1');
    woman.moving = true;
    woman.walkCycleTime = WOMAN_STEP_SECONDS / 2;
    expect(getPlatformerStepBob(woman)).toBeCloseTo(DRAWN_ACTORS.senhora.stepBobHeight, 5);
    woman.moving = false;
    expect(getPlatformerStepBob(woman)).toBe(0);
  });
});

describe('drawn npc crouched frame', () => {
  const FRIEND = { id: 'rodrigo1', actorId: 'rodrigo', x: 12, y: GROUND_TOP, facing: 1, visible: true };
  const FRIEND_LOOK = DRAWN_ACTORS.rodrigo;
  const WALKING_STEPS = 4;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ npcs: [FRIEND] })));

  it('shows the crouched frame as soon as the npc starts sitting and keeps it', () => {
    const friend = getPlatformerActorById('rodrigo1');
    friend.pose = 'sitting';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    expect(friend.frameIndex).toBe(FRIEND_LOOK.sittingFrame);
  });

  it('goes back to the first walking step once the npc is fully standing', () => {
    const friend = getPlatformerActorById('rodrigo1');
    friend.pose = 'sitting';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    friend.pose = 'standing';
    updatePlatformerAnimations(POSE_TRANSITION_SECONDS);
    expect(friend.poseAmount).toBe(0);
    expect(friend.frameIndex).toBe(0);
  });

  it('alternates only the walking steps, never the crouched frame, while the npc walks', () => {
    const friend = getPlatformerActorById('rodrigo1');
    friend.moving = true;
    const seen = new Set();
    for (let step = 0; step < WALKING_STEPS; step += 1) {
      updatePlatformerAnimations(FRIEND_LOOK.stepSeconds);
      seen.add(friend.frameIndex);
    }
    expect([...seen].sort()).toEqual([0, 1]);
  });
});

describe('floating drawn actor', () => {
  const SAUCER = { id: 'disco1', actorId: 'discoVoador', x: 12, y: GROUND_TOP + 8, facing: 1, visible: true };
  const WOMAN = { id: 'senhora1', actorId: 'senhora', x: 14, y: GROUND_TOP, facing: 1, visible: true };
  const SAUCER_BLINK_SECONDS = DRAWN_ACTORS.discoVoador.stepSeconds;

  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ npcs: [SAUCER, WOMAN] })));

  it('knows which actors float', () => {
    expect(isFloatingPlatformerActor(getPlatformerActorById('disco1'))).toBe(true);
    expect(isFloatingPlatformerActor(getPlatformerActorById('senhora1'))).toBe(false);
    expect(isFloatingPlatformerActor(getPlatformerPlayer())).toBe(false);
  });

  it('keeps blinking its frames while it hovers still', () => {
    const saucer = getPlatformerActorById('disco1');
    const seen = [];
    updatePlatformerAnimations(SAUCER_BLINK_SECONDS / 2);
    seen.push(saucer.frameIndex);
    for (let step = 0; step < DRAWN_ACTORS.discoVoador.spriteIds.length * 2 - 1; step += 1) {
      updatePlatformerAnimations(SAUCER_BLINK_SECONDS);
      seen.push(saucer.frameIndex);
    }
    expect(saucer.moving).toBe(false);
    expect(seen).toEqual([0, 1, 0, 1]);
  });

  it('does not make a standing drawn npc change its frame', () => {
    const woman = getPlatformerActorById('senhora1');
    updatePlatformerAnimations(DRAWN_ACTORS.senhora.stepSeconds * 3);
    expect(woman.frameIndex).toBe(0);
  });
});

describe('sprite mirror', () => {
  beforeEach(() => startPlatformerLevel(buildPlatformerLevel({ enemies: [ROBOT] })));

  it('mirrors an atlas actor that walks right, because its art looks left', () => {
    const player = getPlatformerPlayer();
    player.facing = FACING_RIGHT;
    expect(getPlatformerSpriteMirror(player)).toBe(FACING_LEFT);
  });

  it('keeps an atlas actor that walks left as drawn', () => {
    const player = getPlatformerPlayer();
    player.facing = FACING_LEFT;
    expect(getPlatformerSpriteMirror(player)).toBe(FACING_RIGHT);
  });

  it('follows the art of each atlas actor, for the companion too', () => {
    const companion = getPlatformerActorById('eu1');
    companion.facing = FACING_RIGHT;
    expect(getPlatformerSpriteMirror(companion)).toBe(FACING_RIGHT * PLATFORMER_ACTORS.eu.artFacing);
  });

  it('uses the facing as it is for drawn actors, which are drawn looking right', () => {
    const robot = getPlatformerActorById('robo1');
    robot.facing = FACING_LEFT;
    expect(getPlatformerSpriteMirror(robot)).toBe(FACING_LEFT);
    robot.facing = FACING_RIGHT;
    expect(getPlatformerSpriteMirror(robot)).toBe(FACING_RIGHT);
  });

  it('assumes an atlas actor without artFacing is drawn looking right, never giving NaN', () => {
    const player = getPlatformerPlayer();
    const originalArtFacing = PLATFORMER_ACTORS.ela.artFacing;
    delete PLATFORMER_ACTORS.ela.artFacing;
    try {
      player.facing = FACING_LEFT;
      expect(getPlatformerSpriteMirror(player)).toBe(FACING_LEFT);
      player.facing = FACING_RIGHT;
      expect(getPlatformerSpriteMirror(player)).toBe(FACING_RIGHT);
    } finally {
      PLATFORMER_ACTORS.ela.artFacing = originalArtFacing;
    }
  });
});
