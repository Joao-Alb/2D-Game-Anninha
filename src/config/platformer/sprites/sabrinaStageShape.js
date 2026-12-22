export const BLACK = '#06060c';
export const WALL_EDGE = '#1b1b28';
export const WHITE = '#e9ecf6';
export const WHITE_SHADE = '#b8bfd2';
export const WHITE_DARK = '#8a93ac';
export const GREEN_LED = '#3dff7a';

export const STAGE_WIDTH = 288;
export const STAGE_HEIGHT = 180;
export const FLOOR_TOP = 168;
export const DECK_TOP = 108;
export const DECK_THICKNESS = 6;
export const TOWER_XS = [14, 224];
export const TOWER_WIDTH = 50;
export const CURTAIN_TOP = 114;

export function railingRects(x, width, top, bottom, postStep) {
  const postCount = Math.floor(width / postStep) + 1;
  const posts = Array.from({ length: postCount }, (_, index) => [x + index * postStep, top, 2, bottom - top, WHITE]);
  return [...posts, [x - 2, top, width + 4, 3, WHITE], [x - 2, top + 10, width + 4, 2, WHITE_SHADE]];
}
