import { LEVEL3_MAP_ROWS, LEVEL3_LEGEND } from './level3Map.js';
import { LEVEL3_LAYERS, LEVEL3_PROPS, LEVEL3_LIGHTS } from './level3Backdrop.js';
import { level3Intro, level3BanditEntrance, level3Victory } from './level3Cutscenes.js';
import { BANDIT_IDS, CAR_SPAWN_X, AGUNE_DOOR_X } from './level3Cast.js';
import { FACING_LEFT } from '../actors.js';

const GROUND_Y = 3;
const ARENA_AREA = { minX: 65, maxX: 100 };
const BANDIT_SPAWN_XS = [90, 92, 94, 96, 98];

const BANDITS = BANDIT_IDS.map((id, index) => ({
  id,
  type: 'bandit',
  x: BANDIT_SPAWN_XS[index],
  y: GROUND_Y,
  facing: FACING_LEFT,
  visible: false,
}));

export const platformerLevel3 = {
  id: 'level3',
  titleKey: 'level3Title',
  subtitleKey: 'level3Subtitle',
  skyColor: 0x070b1c,
  map: { rows: LEVEL3_MAP_ROWS, legend: LEVEL3_LEGEND },
  layers: LEVEL3_LAYERS,
  props: LEVEL3_PROPS,
  lights: LEVEL3_LIGHTS,
  playerWeapon: 'pistol',
  player: { actorId: 'ela', x: 7, y: GROUND_Y, facing: 1 },
  companions: [{ id: 'eu1', actorId: 'eu', x: 5, y: GROUND_Y, facing: 1 }],
  npcs: [
    { id: 'carro1', actorId: 'carroAgune', x: CAR_SPAWN_X, y: GROUND_Y, facing: FACING_LEFT, visible: false },
    { id: 'agune1', actorId: 'agune', x: AGUNE_DOOR_X, y: GROUND_Y, facing: FACING_LEFT, visible: false },
  ],
  enemies: BANDITS,
  objective: { type: 'defeatAllEnemies' },
  triggers: [
    {
      id: 'banditEntrance',
      when: { type: 'playerInArea', area: ARENA_AREA },
      cutscene: 'banditEntrance',
      once: true,
    },
  ],
  messages: {
    victoryTitleKey: 'level3VictoryTitle',
    victoryBodyKey: 'level3VictoryBody',
    defeatTitleKey: 'level3DefeatTitle',
    defeatBodyKey: 'level3DefeatBody',
  },
  cutscenes: {
    intro: level3Intro,
    banditEntrance: level3BanditEntrance,
    victory: level3Victory,
  },
};
