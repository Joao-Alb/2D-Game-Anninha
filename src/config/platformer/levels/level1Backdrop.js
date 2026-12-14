const GROUND_TOP = 3;
const SCREEN_X = 80;
const LAMP_GLOW_Y = 6.4;
const KIOSK_X = 43.5;
const LAMP_GLOW_COLOR = 0xffd98a;
const LAMP_XS = [3, 29, 48, 70];

export const LEVEL1_LAYERS = [
  { id: 'sky', sprite: 'skyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'stars', sprite: 'stars', worldSpeed: 0.02, repeat: true, bottom: 5, order: 'stars' },
  { id: 'moon', sprite: 'moon', worldSpeed: 0.03, repeat: false, offsetX: -2, bottom: 10.5, order: 'moon' },
  { id: 'farHills', sprite: 'farHills', worldSpeed: 0.3, repeat: true, bottom: 2.4, order: 'farForest' },
  { id: 'nearForest', sprite: 'nearForest', worldSpeed: 0.6, repeat: true, bottom: 2.2, order: 'nearForest' },
];

const LAMP_PROPS = LAMP_XS.map((x) => ({ id: `lamp${x}`, sprites: ['streetLamp'], x, y: GROUND_TOP, order: 'props' }));

export const LEVEL1_PROPS = [
  { id: 'screen', sprites: ['driveInScreen'], x: SCREEN_X, y: GROUND_TOP, order: 'props' },
  { id: 'carRed', sprites: ['carRed'], x: 16, y: GROUND_TOP, order: 'props' },
  { id: 'van', sprites: ['van'], x: 20.5, y: GROUND_TOP, order: 'props' },
  { id: 'carBlue', sprites: ['carBlue'], x: 25, y: GROUND_TOP, order: 'props' },
  { id: 'carYellow', sprites: ['carYellow'], x: 34, y: GROUND_TOP, order: 'props' },
  { id: 'kiosk', sprites: ['popcornKiosk'], x: KIOSK_X, y: GROUND_TOP, order: 'props' },
  { id: 'carGreen', sprites: ['carGreen'], x: 53, y: GROUND_TOP, order: 'props' },
  { id: 'carPurple', sprites: ['carPurple'], x: 57, y: GROUND_TOP, order: 'props' },
  { id: 'carWhite', sprites: ['carWhite'], x: 66, y: GROUND_TOP, order: 'props' },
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

export const LEVEL1_LIGHTS = [
  { id: 'screenGlow', x: SCREEN_X, y: 8, radius: 13, color: 0xc8a0ff, intensity: 0.22, flicker: true },
  { id: 'kioskGlow', x: KIOSK_X, y: 4.2, radius: 3.6, color: 0xffb347, intensity: 0.35, flicker: false },
  ...LAMP_LIGHTS,
];
