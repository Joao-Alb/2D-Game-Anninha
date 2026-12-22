import { LEVEL7_MAP_ROWS, LEVEL7_LEGEND } from './level7Map.js';
import { LEVEL7_LAYERS, LEVEL7_PROPS, LEVEL7_LIGHTS } from './level7Backdrop.js';
import { level7Intro, level7SabrinaEntrance, level7Victory } from './level7Cutscenes.js';
import {
  GROUND_Y,
  STAGE_X,
  STAGE_DECK_Y,
  ARENA_ENTRANCE_X,
  SINGER_ID,
  SABRINA_ID,
  SABRINA_LANDING_X,
  DANCER_IDS,
  DANCER_TYPE_IDS,
  DANCER_SPAWN_XS,
} from './level7Cast.js';
import { FACING_LEFT, FACING_RIGHT } from '../actors.js';

const ARENA_AREA = { minX: ARENA_ENTRANCE_X, maxX: 100 };

const SINGER = { id: SINGER_ID, actorId: 'sabrinaCantando', x: STAGE_X, y: STAGE_DECK_Y, facing: FACING_LEFT };

const SABRINA = { id: SABRINA_ID, type: 'sabrina', x: SABRINA_LANDING_X, y: GROUND_Y, facing: FACING_LEFT, visible: false };

const DANCERS = DANCER_IDS.map((id, index) => ({
  id,
  type: DANCER_TYPE_IDS[index],
  x: DANCER_SPAWN_XS[index],
  y: GROUND_Y,
  facing: FACING_LEFT,
  visible: false,
}));

export const platformerLevel7 = {
  id: 'level7',
  titleKey: 'level7Title',
  subtitleKey: 'level7Subtitle',
  skyColor: 0x070b1c,
  map: { rows: LEVEL7_MAP_ROWS, legend: LEVEL7_LEGEND },
  layers: LEVEL7_LAYERS,
  props: LEVEL7_PROPS,
  lights: LEVEL7_LIGHTS,
  playerWeapon: 'pistol',
  player: { actorId: 'ela', x: 7, y: GROUND_Y, facing: FACING_RIGHT },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: GROUND_Y, facing: FACING_RIGHT }],
  npcs: [SINGER],
  enemies: [SABRINA, ...DANCERS],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'sabrinaEntrance',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'sabrinaEntrance',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level7VictoryTitle',
    victoryBodyKey: 'level7VictoryBody',
    defeatTitleKey: 'level7DefeatTitle',
    defeatBodyKey: 'level7DefeatBody',
  },
  cutscenes: {
    intro: level7Intro,
    sabrinaEntrance: level7SabrinaEntrance,
    victory: level7Victory,
  },
};
