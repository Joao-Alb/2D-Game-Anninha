import { PIXEL_ATLASES } from './atlas.js';
import { TILE_PIXELS } from './view.js';
import {
  ANDEAN_WOMAN_STEP_SECONDS,
  ANDEAN_WOMAN_STEP_BOB_HEIGHT,
  AGUNE_CAR_STEP_SECONDS,
  AGUNE_CAR_STEP_BOB_HEIGHT,
} from './animation.js';

export const FACING_RIGHT = 1;
export const FACING_LEFT = -1;
const CHARACTER_ART_FACING = FACING_LEFT;

const CHARACTER_SPRITE_TILES = {
  width: PIXEL_ATLASES.characters.tileWidth / TILE_PIXELS,
  height: PIXEL_ATLASES.characters.tileHeight / TILE_PIXELS,
};

export const PLATFORMER_ACTORS = {
  ela: {
    atlas: 'characters',
    frames: { idle: [4], walk: [4, 5], jump: [5] },
    spriteTiles: CHARACTER_SPRITE_TILES,
    spriteBottomOffset: 0.08,
    artFacing: CHARACTER_ART_FACING,
  },
  eu: {
    atlas: 'characters',
    frames: { idle: [2], walk: [2, 3], jump: [3] },
    spriteTiles: CHARACTER_SPRITE_TILES,
    spriteBottomOffset: 0.08,
    artFacing: CHARACTER_ART_FACING,
  },
  agune: {
    atlas: 'characters',
    frames: { idle: [0], walk: [0, 1], jump: [1] },
    spriteTiles: CHARACTER_SPRITE_TILES,
    spriteBottomOffset: 0.08,
    artFacing: CHARACTER_ART_FACING,
  },
};

export const DRAWN_ACTORS = {
  senhora: {
    spriteIds: ['andeanWomanStepA', 'andeanWomanStepB'],
    stepSeconds: ANDEAN_WOMAN_STEP_SECONDS,
    stepBobHeight: ANDEAN_WOMAN_STEP_BOB_HEIGHT,
  },
  carroAgune: {
    spriteIds: ['aguneCarStepA', 'aguneCarStepB'],
    stepSeconds: AGUNE_CAR_STEP_SECONDS,
    stepBobHeight: AGUNE_CAR_STEP_BOB_HEIGHT,
  },
};

export const WALK_FRAME_SECONDS = 0.14;

export const SERPENT_MESH_KIND = 'serpent';

export const ACTOR_MESH_KINDS = {
  ela: 'atlas',
  eu: 'atlas',
  agune: 'atlas',
  taturana: 'caterpillar',
  robo: 'stepped',
  bandido: 'stepped',
  amaru: SERPENT_MESH_KIND,
  senhora: 'stepped',
  carroAgune: 'stepped',
};

export const PLAYER_ID = 'player';

export const ACTOR_ROLES = {
  player: 'player',
  companion: 'companion',
  npc: 'npc',
  enemy: 'enemy',
};

export const ACTOR_NAME_KEYS = {
  ela: 'elaName',
  eu: 'euName',
  agune: 'aguneName',
  robo: 'robotName',
  taturana: 'caterpillarName',
  bandido: 'banditName',
  amaru: 'amaruName',
  senhora: 'andeanWomanName',
  carroAgune: 'aguneCarName',
};
