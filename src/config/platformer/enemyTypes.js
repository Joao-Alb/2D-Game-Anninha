import {
  PLATFORMER_ANIMATIONS,
  DEFEAT_FALL_SECONDS,
  ROBOT_STEP_SECONDS,
  BANDIT_STEP_SECONDS,
  BANDIT_STEP_BOB_HEIGHT,
} from './animation.js';
import { POPCORN_DAMAGE, PISTOL_DAMAGE, SLING_DAMAGE } from './weapons.js';

const ROBOT_SHOTS_TO_DEFEAT = 16;
const BANDIT_SHOTS_TO_DEFEAT = 2;
const AMARU_SHOTS_TO_DEFEAT = 20;

export const ENEMY_LOCOMOTION = {
  slither: 'slither',
};

export const ENEMY_STATES = {
  idle: 'idle',
  chasing: 'chasing',
  defeated: 'defeated',
};

const ROBOT_COLLAPSE_SECONDS = 1.4;
const ROBOT_MAX_LIFE = POPCORN_DAMAGE * ROBOT_SHOTS_TO_DEFEAT;
const BANDIT_MAX_LIFE = PISTOL_DAMAGE * BANDIT_SHOTS_TO_DEFEAT;
const AMARU_MAX_LIFE = SLING_DAMAGE * AMARU_SHOTS_TO_DEFEAT;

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
    maxLife: ROBOT_MAX_LIFE,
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
  bandit: {
    actorId: 'bandido',
    spriteIds: ['banditStepA', 'banditStepB'],
    stepSeconds: BANDIT_STEP_SECONDS,
    stepBobHeight: BANDIT_STEP_BOB_HEIGHT,
    nameKey: 'banditName',
    maxLife: BANDIT_MAX_LIFE,
    speed: 3.2,
    width: 0.9,
    height: 1.5,
    damage: 8,
    attackCooldown: 1.2,
    aggroRange: 40,
    stopDistance: 0.5,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  amaru: {
    actorId: 'amaru',
    spriteIds: ['amaruHead', 'amaruBody'],
    nameKey: 'amaruName',
    maxLife: AMARU_MAX_LIFE,
    speed: 2.4,
    width: 6.6,
    height: 1.9,
    locomotion: ENEMY_LOCOMOTION.slither,
    segmentWidth: 1.4,
    damage: 5,
    attackCooldown: 1.4,
    aggroRange: 60,
    stopDistance: 0.5,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
};
