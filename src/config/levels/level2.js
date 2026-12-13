import { level2Intro, level2Proposal, level2CalendarHalfLife, level2Victory } from './level2Cutscenes.js';
import { LEVEL2_GARDEN_SCENERY, LEVEL2_HEDGES, LEVEL2_FOREST } from './level2Scenery.js';

const FACING_TOWARD_BACKGROUND = Math.PI;
const FACING_TOWARD_CAMERA = 0;
const HALF_LIFE_RATIO = 0.5;
const BENCHES_AREA = { minX: 2, maxX: 14, minZ: -8, maxZ: 4 };

export const level2 = {
  id: 'level2',
  titleKey: 'level2Title',
  subtitleKey: 'level2Subtitle',
  skyColor: 0x070b1c,
  groundColor: 0x1f3d26,
  groundSize: 140,
  bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
  playerWeapon: 'skewer',
  player: { actorId: 'ela', x: 0, z: 22, facing: FACING_TOWARD_BACKGROUND },
  companions: [
    { id: 'eu1', actorId: 'eu', x: -3, z: 24, facing: FACING_TOWARD_BACKGROUND },
  ],
  enemies: [
    { id: 'calendario1', type: 'calendar', x: 12, z: -29.2, facing: FACING_TOWARD_CAMERA, visible: false },
  ],
  scenery: [...LEVEL2_GARDEN_SCENERY, ...LEVEL2_HEDGES, ...LEVEL2_FOREST],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'proposal',
      when: { type: 'playerInArea', area: BENCHES_AREA },
      cutscene: 'proposal',
      once: true,
    },
    {
      id: 'calendarHalfLife',
      when: { type: 'enemyLifeBelow', actorId: 'calendario1', ratio: HALF_LIFE_RATIO },
      cutscene: 'calendarHalfLife',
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
    calendarHalfLife: level2CalendarHalfLife,
    victory: level2Victory,
  },
};
