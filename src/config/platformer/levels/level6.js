import { LEVEL6_MAP_ROWS, LEVEL6_LEGEND } from './level6Map.js';
import { LEVEL6_LAYERS, LEVEL6_PROPS, LEVEL6_LIGHTS } from './level6Backdrop.js';
import { level6Intro, level6SaucerEntrance, level6Victory } from './level6Cutscenes.js';
import {
  FRIEND_IDS,
  FRIEND_ACTOR_IDS,
  FRIEND_START_XS,
  ETZINHO_IDS,
  ETZINHO_SPAWNS,
  SAUCER_ID,
  ET_ID,
  ARENA_FLOOR_Y,
  ARENA_ENTRANCE_X,
  SAUCER_HOVER_X,
  SAUCER_HIDING_Y,
} from './level6Cast.js';
import { DUSK_TILE_TINT } from '../view.js';
import { FACING_LEFT, FACING_RIGHT } from '../actors.js';

const START_GROUND_Y = 2;
const ARENA_AREA = { minX: ARENA_ENTRANCE_X, maxX: 100 };
const ET_SPAWN_X = 90;
const SKY_COLOR = 0x8074c0;

const FRIENDS = FRIEND_IDS.map((id, index) => ({
  id,
  actorId: FRIEND_ACTOR_IDS[index],
  x: FRIEND_START_XS[index],
  y: START_GROUND_Y,
  facing: FACING_LEFT,
}));

const SAUCER = { id: SAUCER_ID, actorId: 'discoVoador', x: SAUCER_HOVER_X, y: SAUCER_HIDING_Y, facing: FACING_LEFT, visible: false };

const ETZINHOS = ETZINHO_IDS.map((id, index) => ({
  id,
  type: 'etzinho',
  x: ETZINHO_SPAWNS[index].x,
  y: ETZINHO_SPAWNS[index].y,
  facing: FACING_LEFT,
}));

const BOSS = { id: ET_ID, type: 'et', x: ET_SPAWN_X, y: ARENA_FLOOR_Y, facing: FACING_LEFT, visible: false };

export const platformerLevel6 = {
  id: 'level6',
  titleKey: 'level6Title',
  subtitleKey: 'level6Subtitle',
  skyColor: SKY_COLOR,
  tileTint: DUSK_TILE_TINT,
  map: { rows: LEVEL6_MAP_ROWS, legend: LEVEL6_LEGEND },
  layers: LEVEL6_LAYERS,
  props: LEVEL6_PROPS,
  lights: LEVEL6_LIGHTS,
  playerWeapon: 'quartzChip',
  player: { actorId: 'ela', x: 7, y: START_GROUND_Y, facing: FACING_RIGHT },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: START_GROUND_Y, facing: FACING_RIGHT }],
  npcs: [...FRIENDS, SAUCER],
  enemies: [...ETZINHOS, BOSS],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'saucerEntrance',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'saucerEntrance',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level6VictoryTitle',
    victoryBodyKey: 'level6VictoryBody',
    defeatTitleKey: 'level6DefeatTitle',
    defeatBodyKey: 'level6DefeatBody',
  },
  cutscenes: {
    intro: level6Intro,
    saucerEntrance: level6SaucerEntrance,
    victory: level6Victory,
  },
};
