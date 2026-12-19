const TIRE = '#14161f';
const HUB = '#aab2c4';
const WHEEL_ARCH = '#0b0d14';
const WINDOW = '#3d5a86';
const WINDOW_SHINE = '#7fa4d6';
const BUMPER = '#c4cad6';
const HEADLIGHT = '#fff0a0';
const TAILLIGHT = '#e03a3a';
const WAGON_WIDTH = 72;
const WAGON_HEIGHT = 36;
const WAGON_WHEEL_XS = [9, 49];
const VAN_WIDTH = 90;
const VAN_HEIGHT = 54;

function mirrorRects(rects, width) {
  return rects.map(([x, y, rectWidth, height, color]) => [width - x - rectWidth, y, rectWidth, height, color]);
}

function wheelRects(x, bottom) {
  return [
    [x - 2, bottom - 12, 18, 6, WHEEL_ARCH],
    [x, bottom - 10, 14, 10, TIRE],
    [x + 4, bottom - 7, 6, 4, HUB],
  ];
}

const WHEEL_SPOKES = [
  (x, bottom) => [
    [x + 1, bottom - 6, 3, 2, HUB],
    [x + 10, bottom - 6, 3, 2, HUB],
  ],
  (x, bottom) => [
    [x + 6, bottom - 9, 2, 3, HUB],
    [x + 6, bottom - 3, 2, 3, HUB],
  ],
];

function spinningWheelRects(spokeIndex) {
  return (x, bottom) => [
    [x - 2, bottom - 12, 18, 6, WHEEL_ARCH],
    [x, bottom - 10, 14, 10, TIRE],
    ...WHEEL_SPOKES[spokeIndex](x, bottom),
    [x + 4, bottom - 7, 6, 4, HUB],
  ];
}

function wagonRects({ body, shade, light }, wheels) {
  return [
    [2, 0, 68, 2, light],
    [0, 2, 72, 24, body],
    [0, 22, 72, 4, shade],
    [0, 26, 72, 3, '#1b1e2a'],
    [5, 5, 16, 10, WINDOW],
    [24, 5, 16, 10, WINDOW],
    [43, 5, 22, 10, WINDOW],
    [7, 6, 4, 2, WINDOW_SHINE],
    [26, 6, 4, 2, WINDOW_SHINE],
    [45, 6, 6, 2, WINDOW_SHINE],
    [22, 15, 1, 8, shade],
    [41, 15, 1, 8, shade],
    [26, 17, 5, 1, light],
    [45, 17, 5, 1, light],
    [67, 16, 4, 4, HEADLIGHT],
    [1, 16, 3, 4, TAILLIGHT],
    [68, 23, 4, 4, BUMPER],
    [0, 23, 4, 4, BUMPER],
    ...WAGON_WHEEL_XS.flatMap((x) => wheels(x, WAGON_HEIGHT)),
  ];
}

const VAN_BODY = '#e8ecf4';
const VAN_STRIPE = '#2f6fb5';
const VAN_SHADE = '#b4bccc';

function vanRects() {
  return [
    [2, 0, 86, 3, '#f8faff'],
    [0, 3, 90, 40, VAN_BODY],
    [0, 20, 90, 8, VAN_STRIPE],
    [0, 38, 90, 5, VAN_SHADE],
    [0, 43, 90, 3, '#1b1e2a'],
    [6, 8, 18, 10, WINDOW],
    [28, 8, 18, 10, WINDOW],
    [62, 6, 22, 14, WINDOW],
    [8, 9, 4, 2, WINDOW_SHINE],
    [64, 8, 6, 2, WINDOW_SHINE],
    [50, 4, 1, 36, VAN_SHADE],
    [58, 4, 1, 36, VAN_SHADE],
    [84, 28, 5, 4, HEADLIGHT],
    [1, 28, 3, 4, TAILLIGHT],
    [84, 38, 6, 5, BUMPER],
    [0, 38, 5, 5, BUMPER],
    ...wheelRects(12, VAN_HEIGHT),
    ...wheelRects(64, VAN_HEIGHT),
  ];
}

const RED_WAGON = { body: '#c0392b', shade: '#8f2a20', light: '#e46a5c' };
const BLUE_WAGON = { body: '#2e86c1', shade: '#1f5f8c', light: '#6db4e6' };
const YELLOW_WAGON = { body: '#e3b422', shade: '#a98414', light: '#f6d868' };
const GREEN_WAGON = { body: '#2f9e5a', shade: '#206f40', light: '#6cc790' };
const PURPLE_WAGON = { body: '#8e44ad', shade: '#64307c', light: '#b57bd0' };
const WHITE_WAGON = { body: '#dfe3ea', shade: '#a9b0bf', light: '#ffffff' };

function wagonSprite(colors, facesLeft, wheels = wheelRects) {
  const rects = wagonRects(colors, wheels);
  return { width: WAGON_WIDTH, height: WAGON_HEIGHT, rects: facesLeft ? mirrorRects(rects, WAGON_WIDTH) : rects };
}

export const CAR_SPRITES = {
  carRed: wagonSprite(RED_WAGON, false),
  carBlue: wagonSprite(BLUE_WAGON, true),
  carYellow: wagonSprite(YELLOW_WAGON, false),
  carGreen: wagonSprite(GREEN_WAGON, true),
  carPurple: wagonSprite(PURPLE_WAGON, false),
  carWhite: wagonSprite(WHITE_WAGON, true),
  van: { width: VAN_WIDTH, height: VAN_HEIGHT, rects: vanRects() },
  aguneCarStepA: wagonSprite(GREEN_WAGON, false, spinningWheelRects(0)),
  aguneCarStepB: wagonSprite(GREEN_WAGON, false, spinningWheelRects(1)),
};
