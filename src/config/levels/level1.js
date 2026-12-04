import { level1Intro, level1RobotHalfLife, level1Victory } from './level1Cutscenes.js';

const FACING_TOWARD_SCREEN = Math.PI;
const FACING_TOWARD_CAMERA = 0;
const HALF_LIFE_RATIO = 0.5;

export const level1 = {
  id: 'level1',
  titleKey: 'level1Title',
  subtitleKey: 'level1Subtitle',
  skyColor: 0x0b1026,
  groundColor: 0x2a2a30,
  groundSize: 140,
  bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  playerWeapon: 'popcorn',
  player: { actorId: 'ela', x: 0, z: 22, facing: FACING_TOWARD_SCREEN },
  companions: [
    { id: 'eu1', actorId: 'eu', x: -3, z: 24, facing: FACING_TOWARD_SCREEN },
  ],
  enemies: [
    { id: 'robo1', type: 'robot', x: 0, z: -28, facing: FACING_TOWARD_CAMERA, visible: false },
  ],
  scenery: [
    { prefab: 'driveInScreen', x: 0, z: -24 },
    { prefab: 'car', x: -22, z: -10, bodyColor: 0xc0392b },
    { prefab: 'car', x: -14, z: -10, bodyColor: 0x2e86c1 },
    { prefab: 'car', x: 14, z: -10, bodyColor: 0xf1c40f },
    { prefab: 'car', x: 22, z: -10, bodyColor: 0x27ae60 },
    { prefab: 'car', x: -18, z: 4, bodyColor: 0x8e44ad },
    { prefab: 'car', x: 18, z: 4, bodyColor: 0xe67e22 },
    { prefab: 'car', x: 24, z: 16, bodyColor: 0xecf0f1 },
    { prefab: 'snackBar', x: -14, z: 14 },
    { prefab: 'streetLamp', x: -26, z: 16 },
    { prefab: 'streetLamp', x: 26, z: 16 },
    { prefab: 'streetLamp', x: -26, z: -4 },
    { prefab: 'streetLamp', x: 26, z: -4 },
    { prefab: 'streetLamp', x: -16, z: -18 },
    { prefab: 'streetLamp', x: 16, z: -18 },
    { prefab: 'laneDash', x: 0, z: 18 },
    { prefab: 'laneDash', x: 0, z: 10 },
    { prefab: 'laneDash', x: 0, z: 2 },
    { prefab: 'laneDash', x: 0, z: -6 },
    { prefab: 'laneDash', x: 0, z: -14 },
  ],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'robotHalfLife',
      when: { type: 'enemyLifeBelow', actorId: 'robo1', ratio: HALF_LIFE_RATIO },
      cutscene: 'robotHalfLife',
      once: true,
    },
  ],
  cutscenes: { intro: level1Intro, robotHalfLife: level1RobotHalfLife, victory: level1Victory },
};
