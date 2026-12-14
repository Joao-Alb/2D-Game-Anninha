import { TILE_PIXELS } from './view.js';

const CHARACTER_FRAME_PIXELS = 24;

export const PIXEL_ATLASES = {
  tiles: { url: '/assets/pixel/tiles.png', tileWidth: TILE_PIXELS, tileHeight: TILE_PIXELS, columns: 20, rows: 9 },
  characters: {
    url: '/assets/pixel/characters.png',
    tileWidth: CHARACTER_FRAME_PIXELS,
    tileHeight: CHARACTER_FRAME_PIXELS,
    columns: 9,
    rows: 3,
  },
};
