import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#1a1220';
const BODY = '#ff8fcf';
const BODY_SHADE = '#d9619f';
const STRIPE = '#fff2fa';
const AWNING_LIME = '#b4e51f';
const AWNING_WHITE = '#f4f6fc';
const COUNTER = '#c4cad6';
const WINDOW_DARK = '#2a1a2e';
const WINDOW_GLOW = '#ffcf70';
const BOARD = '#1f4a3a';
const BOARD_LINE = '#e8f0e0';
const GLASS = '#3d5a86';
const GLASS_SHINE = '#7fa4d6';
const TIRE = '#14161f';
const HUB = '#aab2c4';
const HEADLIGHT = '#fff0a0';
const BULB = '#ffe08a';

const TRUCK_WIDTH = 108;
const TRUCK_HEIGHT = 54;
const BODY_WIDTH = 78;
const BODY_BOTTOM = 46;
const CAB_X = 80;
const WINDOW_X = 10;
const WINDOW_Y = 18;
const WINDOW_WIDTH = 50;
const WINDOW_HEIGHT = 16;
const AWNING_Y = 12;
const AWNING_STRIPE_WIDTH = 5;
const WHEEL_XS = [14, 84];
const WHEEL_RADIUS = 7;
const WHEEL_OUTLINE = 2;
const HUB_RADIUS = 3;
const BULB_STEP = 8;

function awningRects() {
  const stripeCount = Math.ceil((WINDOW_WIDTH + 4) / AWNING_STRIPE_WIDTH);
  return Array.from({ length: stripeCount }, (_, index) => {
    const isLimeStripe = index % 2 === 0;
    const stripeColor = isLimeStripe ? AWNING_LIME : AWNING_WHITE;
    const hemColor = isLimeStripe ? AWNING_LIME : BODY_SHADE;
    const stripeX = WINDOW_X - 2 + index * AWNING_STRIPE_WIDTH;
    return [
      [stripeX, AWNING_Y, AWNING_STRIPE_WIDTH, 6, stripeColor],
      [stripeX, AWNING_Y + 6, AWNING_STRIPE_WIDTH, 2, hemColor],
    ];
  }).flat();
}

function bulbRects() {
  return Array.from({ length: Math.floor(BODY_WIDTH / BULB_STEP) }, (_, index) => [4 + index * BULB_STEP, 5, 2, 2, BULB]);
}

function wheelRects(x) {
  const centerX = x + WHEEL_RADIUS;
  const centerY = TRUCK_HEIGHT - WHEEL_RADIUS - WHEEL_OUTLINE;
  return [
    ...ellipseRects(centerX, centerY, WHEEL_RADIUS + WHEEL_OUTLINE, WHEEL_RADIUS + WHEEL_OUTLINE, OUTLINE),
    ...ellipseRects(centerX, centerY, WHEEL_RADIUS, WHEEL_RADIUS, TIRE),
    ...ellipseRects(centerX, centerY, HUB_RADIUS, HUB_RADIUS, HUB),
  ];
}

const BODY_RECTS = [
  [2, 0, BODY_WIDTH, BODY_BOTTOM, OUTLINE],
  [3, 1, BODY_WIDTH - 2, BODY_BOTTOM - 2, BODY],
  [3, 1, BODY_WIDTH - 2, 3, STRIPE],
  [3, BODY_BOTTOM - 5, BODY_WIDTH - 2, 4, BODY_SHADE],
  [WINDOW_X - 1, WINDOW_Y - 1, WINDOW_WIDTH + 2, WINDOW_HEIGHT + 2, OUTLINE],
  [WINDOW_X, WINDOW_Y, WINDOW_WIDTH, WINDOW_HEIGHT, WINDOW_DARK],
  [WINDOW_X + 4, WINDOW_Y + 2, 14, 8, WINDOW_GLOW],
  [WINDOW_X + 30, WINDOW_Y + 2, 14, 8, WINDOW_GLOW],
  [WINDOW_X - 2, WINDOW_Y + WINDOW_HEIGHT, WINDOW_WIDTH + 4, 3, COUNTER],
  [64, 16, 14, 22, OUTLINE],
  [65, 17, 12, 20, BOARD],
  [67, 20, 8, 1, BOARD_LINE],
  [67, 24, 6, 1, BOARD_LINE],
  [67, 28, 8, 1, BOARD_LINE],
  [67, 32, 5, 1, BOARD_LINE],
  ...awningRects(),
  ...bulbRects(),
];

const CAB_RECTS = [
  [CAB_X, 18, 26, 28, OUTLINE],
  [CAB_X + 1, 19, 24, 26, BODY],
  [CAB_X + 6, 22, 16, 11, GLASS],
  [CAB_X + 8, 23, 4, 9, GLASS_SHINE],
  [CAB_X + 1, 38, 24, 5, BODY_SHADE],
  [CAB_X + 22, 36, 3, 4, HEADLIGHT],
];

export const FOOD_TRUCK_SPRITES = {
  foodTruck: {
    width: TRUCK_WIDTH,
    height: TRUCK_HEIGHT,
    rects: [...BODY_RECTS, ...CAB_RECTS, ...WHEEL_XS.flatMap(wheelRects)],
  },
};
