const POLE = '#3a4056';
const POLE_LIGHT = '#59607a';
const LAMP_LIT = '#fff0b0';
const LAMP_GLASS = '#ffd96a';
const SIGN_RED = '#d8352a';
const SIGN_RED_DARK = '#8f2219';
const CREAM = '#fff3c2';
const WHITE_STRIPE = '#f4f1e8';
const BULB = '#ffe27a';
const WOOD = '#a06c42';
const WOOD_DARK = '#6a4429';
const COUNTER_LIT = '#ffd36a';
const COUNTER_LIT_SHADE = '#f0a63c';
const KIOSK_BODY = '#5a3a46';
const KIOSK_BODY_DARK = '#3f2744';

const LAMP_POST_RECTS = [
  [6, 12, 4, 60, POLE],
  [7, 12, 1, 60, POLE_LIGHT],
  [3, 66, 10, 6, POLE],
  [0, 6, 16, 6, POLE],
  [1, 6, 14, 2, POLE_LIGHT],
  [2, 12, 12, 3, LAMP_GLASS],
  [4, 12, 8, 2, LAMP_LIT],
];

const KIOSK_WIDTH = 90;
const KIOSK_HEIGHT = 72;
const AWNING_TOP = 36;
const AWNING_HEIGHT = 10;
const STRIPE_WIDTH = 6;
const STRIPE_COUNT = KIOSK_WIDTH / STRIPE_WIDTH;

function awningStripe(_, index) {
  const color = index % 2 === 0 ? SIGN_RED : WHITE_STRIPE;
  return [index * STRIPE_WIDTH, AWNING_TOP, STRIPE_WIDTH, AWNING_HEIGHT, color];
}

function signBulb(_, index) {
  return [8 + index * 11, 2, 3, 3, BULB];
}

const KIOSK_RECTS = [
  [10, 28, 4, 8, WOOD_DARK],
  [76, 28, 4, 8, WOOD_DARK],
  [4, 2, 82, 26, SIGN_RED_DARK],
  [6, 4, 78, 22, SIGN_RED],
  ...Array.from({ length: 7 }, signBulb),
  [28, 14, 4, 4, CREAM],
  [24, 18, 6, 4, CREAM],
  [58, 14, 4, 4, CREAM],
  [62, 18, 6, 4, CREAM],
  [38, 10, 6, 6, CREAM],
  [44, 8, 8, 8, CREAM],
  [40, 14, 10, 4, CREAM],
  [36, 16, 18, 10, WHITE_STRIPE],
  [38, 16, 4, 10, SIGN_RED_DARK],
  [46, 16, 4, 10, SIGN_RED_DARK],
  ...Array.from({ length: STRIPE_COUNT }, awningStripe),
  [0, AWNING_TOP + AWNING_HEIGHT, KIOSK_WIDTH, 2, SIGN_RED_DARK],
  [4, 48, 82, 24, KIOSK_BODY],
  [4, 48, 82, 4, KIOSK_BODY_DARK],
  [10, 52, 70, 14, KIOSK_BODY_DARK],
  [12, 54, 66, 10, COUNTER_LIT],
  [12, 60, 66, 4, COUNTER_LIT_SHADE],
  [40, 54, 2, 10, KIOSK_BODY_DARK],
  [2, 64, 86, 4, WOOD],
  [2, 66, 86, 2, WOOD_DARK],
  [8, 68, 4, 4, WOOD_DARK],
  [78, 68, 4, 4, WOOD_DARK],
];

const POPCORN_PALETTE = { c: '#fff1b0', y: '#f2c14a' };

const POPCORN_GRID = [
  '...cc.....',
  '..ccccc...',
  '.cccyccc..',
  'cccccccyc.',
  '.cycccccc.',
  '..cccycc..',
  '...cccc...',
];

export const DRIVE_IN_SPRITES = {
  popcorn: { palette: POPCORN_PALETTE, grid: POPCORN_GRID },
  streetLamp: { width: 16, height: 72, rects: LAMP_POST_RECTS },
  popcornKiosk: { width: KIOSK_WIDTH, height: KIOSK_HEIGHT, rects: KIOSK_RECTS },
};
