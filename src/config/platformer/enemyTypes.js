import { PLATFORMER_ANIMATIONS, DEFEAT_FALL_SECONDS, ROBOT_STEP_SECONDS } from './animation.js';

export const ENEMY_STATES = {
  idle: 'idle',
  chasing: 'chasing',
  defeated: 'defeated',
};

const ROBOT_COLLAPSE_SECONDS = 1.4;

export const PLATFORMER_ENEMY_TYPES = {
  caterpillar: {
    actorId: 'taturana',
    spriteIds: ['caterpillarHead', 'caterpillarBody'],
    nameKey: 'caterpillarName',
    maxLife: 20,
    speed: 1.9,
    width: 6.4,
    height: 1.9,
    damage: 15,
    attackCooldown: 1,
    aggroRange: 60,
    stopDistance: 0.4,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  robot: {
    actorId: 'robo',
    spriteIds: ['robotStepA', 'robotStepB'],
    stepSeconds: ROBOT_STEP_SECONDS,
    nameKey: 'robotName',
    maxLife: 32,
    speed: 2.6,
    width: 2.4,
    height: 4.2,
    damage: 12,
    attackCooldown: 1.5,
    aggroRange: 40,
    stopDistance: 0.6,
    defeatAnimation: PLATFORMER_ANIMATIONS.collapse,
    defeatSeconds: ROBOT_COLLAPSE_SECONDS,
  },
};
