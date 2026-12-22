import { PIXEL_ATLASES } from './atlas.js';
import { TILE_PIXELS } from './view.js';
import {
  ANDEAN_WOMAN_STEP_SECONDS,
  ANDEAN_WOMAN_STEP_BOB_HEIGHT,
  AGUNE_CAR_STEP_SECONDS,
  AGUNE_CAR_STEP_BOB_HEIGHT,
  BEACH_FRIEND_STEP_SECONDS,
  BEACH_FRIEND_STEP_BOB_HEIGHT,
  SAUCER_BLINK_SECONDS,
  SAUCER_HOVER_BOB_HEIGHT,
  SABRINA_SINGING_STEP_SECONDS,
  SABRINA_SINGING_BOB_HEIGHT,
} from './animation.js';

export const FACING_RIGHT = 1;
export const FACING_LEFT = -1;
const CHARACTER_ART_FACING = FACING_LEFT;

const CHARACTER_SPRITE_TILES = {
  width: PIXEL_ATLASES.characters.tileWidth / TILE_PIXELS,
  height: PIXEL_ATLASES.characters.tileHeight / TILE_PIXELS,
};

function buildFriendActor(standingFrame, steppingFrame) {
  return {
    atlas: 'characters',
    frames: { idle: [standingFrame], walk: [standingFrame, steppingFrame], jump: [steppingFrame] },
    spriteTiles: CHARACTER_SPRITE_TILES,
    spriteBottomOffset: 0.08,
    artFacing: CHARACTER_ART_FACING,
  };
}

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
  amigoAmarelo: buildFriendActor(6, 7),
  amigoMarrom: buildFriendActor(9, 10),
  amigoCubo: buildFriendActor(11, 12),
  amigoDourado: buildFriendActor(13, 14),
  isa: buildFriendActor(6, 7),
  kayna: buildFriendActor(9, 10),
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
  duda: {
    spriteIds: ['dudaStepA', 'dudaStepB'],
    stepSeconds: BEACH_FRIEND_STEP_SECONDS,
    stepBobHeight: BEACH_FRIEND_STEP_BOB_HEIGHT,
  },
  reinaldo: {
    spriteIds: ['reinaldoStepA', 'reinaldoStepB'],
    stepSeconds: BEACH_FRIEND_STEP_SECONDS,
    stepBobHeight: BEACH_FRIEND_STEP_BOB_HEIGHT,
  },
  rodrigo: {
    spriteIds: ['rodrigoStepA', 'rodrigoStepB', 'rodrigoCrouched'],
    stepFrameCount: 2,
    sittingFrame: 2,
    stepSeconds: BEACH_FRIEND_STEP_SECONDS,
    stepBobHeight: BEACH_FRIEND_STEP_BOB_HEIGHT,
  },
  discoVoador: {
    spriteIds: ['saucerStepA', 'saucerStepB'],
    stepSeconds: SAUCER_BLINK_SECONDS,
    stepBobHeight: SAUCER_HOVER_BOB_HEIGHT,
    floating: true,
  },
  sabrinaCantando: {
    spriteIds: ['sabrinaSingingA', 'sabrinaSingingB'],
    stepSeconds: SABRINA_SINGING_STEP_SECONDS,
    stepBobHeight: SABRINA_SINGING_BOB_HEIGHT,
    floating: true,
  },
};

export const WALK_FRAME_SECONDS = 0.14;

export const SERPENT_MESH_KIND = 'serpent';

export const ACTOR_MESH_KINDS = {
  ela: 'atlas',
  eu: 'atlas',
  agune: 'atlas',
  amigoAmarelo: 'atlas',
  amigoMarrom: 'atlas',
  amigoCubo: 'atlas',
  amigoDourado: 'atlas',
  isa: 'atlas',
  kayna: 'atlas',
  taturana: 'caterpillar',
  robo: 'stepped',
  bandido: 'stepped',
  amaru: SERPENT_MESH_KIND,
  senhora: 'stepped',
  carroAgune: 'stepped',
  discoVoador: 'stepped',
  etzinho: 'stepped',
  et: 'stepped',
  duda: 'stepped',
  reinaldo: 'stepped',
  rodrigo: 'stepped',
  roboDuda: 'stepped',
  roboReinaldo: 'stepped',
  caranguejo: 'stepped',
  sabrinaCantando: 'stepped',
  sabrina: 'stepped',
  dancarino: 'stepped',
  dancarinoAlt: 'stepped',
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
  amigoAmarelo: 'friendName',
  amigoMarrom: 'friendName',
  amigoCubo: 'friendName',
  amigoDourado: 'friendName',
  isa: 'isaName',
  kayna: 'kaynaName',
  robo: 'robotName',
  taturana: 'caterpillarName',
  bandido: 'banditName',
  amaru: 'amaruName',
  senhora: 'andeanWomanName',
  carroAgune: 'aguneCarName',
  discoVoador: 'saucerName',
  etzinho: 'etzinhoName',
  et: 'etName',
  duda: 'dudaName',
  reinaldo: 'reinaldoName',
  rodrigo: 'rodrigoName',
  roboDuda: 'dudaRobotName',
  roboReinaldo: 'reinaldoRobotName',
  caranguejo: 'crabName',
  sabrinaCantando: 'sabrinaName',
  sabrina: 'sabrinaName',
  dancarino: 'dancerName',
  dancarinoAlt: 'dancerName',
};
