import { LEVEL1_MAP_ROWS, LEVEL1_LEGEND } from './level1Map.js';
import { LEVEL1_LAYERS, LEVEL1_PROPS, LEVEL1_LIGHTS } from './level1Backdrop.js';
import { level1Intro, level1RobotEntrance, level1RobotHalfLife, level1Victory } from './level1Cutscenes.js';

const GROUND_Y = 3;
const HALF_LIFE_RATIO = 0.5;
const ARENA_AREA = { minX: 60, maxX: 100 };
const ROBOT_SPAWN_X = 91;
const FACING_LEFT = -1;

export const platformerLevel1 = {
  id: 'level1',
  titleKey: 'level1Title',
  subtitleKey: 'level1Subtitle',
  skyColor: 0x0b1026,
  map: { rows: LEVEL1_MAP_ROWS, legend: LEVEL1_LEGEND },
  layers: LEVEL1_LAYERS,
  props: LEVEL1_PROPS,
  lights: LEVEL1_LIGHTS,
  playerWeapon: 'popcorn',
  player: { actorId: 'ela', x: 7, y: GROUND_Y, facing: 1 },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: GROUND_Y, facing: 1 }],
  enemies: [{ id: 'robo1', type: 'robot', x: ROBOT_SPAWN_X, y: GROUND_Y, facing: FACING_LEFT, visible: false }],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'robotEntrance',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'robotEntrance',
      once: true,
    },
    {
      id: 'robotHalfLife',
      when: { type: 'enemyLifeBelow', actorId: 'robo1', ratio: HALF_LIFE_RATIO },
      cutscene: 'robotHalfLife',
      once: true,
    },
  ],
  cutscenes: {
    intro: level1Intro,
    robotEntrance: level1RobotEntrance,
    robotHalfLife: level1RobotHalfLife,
    victory: level1Victory,
  },
};
