import { STAGE_HEIGHT, DECK_TOP } from '../sprites/sabrinaStageShape.js';
import { TILE_PIXELS } from '../view.js';

export const GROUND_Y = 3;
export const STAGE_X = 90;
export const STAGE_DECK_HEIGHT_TILES = (STAGE_HEIGHT - DECK_TOP) / TILE_PIXELS;
export const STAGE_DECK_Y = GROUND_Y + STAGE_DECK_HEIGHT_TILES;
export const SIGN_BOTTOM_HEIGHT_TILES = 6;
export const ARENA_ENTRANCE_X = 72;

export const SINGER_ID = 'sabrinaPalco1';
export const SABRINA_ID = 'sabrina1';
export const SABRINA_LANDING_X = 88;

export const DANCER_IDS = ['dancarino1', 'dancarino2', 'dancarino3', 'dancarino4'];
export const DANCER_TYPE_IDS = ['dancer', 'dancerAlt', 'dancer', 'dancerAlt'];
export const DANCER_SPAWN_XS = [83.8, 85.2, 94.8, 96.2];
export const DANCER_ARENA_XS = [79, 82, 91.5, 93.5];
