import { PIXEL_ATLASES } from './atlas.js';
import { TILE_PIXELS } from './view.js';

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
  },
  eu: {
    atlas: 'characters',
    frames: { idle: [2], walk: [2, 3], jump: [3] },
    spriteTiles: CHARACTER_SPRITE_TILES,
    spriteBottomOffset: 0.08,
  },
};

export const WALK_FRAME_SECONDS = 0.14;
export const FACING_RIGHT = 1;

export const ACTOR_MESH_KINDS = {
  ela: 'atlas',
  eu: 'atlas',
  taturana: 'caterpillar',
  robo: 'robot',
};

export const PLAYER_ID = 'player';

export const ACTOR_ROLES = {
  player: 'player',
  companion: 'companion',
  enemy: 'enemy',
};

export const ACTOR_NAME_KEYS = {
  ela: 'elaName',
  eu: 'euName',
  robo: 'robotName',
  taturana: 'caterpillarName',
};
