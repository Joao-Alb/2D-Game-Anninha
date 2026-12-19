import { LEVEL4_MAP_ROWS, LEVEL4_LEGEND } from './level4Map.js';
import { LEVEL4_LAYERS, LEVEL4_PROPS } from './level4Backdrop.js';
import { level4Intro, level4AmaruEntrance, level4MunaRescue, level4Victory } from './level4Cutscenes.js';
import { DAY_TILE_TINT } from '../view.js';
import { FACING_LEFT } from '../actors.js';

const START_GROUND_Y = 2;
const SUMMIT_Y = 8;
const ARENA_AREA = { minX: 74, maxX: 100 };
const AMARU_SPAWN_X = 94;
const WOMAN_SPAWN_X = 73.4;
const HALF_LIFE_RATIO = 0.5;
const THIN_AIR = { lifeLossPerSecond: 0.5, minLife: 35 };
const SKY_COLOR = 0x2f7fd6;

export const platformerLevel4 = {
  id: 'level4',
  titleKey: 'level4Title',
  subtitleKey: 'level4Subtitle',
  skyColor: SKY_COLOR,
  tileTint: DAY_TILE_TINT,
  thinAir: THIN_AIR,
  map: { rows: LEVEL4_MAP_ROWS, legend: LEVEL4_LEGEND },
  layers: LEVEL4_LAYERS,
  props: LEVEL4_PROPS,
  lights: [],
  playerWeapon: 'sling',
  player: { actorId: 'ela', x: 7, y: START_GROUND_Y, facing: 1 },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: START_GROUND_Y, facing: 1 }],
  npcs: [{ id: 'senhora1', actorId: 'senhora', x: WOMAN_SPAWN_X, y: SUMMIT_Y, facing: 1, visible: false }],
  enemies: [{ id: 'amaru1', type: 'amaru', x: AMARU_SPAWN_X, y: SUMMIT_Y, facing: FACING_LEFT, visible: false }],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'amaruEntrance',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'amaruEntrance',
      once: true,
    },
    {
      id: 'munaRescue',
      when: { type: 'enemyLifeBelow', actorId: 'amaru1', ratio: HALF_LIFE_RATIO },
      cutscene: 'munaRescue',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level4VictoryTitle',
    victoryBodyKey: 'level4VictoryBody',
    defeatTitleKey: 'level4DefeatTitle',
    defeatBodyKey: 'level4DefeatBody',
  },
  cutscenes: {
    intro: level4Intro,
    amaruEntrance: level4AmaruEntrance,
    munaRescue: level4MunaRescue,
    victory: level4Victory,
  },
};
