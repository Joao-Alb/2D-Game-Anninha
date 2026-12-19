import { LEVEL5_MAP_ROWS, LEVEL5_LEGEND } from './level5Map.js';
import { LEVEL5_LAYERS, LEVEL5_PROPS, LEVEL5_LIGHTS } from './level5Backdrop.js';
import { level5Intro, level5RobotReveal, level5Victory } from './level5Cutscenes.js';
import {
  FRIEND_IDS,
  FRIEND_ACTOR_IDS,
  FRIEND_START_XS,
  CRAB_IDS,
  CRAB_SPAWNS,
  DUDA_ROBOT_ID,
  REINALDO_ROBOT_ID,
  DUDA_ID,
  REINALDO_ID,
  GROUND_Y,
  ARENA_FLOOR_Y,
  ARENA_ENTRANCE_X,
  ARENA_FRIEND_XS,
} from './level5Cast.js';
import { BEACH_TILE_TINT } from '../view.js';
import { FACING_LEFT, FACING_RIGHT } from '../actors.js';

const ARENA_AREA = { minX: ARENA_ENTRANCE_X, maxX: 100 };
const SKY_COLOR = 0x66abee;

const FRIENDS = FRIEND_IDS.map((id, index) => ({
  id,
  actorId: FRIEND_ACTOR_IDS[index],
  x: FRIEND_START_XS[index],
  y: GROUND_Y,
  facing: FACING_LEFT,
}));

const CRABS = CRAB_IDS.map((id, index) => ({
  id,
  type: 'crab',
  x: CRAB_SPAWNS[index].x,
  y: CRAB_SPAWNS[index].y,
  facing: FACING_LEFT,
}));

const ROBOTS = [
  { id: DUDA_ROBOT_ID, type: 'disguisedRobotDuda', x: ARENA_FRIEND_XS[DUDA_ID], y: ARENA_FLOOR_Y, facing: FACING_LEFT, visible: false },
  {
    id: REINALDO_ROBOT_ID,
    type: 'disguisedRobotReinaldo',
    x: ARENA_FRIEND_XS[REINALDO_ID],
    y: ARENA_FLOOR_Y,
    facing: FACING_LEFT,
    visible: false,
  },
];

export const platformerLevel5 = {
  id: 'level5',
  titleKey: 'level5Title',
  subtitleKey: 'level5Subtitle',
  skyColor: SKY_COLOR,
  tileTint: BEACH_TILE_TINT,
  map: { rows: LEVEL5_MAP_ROWS, legend: LEVEL5_LEGEND },
  layers: LEVEL5_LAYERS,
  props: LEVEL5_PROPS,
  lights: LEVEL5_LIGHTS,
  playerWeapon: 'waterGun',
  player: { actorId: 'ela', x: 7, y: GROUND_Y, facing: FACING_RIGHT },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: GROUND_Y, facing: FACING_RIGHT }],
  npcs: FRIENDS,
  enemies: [...CRABS, ...ROBOTS],
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'robotReveal',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'robotReveal',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level5VictoryTitle',
    victoryBodyKey: 'level5VictoryBody',
    defeatTitleKey: 'level5DefeatTitle',
    defeatBodyKey: 'level5DefeatBody',
  },
  cutscenes: {
    intro: level5Intro,
    robotReveal: level5RobotReveal,
    victory: level5Victory,
  },
};
