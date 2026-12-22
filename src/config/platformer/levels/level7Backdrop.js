import { GROUND_Y, STAGE_X, SIGN_BOTTOM_HEIGHT_TILES } from './level7Cast.js';

const LAMP_GLOW_Y = 6.4;
const LAMP_GLOW_COLOR = 0xffd98a;
const LAMP_XS = [16, 29, 42, 58, 73];
const FOOD_TRUCK_X = 53;
const STAGE_PINK = 0xff4fd8;
const STAGE_GREEN = 0x6cff5a;
const STAGE_PURPLE = 0xa85bff;

export const LEVEL7_LAYERS = [
  { id: 'sky', sprite: 'skyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'stars', sprite: 'stars', worldSpeed: 0.02, repeat: true, bottom: 5, order: 'stars' },
  { id: 'searchBeams', sprite: 'searchBeams', worldSpeed: 0.1, repeat: true, bottom: GROUND_Y, order: 'moon' },
  { id: 'farCity', sprite: 'cityFar', worldSpeed: 0.3, repeat: true, bottom: 2.4, order: 'farForest' },
  { id: 'nearCity', sprite: 'cityNear', worldSpeed: 0.6, repeat: true, bottom: 2.2, order: 'nearForest' },
];

const LAMP_PROPS = LAMP_XS.map((x) => ({ id: `lamp${x}`, sprites: ['streetLamp'], x, y: GROUND_Y, order: 'props' }));

export const LEVEL7_PROPS = [
  { id: 'stage', sprites: ['sabrinaStage'], x: STAGE_X, y: GROUND_Y, order: 'props' },
  { id: 'sign', sprites: ['sabrinaSign'], x: STAGE_X, y: GROUND_Y + SIGN_BOTTOM_HEIGHT_TILES, order: 'props' },
  { id: 'casesFirst', sprites: ['flightCasesPink'], x: 19, y: GROUND_Y, order: 'props' },
  { id: 'speakersFirst', sprites: ['speakerTowerGreen'], x: 25, y: GROUND_Y, order: 'props' },
  { id: 'casesSecond', sprites: ['flightCasesGreen'], x: 34, y: GROUND_Y, order: 'props' },
  { id: 'speakersSecond', sprites: ['speakerTowerPink'], x: 48, y: GROUND_Y, order: 'props' },
  { id: 'foodTruck', sprites: ['foodTruck'], x: FOOD_TRUCK_X, y: GROUND_Y, order: 'props' },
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

export const LEVEL7_LIGHTS = [
  { id: 'signGlow', x: STAGE_X, y: 10.4, radius: 6, color: 0xfff1c4, intensity: 0.22, flicker: true },
  { id: 'stageWashLeft', x: STAGE_X - 5, y: 5.5, radius: 5, color: STAGE_PINK, intensity: 0.2, flicker: true },
  { id: 'stageWashRight', x: STAGE_X + 5, y: 5.5, radius: 5, color: STAGE_PURPLE, intensity: 0.2, flicker: true },
  { id: 'stageFloorGlow', x: STAGE_X, y: 4, radius: 6, color: STAGE_PINK, intensity: 0.12, flicker: false },
  { id: 'greenSpotsLeft', x: STAGE_X - 5, y: 9.5, radius: 3, color: STAGE_GREEN, intensity: 0.16, flicker: true },
  { id: 'greenSpotsRight', x: STAGE_X + 5, y: 9.5, radius: 3, color: STAGE_GREEN, intensity: 0.16, flicker: true },
  { id: 'foodTruckGlow', x: FOOD_TRUCK_X, y: 4.5, radius: 4, color: 0xffcf70, intensity: 0.2, flicker: false },
  ...LAMP_LIGHTS,
];
