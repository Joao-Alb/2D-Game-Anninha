export const TILE_PIXELS = 18;
export const TARGET_VIEW_HEIGHT_PIXELS = 252;
export const PIXEL_ART_PIXEL_RATIO = 1;
export const CAMERA_DEPTH = 100;
export const CAMERA_FOLLOW_SPEED = 5;
export const CAMERA_LOOK_AHEAD = 2.5;
export const CAMERA_FIGHT_LOOK_AHEAD = 5;
export const CAMERA_BOTTOM_OFFSET = 1;
export const CAMERA_TOP_MARGIN = 2;
export const CAMERA_SETTLE_SPEED = 3;
export const CAMERA_SNAP_PIXELS = TILE_PIXELS;
export const ATLAS_UV_INSET_TEXELS = 0.02;
export const MAX_VIEW_HALF_WIDTH = 40;
export const PARALLAX_VIEW_WIDTH_FACTOR = 4;

export const RENDER_ORDER = {
  sky: 0,
  stars: 1,
  moon: 2,
  farForest: 3,
  nearForest: 4,
  houseGlow: 5,
  props: 6,
  tiles: 7,
  frontProps: 8,
  enemy: 9,
  companion: 10,
  player: 11,
  projectiles: 12,
  particles: 13,
  glow: 14,
};

export const RENDER_ORDER_BY_ROLE = {
  player: RENDER_ORDER.player,
  companion: RENDER_ORDER.companion,
  npc: RENDER_ORDER.companion,
  enemy: RENDER_ORDER.enemy,
};

export const NIGHT_TILE_TINT = 0x9fb0ee;
export const DAY_TILE_TINT = 0xffffff;
export const DUSK_TILE_TINT = 0xd8bfd0;
export const BEACH_TILE_TINT = 0xffe9b8;
export const HIT_TINT_COLOR = 0xff3a2a;
export const GLOW_TEXTURE_PIXELS = 64;
export const GLOW_FLICKER_SECONDS = 0.35;
export const GLOW_FLICKER_AMOUNT = 0.18;
export const FLAME_FRAME_SECONDS = 0.16;
