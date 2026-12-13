export const ACTOR_ANIMATIONS = {
  jump: 'jump',
  spin: 'spin',
  shake: 'shake',
  hop: 'hop',
  fall: 'fall',
};

export const ACTOR_CLIPS = {
  idle: 'idle',
  walk: 'walk',
  attack: 'attack',
  fall: 'fall',
};

export const ONE_SHOT_CLIPS = ['attack', 'fall', 'jump', 'sit', 'wave', 'yes', 'no', 'thumbsUp'];
export const CLIP_CROSS_FADE_SECONDS = 0.2;
export const ATTACK_ANIMATION_SECONDS = 0.85;

export const DEFAULT_ANIMATION_SECONDS = 1;
export const DEFEAT_FALL_SECONDS = 0.6;

export const HIT_FLASH_SCALE_BOOST = 0.15;
export const LYING_TILT_X = -Math.PI / 2;
export const LYING_TILT_Z = Math.PI / 2;
export const LYING_AXIS_ON_BACK = 'x';
export const LYING_AXIS_ON_SIDE = 'z';

export const WALK_BOB_HEIGHT = 0.12;
export const WALK_BOB_SPEED = 12;
export const WALK_SWAY_ANGLE = 0.07;
export const WALK_SWAY_SPEED = 6;

export const JUMP_HEIGHT = 1.4;
export const JUMP_STRETCH = 0.1;
export const SPIN_TURNS = 2;
export const SHAKE_CYCLES = 10;
export const SHAKE_DISTANCE = 0.12;
export const SHAKE_ANGLE = 0.08;
export const HOP_COUNT = 4;
export const HOP_HEIGHT = 0.5;
