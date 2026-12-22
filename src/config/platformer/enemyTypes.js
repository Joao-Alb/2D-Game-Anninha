import {
  PLATFORMER_ANIMATIONS,
  DEFEAT_FALL_SECONDS,
  ROBOT_STEP_SECONDS,
  BANDIT_STEP_SECONDS,
  BANDIT_STEP_BOB_HEIGHT,
  ETZINHO_STEP_SECONDS,
  ETZINHO_STEP_BOB_HEIGHT,
  ET_STEP_SECONDS,
  ET_STEP_BOB_HEIGHT,
  BEACH_ROBOT_STEP_SECONDS,
  BEACH_ROBOT_STEP_BOB_HEIGHT,
  CRAB_STEP_SECONDS,
  CRAB_STEP_BOB_HEIGHT,
  SABRINA_STEP_SECONDS,
  SABRINA_STEP_BOB_HEIGHT,
  DANCER_STEP_SECONDS,
  DANCER_STEP_BOB_HEIGHT,
} from './animation.js';
import { POPCORN_DAMAGE, PISTOL_DAMAGE, SLING_DAMAGE, QUARTZ_CHIP_DAMAGE, WATER_GUN_DAMAGE } from './weapons.js';

const ROBOT_SHOTS_TO_DEFEAT = 16;
const BANDIT_SHOTS_TO_DEFEAT = 2;
const AMARU_SHOTS_TO_DEFEAT = 20;
const ETZINHO_SHOTS_TO_DEFEAT = 2;
const ET_SHOTS_TO_DEFEAT = 20;
const BEACH_ROBOT_SHOTS_TO_DEFEAT = 6;
const CRAB_SHOTS_TO_DEFEAT = 2;
const SABRINA_SHOTS_TO_DEFEAT = 6;
const DANCER_SHOTS_TO_DEFEAT = 2;

export const ENEMY_GROUND_LOOK_UP_ROWS = 2;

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
const ETZINHO_MAX_LIFE = QUARTZ_CHIP_DAMAGE * ETZINHO_SHOTS_TO_DEFEAT;
const ET_MAX_LIFE = QUARTZ_CHIP_DAMAGE * ET_SHOTS_TO_DEFEAT;
const BEACH_ROBOT_MAX_LIFE = WATER_GUN_DAMAGE * BEACH_ROBOT_SHOTS_TO_DEFEAT;
const CRAB_MAX_LIFE = WATER_GUN_DAMAGE * CRAB_SHOTS_TO_DEFEAT;
const SABRINA_MAX_LIFE = PISTOL_DAMAGE * SABRINA_SHOTS_TO_DEFEAT;
const DANCER_MAX_LIFE = PISTOL_DAMAGE * DANCER_SHOTS_TO_DEFEAT;

const BEACH_ROBOT_TYPE = {
  stepSeconds: BEACH_ROBOT_STEP_SECONDS,
  stepBobHeight: BEACH_ROBOT_STEP_BOB_HEIGHT,
  maxLife: BEACH_ROBOT_MAX_LIFE,
  speed: 2.4,
  width: 0.9,
  height: 1.45,
  followsGround: true,
  damage: 5,
  attackCooldown: 1.4,
  aggroRange: 60,
  stopDistance: 0.7,
  defeatAnimation: PLATFORMER_ANIMATIONS.fall,
  defeatSeconds: DEFEAT_FALL_SECONDS,
};

const DANCER_TYPE = {
  stepSeconds: DANCER_STEP_SECONDS,
  stepBobHeight: DANCER_STEP_BOB_HEIGHT,
  nameKey: 'dancerName',
  maxLife: DANCER_MAX_LIFE,
  speed: 3.2,
  width: 0.9,
  height: 1.45,
  followsGround: true,
  damage: 8,
  attackCooldown: 1.2,
  aggroRange: 60,
  stopDistance: 0.5,
  defeatAnimation: PLATFORMER_ANIMATIONS.fall,
  defeatSeconds: DEFEAT_FALL_SECONDS,
};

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
  etzinho: {
    actorId: 'etzinho',
    spriteIds: ['etzinhoStepA', 'etzinhoStepB'],
    stepSeconds: ETZINHO_STEP_SECONDS,
    stepBobHeight: ETZINHO_STEP_BOB_HEIGHT,
    nameKey: 'etzinhoName',
    maxLife: ETZINHO_MAX_LIFE,
    speed: 3.2,
    width: 0.85,
    height: 1.3,
    followsGround: true,
    damage: 8,
    attackCooldown: 1.2,
    aggroRange: 9,
    stopDistance: 0.5,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  et: {
    actorId: 'et',
    spriteIds: ['etStepA', 'etStepB'],
    stepSeconds: ET_STEP_SECONDS,
    stepBobHeight: ET_STEP_BOB_HEIGHT,
    nameKey: 'etName',
    maxLife: ET_MAX_LIFE,
    speed: 2.4,
    width: 1.6,
    height: 3.2,
    followsGround: true,
    damage: 5,
    attackCooldown: 1.4,
    aggroRange: 60,
    stopDistance: 0.8,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  disguisedRobotDuda: {
    ...BEACH_ROBOT_TYPE,
    actorId: 'roboDuda',
    spriteIds: ['roboDudaStepA', 'roboDudaStepB'],
    nameKey: 'dudaRobotName',
  },
  disguisedRobotReinaldo: {
    ...BEACH_ROBOT_TYPE,
    actorId: 'roboReinaldo',
    spriteIds: ['roboReinaldoStepA', 'roboReinaldoStepB'],
    nameKey: 'reinaldoRobotName',
  },
  crab: {
    actorId: 'caranguejo',
    spriteIds: ['crabStepA', 'crabStepB'],
    stepSeconds: CRAB_STEP_SECONDS,
    stepBobHeight: CRAB_STEP_BOB_HEIGHT,
    nameKey: 'crabName',
    maxLife: CRAB_MAX_LIFE,
    speed: 1.6,
    width: 1,
    height: 0.6,
    followsGround: true,
    damage: 6,
    attackCooldown: 1.2,
    aggroRange: 12,
    stopDistance: 0.4,
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  sabrina: {
    actorId: 'sabrina',
    spriteIds: ['sabrinaStepA', 'sabrinaStepB'],
    stepSeconds: SABRINA_STEP_SECONDS,
    stepBobHeight: SABRINA_STEP_BOB_HEIGHT,
    nameKey: 'sabrinaName',
    maxLife: SABRINA_MAX_LIFE,
    speed: 2.6,
    width: 0.95,
    height: 1.75,
    followsGround: true,
    damage: 6,
    attackCooldown: 1.4,
    aggroRange: 60,
    stopDistance: 0.7,
    leap: { cooldownSeconds: 3, triggerDistance: 6, durationSeconds: 0.8, height: 2.6 },
    defeatAnimation: PLATFORMER_ANIMATIONS.fall,
    defeatSeconds: DEFEAT_FALL_SECONDS,
  },
  dancer: {
    ...DANCER_TYPE,
    actorId: 'dancarino',
    spriteIds: ['dancerStepA', 'dancerStepB'],
  },
  dancerAlt: {
    ...DANCER_TYPE,
    actorId: 'dancarinoAlt',
    spriteIds: ['dancerAltStepA', 'dancerAltStepB'],
  },
};
