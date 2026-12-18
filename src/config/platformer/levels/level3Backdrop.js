import { TILE_PIXELS } from '../view.js';

const GROUND_TOP = 3;
const VENUE_X = 9;
const STAGE_FLOOR_HEIGHT_PIXELS = 20;
const STAGE_TOP = GROUND_TOP + STAGE_FLOOR_HEIGHT_PIXELS / TILE_PIXELS;
const VENUE_HEIGHT_TILES = 7;
const BUS_STOP_X = 53;
const LAMP_GLOW_Y = 6.4;
const LAMP_GLOW_COLOR = 0xffd98a;
const LAMP_XS = [16, 29, 57, 74, 90];

export const LEVEL3_LAYERS = [
  { id: 'sky', sprite: 'skyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'stars', sprite: 'stars', worldSpeed: 0.02, repeat: true, bottom: 5, order: 'stars' },
  { id: 'moon', sprite: 'moon', worldSpeed: 0.03, repeat: false, offsetX: 8, bottom: 10.5, order: 'moon' },
  { id: 'farCity', sprite: 'cityFar', worldSpeed: 0.3, repeat: true, bottom: 2.4, order: 'farForest' },
  { id: 'nearCity', sprite: 'cityNear', worldSpeed: 0.6, repeat: true, bottom: 2.2, order: 'nearForest' },
];

const LAMP_PROPS = LAMP_XS.map((x) => ({ id: `lamp${x}`, sprites: ['streetLamp'], x, y: GROUND_TOP, order: 'props' }));

export const LEVEL3_PROPS = [
  { id: 'venue', sprites: ['showVenue'], x: VENUE_X, y: GROUND_TOP, order: 'props' },
  { id: 'stage', sprites: ['showStage'], x: VENUE_X, y: GROUND_TOP, order: 'props' },
  { id: 'dojaCat', sprites: ['dojaCatOnStage'], x: VENUE_X, y: STAGE_TOP, order: 'props' },
  { id: 'neonCat', sprites: ['neonCatSign'], x: VENUE_X, y: GROUND_TOP + VENUE_HEIGHT_TILES, order: 'props' },
  { id: 'carRed', sprites: ['carRed'], x: 19, y: GROUND_TOP, order: 'props' },
  { id: 'carYellow', sprites: ['carYellow'], x: 25, y: GROUND_TOP, order: 'props' },
  { id: 'carWhite', sprites: ['carWhite'], x: 34, y: GROUND_TOP, order: 'props' },
  { id: 'carBlue', sprites: ['carBlue'], x: 48, y: GROUND_TOP, order: 'props' },
  { id: 'busStop', sprites: ['busStop'], x: BUS_STOP_X, y: GROUND_TOP, order: 'props' },
  ...LAMP_PROPS,
];

const LAMP_LIGHTS = LAMP_XS.map((x) => ({
  id: `lampGlow${x}`,
  x,
  y: LAMP_GLOW_Y,
  radius: 3.2,
  color: LAMP_GLOW_COLOR,
  intensity: 0.35,
  flicker: false,
}));

export const LEVEL3_LIGHTS = [
  { id: 'marqueeGlow', x: VENUE_X, y: 8.6, radius: 8, color: 0xff4fd8, intensity: 0.3, flicker: true },
  { id: 'catGlow', x: VENUE_X, y: 11, radius: 3.5, color: 0xff4fd8, intensity: 0.3, flicker: true },
  { id: 'stageFloorGlow', x: VENUE_X, y: 4.2, radius: 5, color: 0xff7be6, intensity: 0.14, flicker: false },
  { id: 'stageGlowLeft', x: 4.2, y: 5.6, radius: 3.2, color: 0x4fe8ff, intensity: 0.14, flicker: true },
  { id: 'stageGlowRight', x: 13.8, y: 5.6, radius: 3.2, color: 0xa85bff, intensity: 0.16, flicker: true },
  { id: 'busStopGlow', x: BUS_STOP_X, y: 4.5, radius: 4, color: 0x8fd3ff, intensity: 0.18, flicker: false },
  ...LAMP_LIGHTS,
];
