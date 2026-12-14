const GROUND_TOP = 3;
const FIRE_PIT_X = 84.6;
const HOUSE_X = 9.5;

export const LEVEL2_LAYERS = [
  { id: 'sky', sprite: 'skyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'stars', sprite: 'stars', worldSpeed: 0.02, repeat: true, bottom: 5, order: 'stars' },
  { id: 'moon', sprite: 'moon', worldSpeed: 0.03, repeat: false, offsetX: 6, bottom: 10.5, order: 'moon' },
  { id: 'farForest', sprite: 'farForest', worldSpeed: 0.3, repeat: true, bottom: 2.4, order: 'farForest' },
  { id: 'nearForest', sprite: 'nearForest', worldSpeed: 0.6, repeat: true, bottom: 2.2, order: 'nearForest' },
];

export const LEVEL2_PROPS = [
  { id: 'house', sprites: ['house'], x: HOUSE_X, y: GROUND_TOP, order: 'props' },
  { id: 'bench', sprites: ['bench'], x: 80, y: GROUND_TOP, order: 'props' },
  { id: 'benchRight', sprites: ['bench'], x: 94, y: GROUND_TOP, order: 'props' },
  { id: 'table', sprites: ['table'], x: 89.5, y: GROUND_TOP, order: 'props' },
  { id: 'firePit', sprites: ['firePit'], x: FIRE_PIT_X, y: GROUND_TOP, order: 'props' },
  { id: 'flame', sprites: ['flameA', 'flameB'], x: FIRE_PIT_X, y: 3.8, order: 'frontProps' },
];

export const LEVEL2_LIGHTS = [
  { id: 'fireGlow', x: FIRE_PIT_X, y: 4.3, radius: 5.5, color: 0xff8a3a, intensity: 0.5, flicker: true },
  { id: 'windowGlowLeft', x: 6.9, y: 4.9, radius: 3.4, color: 0xffc44a, intensity: 0.42, flicker: false },
  { id: 'windowGlowRight', x: 11.9, y: 4.9, radius: 3.4, color: 0xffc44a, intensity: 0.42, flicker: false },
];
