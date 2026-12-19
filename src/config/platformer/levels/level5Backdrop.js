const SPRITE_ORDER_BEHIND_GROUND = 'props';
const SPRITE_ORDER_ON_GROUND = 'frontProps';
const SAND_STRIP_ROWS = 3;
const SAND_STRIP_COLUMNS = 2;
const SAND_SPRITES = ['sandStripA', 'sandStripB'];
const SAND_ZONES = [
  { firstColumn: 0, lastColumn: 23, top: 3 },
  { firstColumn: 24, lastColumn: 31, top: 4 },
  { firstColumn: 32, lastColumn: 47, top: 3 },
  { firstColumn: 48, lastColumn: 57, top: 4 },
  { firstColumn: 58, lastColumn: 99, top: 3 },
];
const CLOUD_LAYER_BOTTOM = 9.5;
const HILLS_BOTTOM = 5.5;
const SEA_BOTTOM = 3;
const BASE_GROUND_Y = 3;
const DUNE_GROUND_Y = 4;
const KIOSK_X = 71.7;

export const LEVEL5_LAYERS = [
  { id: 'sky', sprite: 'daySkyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'clouds', sprite: 'dayClouds', worldSpeed: 0.04, repeat: true, bottom: CLOUD_LAYER_BOTTOM, order: 'stars' },
  { id: 'coastHills', sprite: 'coastHills', worldSpeed: 0.08, repeat: true, bottom: HILLS_BOTTOM, order: 'moon' },
  { id: 'sea', sprite: 'beachSea', worldSpeed: 0.15, repeat: true, bottom: SEA_BOTTOM, order: 'farForest' },
];

function buildSandProps(zone, zoneIndex) {
  const stripCount = (zone.lastColumn - zone.firstColumn + 1) / SAND_STRIP_COLUMNS;
  return Array.from({ length: stripCount }, (_, strip) => ({
    id: `sand${zoneIndex}_${strip}`,
    sprites: [SAND_SPRITES[strip % SAND_SPRITES.length]],
    x: zone.firstColumn + strip * SAND_STRIP_COLUMNS + SAND_STRIP_COLUMNS / 2,
    y: zone.top - SAND_STRIP_ROWS,
    order: SPRITE_ORDER_ON_GROUND,
  }));
}

const SCENERY = [
  { id: 'palmStart', sprites: ['coconutPalmTall'], x: 3, y: BASE_GROUND_Y },
  { id: 'towelStart', sprites: ['beachTowel'], x: 16, y: BASE_GROUND_Y },
  { id: 'umbrellaStart', sprites: ['beachUmbrellaRed'], x: 19, y: BASE_GROUND_Y },
  { id: 'chairStart', sprites: ['beachChair'], x: 20.5, y: BASE_GROUND_Y },
  { id: 'palmBeforeDune', sprites: ['coconutPalmShort'], x: 22.5, y: BASE_GROUND_Y },
  { id: 'umbrellaDune', sprites: ['beachUmbrellaBlue'], x: 28, y: DUNE_GROUND_Y },
  { id: 'palmAfterDune', sprites: ['coconutPalmTall'], x: 34, y: BASE_GROUND_Y },
  { id: 'rock', sprites: ['beachRock'], x: 40, y: BASE_GROUND_Y },
  { id: 'umbrellaRock', sprites: ['beachUmbrellaYellow'], x: 45, y: BASE_GROUND_Y },
  { id: 'towelRock', sprites: ['beachTowel'], x: 47, y: BASE_GROUND_Y },
  { id: 'palmSecondDune', sprites: ['coconutPalmTall'], x: 51, y: DUNE_GROUND_Y },
  { id: 'palmSecondDuneShort', sprites: ['coconutPalmShort'], x: 55, y: DUNE_GROUND_Y },
  { id: 'umbrellaKiosk', sprites: ['beachUmbrellaRed'], x: 62, y: BASE_GROUND_Y },
  { id: 'palmKiosk', sprites: ['coconutPalmShort'], x: 65, y: BASE_GROUND_Y },
  { id: 'kiosk', sprites: ['beachKiosk'], x: KIOSK_X, y: BASE_GROUND_Y },
  { id: 'umbrellaArena', sprites: ['beachUmbrellaBlue'], x: 96, y: BASE_GROUND_Y },
  { id: 'palmArena', sprites: ['coconutPalmTall'], x: 99, y: BASE_GROUND_Y },
];

const PROPS_BEHIND_GROUND = SCENERY.map((prop) => ({ ...prop, order: SPRITE_ORDER_BEHIND_GROUND }));

export const LEVEL5_PROPS = [...PROPS_BEHIND_GROUND, ...SAND_ZONES.flatMap(buildSandProps)];
export const LEVEL5_LIGHTS = [];
