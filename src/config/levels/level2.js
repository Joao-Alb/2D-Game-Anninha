import { level2Intro, level2Proposal, level2CaterpillarHalfLife, level2Victory } from './level2Cutscenes.js';
import { LEVEL2_GARDEN_SCENERY, LEVEL2_HEDGES, LEVEL2_BACKDROP } from './level2Scenery.js';
import { LEVEL2_FOREST } from './level2Forest.js';

const FACING_TOWARD_BACKGROUND = Math.PI;
const HALF_LIFE_RATIO = 0.5;
const BENCHES_AREA = { minX: 5.5, maxX: 16, minZ: -15.5, maxZ: -4 };
const CATERPILLAR_START_FACING = 0;

export const level2 = {
  id: 'level2',
  titleKey: 'level2Title',
  subtitleKey: 'level2Subtitle',
  skyColor: 0x070b1c,
  groundColor: 0x1f3d26,
  groundSize: 100,
  bounds: { minX: -18, maxX: 18, minZ: -17.6, maxZ: 17.6 },
  playerWeapon: 'skewer',
  player: { actorId: 'ela', x: -1.5, z: 12, facing: FACING_TOWARD_BACKGROUND },
  companions: [
    { id: 'eu1', actorId: 'eu', x: -5, z: 13, facing: FACING_TOWARD_BACKGROUND },
  ],
  enemies: [
    { id: 'taturana1', type: 'caterpillar', x: -13.2, z: -11, facing: CATERPILLAR_START_FACING, visible: false },
  ],
  scenery: [...LEVEL2_GARDEN_SCENERY, ...LEVEL2_HEDGES, ...LEVEL2_FOREST, ...LEVEL2_BACKDROP],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'proposal',
      when: { type: 'playerInArea', area: BENCHES_AREA },
      cutscene: 'proposal',
      once: true,
    },
    {
      id: 'caterpillarHalfLife',
      when: { type: 'enemyLifeBelow', actorId: 'taturana1', ratio: HALF_LIFE_RATIO },
      cutscene: 'caterpillarHalfLife',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level2VictoryTitle',
    victoryBodyKey: 'level2VictoryBody',
    defeatTitleKey: 'level2DefeatTitle',
    defeatBodyKey: 'level2DefeatBody',
  },
  cutscenes: {
    intro: level2Intro,
    proposal: level2Proposal,
    caterpillarHalfLife: level2CaterpillarHalfLife,
    victory: level2Victory,
  },
};
