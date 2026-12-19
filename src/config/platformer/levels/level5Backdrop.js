const SPRITE_ORDER_BEHIND_GROUND = 'props';
const SPRITE_ORDER_ON_GROUND = 'frontProps';
const COBBLED_TILE_ROWS = 2;
const POOL_FLOOR_Y = 1;
const POOL_CENTER_X = 18;
const CLOUD_LAYER_BOTTOM = 9.5;
const SERRA_BOTTOM = 3;
const HILL_TOWN_BOTTOM = 2;
const CROSS_HILL_BOTTOM = 1;
const CROSS_HILL_SPEED = 0.3;
const ARENA_CAMERA_X = 84;
const CROSS_HILL_SCREEN_OFFSET = 4;
const CROSS_HILL_OFFSET_X = ARENA_CAMERA_X * CROSS_HILL_SPEED + CROSS_HILL_SCREEN_OFFSET;
const COBBLE_COLUMNS = 2;
const COBBLE_SPRITES = ['cobbleStripA', 'cobbleStripB'];
const COBBLED_ZONES = [
  { firstColumn: 0, lastColumn: 13, top: 2 },
  { firstColumn: 22, lastColumn: 29, top: 2 },
  { firstColumn: 30, lastColumn: 37, top: 3 },
  { firstColumn: 38, lastColumn: 45, top: 4 },
  { firstColumn: 46, lastColumn: 57, top: 5 },
  { firstColumn: 58, lastColumn: 99, top: 6 },
];
const LAMPS = [
  { x: 12.5, y: 2 },
  { x: 22.5, y: 2 },
  { x: 30.5, y: 3 },
  { x: 38.5, y: 4 },
  { x: 46.5, y: 5 },
  { x: 57.5, y: 5 },
  { x: 58.5, y: 6 },
  { x: 78.5, y: 6 },
];
const LAMP_LANTERN_HEIGHT = 3.6;
const LAMP_GLOW_COLOR = 0xffd98a;
const CHURCH_X = 52;
const CHURCH_GROUND_Y = 5;
const CHURCH_WINDOW_HEIGHT = 3.4;
const CROSS_X = 96.5;
const ARENA_GROUND_Y = 6;

export const LEVEL5_LAYERS = [
  { id: 'sky', sprite: 'duskSkyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'clouds', sprite: 'duskClouds', worldSpeed: 0.04, repeat: true, bottom: CLOUD_LAYER_BOTTOM, order: 'stars' },
  { id: 'serra', sprite: 'serraFar', worldSpeed: 0.12, repeat: true, bottom: SERRA_BOTTOM, order: 'moon' },
  {
    id: 'crossHill',
    sprite: 'crossHill',
    worldSpeed: CROSS_HILL_SPEED,
    repeat: false,
    offsetX: CROSS_HILL_OFFSET_X,
    bottom: CROSS_HILL_BOTTOM,
    order: 'farForest',
  },
  { id: 'hillTown', sprite: 'hillTown', worldSpeed: 0.5, repeat: true, bottom: HILL_TOWN_BOTTOM, order: 'nearForest' },
];

function buildCobbleProps(zone, zoneIndex) {
  const stripCount = (zone.lastColumn - zone.firstColumn + 1) / COBBLE_COLUMNS;
  return Array.from({ length: stripCount }, (_, strip) => ({
    id: `cobble${zoneIndex}_${strip}`,
    sprites: [COBBLE_SPRITES[strip % COBBLE_SPRITES.length]],
    x: zone.firstColumn + strip * COBBLE_COLUMNS + COBBLE_COLUMNS / 2,
    y: zone.top - COBBLED_TILE_ROWS,
    order: SPRITE_ORDER_ON_GROUND,
  }));
}

const SCENERY = [
  { id: 'waterfall', sprites: ['waterfallA', 'waterfallB'], x: POOL_CENTER_X, y: POOL_FLOOR_Y },
  { id: 'houseStart', sprites: ['houseSalmon'], x: 3, y: 2 },
  { id: 'shopSquare', sprites: ['shopMustard'], x: 26, y: 2 },
  { id: 'houseSlope', sprites: ['houseLilac'], x: 34, y: 3 },
  { id: 'slabsLow', sprites: ['quartzSlabsLow'], x: 41.5, y: 4 },
  { id: 'church', sprites: ['yellowChurch'], x: CHURCH_X, y: CHURCH_GROUND_Y },
  { id: 'houseTall', sprites: ['houseTeal'], x: 61, y: 6 },
  { id: 'slabsTall', sprites: ['quartzSlabsTall'], x: 65, y: ARENA_GROUND_Y },
  { id: 'shopCorner', sprites: ['shopGreen'], x: 69, y: 6 },
  { id: 'slabsArena', sprites: ['quartzSlabsLow'], x: 74, y: ARENA_GROUND_Y },
  { id: 'hilltopCross', sprites: ['hilltopCross'], x: CROSS_X, y: ARENA_GROUND_Y },
];

const LAMP_PROPS = LAMPS.map(({ x, y }) => ({ id: `lamp${x}`, sprites: ['streetLamp'], x, y }));

const PROPS_BEHIND_GROUND = [...SCENERY, ...LAMP_PROPS].map((prop) => ({ ...prop, order: SPRITE_ORDER_BEHIND_GROUND }));

export const LEVEL5_PROPS = [...PROPS_BEHIND_GROUND, ...COBBLED_ZONES.flatMap(buildCobbleProps)];

const LAMP_LIGHTS = LAMPS.map(({ x, y }) => ({
  id: `lampGlow${x}`,
  x,
  y: y + LAMP_LANTERN_HEIGHT,
  radius: 3.2,
  color: LAMP_GLOW_COLOR,
  intensity: 0.35,
  flicker: false,
}));

export const LEVEL5_LIGHTS = [
  {
    id: 'churchGlow',
    x: CHURCH_X,
    y: CHURCH_GROUND_Y + CHURCH_WINDOW_HEIGHT,
    radius: 6,
    color: LAMP_GLOW_COLOR,
    intensity: 0.18,
    flicker: false,
  },
  ...LAMP_LIGHTS,
];
