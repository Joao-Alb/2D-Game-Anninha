import { LEVEL2_MAP_ROWS, LEVEL2_LEGEND } from './level2Map.js';
import { LEVEL2_LAYERS, LEVEL2_PROPS, LEVEL2_LIGHTS } from './level2Backdrop.js';
import { level2Intro, level2Proposal, level2CaterpillarHalfLife, level2Victory } from './level2Cutscenes.js';

const GROUND_Y = 3;
const HALF_LIFE_RATIO = 0.5;
const BENCHES_AREA = { minX: 76, maxX: 98 };

export const platformerLevel2 = {
  id: 'level2',
  titleKey: 'level2Title',
  subtitleKey: 'level2Subtitle',
  skyColor: 0x050816,
  map: { rows: LEVEL2_MAP_ROWS, legend: LEVEL2_LEGEND },
  layers: LEVEL2_LAYERS,
  props: LEVEL2_PROPS,
  lights: LEVEL2_LIGHTS,
  playerWeapon: 'skewer',
  player: { actorId: 'ela', x: 10.2, y: GROUND_Y, facing: 1 },
  companions: [{ id: 'eu1', actorId: 'eu', x: 8, y: GROUND_Y, facing: 1 }],
  enemies: [{ id: 'taturana1', type: 'caterpillar', x: 52, y: GROUND_Y, facing: 1, visible: false }],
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
