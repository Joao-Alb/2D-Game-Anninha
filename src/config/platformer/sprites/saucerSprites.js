import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#2a2d44';
const HULL = '#9aa0b8';
const HULL_SHADE = '#5f6485';
const HULL_LIGHT = '#d9ddec';
const GLASS = '#bfe9ff';
const GLASS_SHADE = '#8cc4e6';
const GLASS_SHINE = '#ffffff';
const EMITTER = '#7fe9ff';
const LIGHT_OFF = '#4a4f6e';
const LIGHT_COLORS = ['#ffe14a', '#ff6a6a', '#6af0ff'];

const SAUCER_WIDTH = 96;
const SAUCER_HEIGHT = 40;
const CENTER_X = 48;
const DOME = { centerY: 17, radiusX: 17, radiusY: 14 };
const HULL_SHAPE = { centerY: 28, radiusX: 46, radiusY: 9 };
const HULL_RIM = { centerY: 25, radiusX: 40, radiusY: 3 };
const HULL_SHADE_OFFSET = 2;
const EMITTER_SHAPE = { centerY: 37, radiusX: 12, radiusY: 2 };
const LIGHT_COUNT = 9;
const LIGHT_FIRST_X = 8;
const LIGHT_SPACING = 10;
const LIGHT_SIZE = { width: 4, height: 3 };
const LIGHT_Y = 28;

function domeRects() {
  const { centerY, radiusX, radiusY } = DOME;
  return [
    ...ellipseRects(CENTER_X, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(CENTER_X, centerY + 1, radiusX, radiusY, GLASS_SHADE),
    ...ellipseRects(CENTER_X, centerY, radiusX, radiusY, GLASS),
    ...ellipseRects(CENTER_X - 7, centerY - 7, 4, 2, GLASS_SHINE),
  ];
}

function hullRects() {
  const { centerY, radiusX, radiusY } = HULL_SHAPE;
  return [
    ...ellipseRects(CENTER_X, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(CENTER_X, centerY + HULL_SHADE_OFFSET, radiusX, radiusY - HULL_SHADE_OFFSET, HULL_SHADE),
    ...ellipseRects(CENTER_X, centerY, radiusX, radiusY - HULL_SHADE_OFFSET, HULL),
    ...ellipseRects(CENTER_X, HULL_RIM.centerY, HULL_RIM.radiusX, HULL_RIM.radiusY, HULL_LIGHT),
  ];
}

function emitterRects() {
  const { centerY, radiusX, radiusY } = EMITTER_SHAPE;
  return [
    ...ellipseRects(CENTER_X, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(CENTER_X, centerY, radiusX, radiusY, EMITTER),
  ];
}

function lightRect(index, litParity) {
  const isLit = index % 2 === litParity;
  const color = isLit ? LIGHT_COLORS[index % LIGHT_COLORS.length] : LIGHT_OFF;
  return [LIGHT_FIRST_X + index * LIGHT_SPACING, LIGHT_Y, LIGHT_SIZE.width, LIGHT_SIZE.height, color];
}

function buildSaucerRects(litParity) {
  const lights = Array.from({ length: LIGHT_COUNT }, (_, index) => lightRect(index, litParity));
  return [...emitterRects(), ...domeRects(), ...hullRects(), ...lights];
}

const EVEN_LIGHTS_LIT = 0;
const ODD_LIGHTS_LIT = 1;

export const SAUCER_SPRITES = {
  saucerStepA: { width: SAUCER_WIDTH, height: SAUCER_HEIGHT, rects: buildSaucerRects(EVEN_LIGHTS_LIT) },
  saucerStepB: { width: SAUCER_WIDTH, height: SAUCER_HEIGHT, rects: buildSaucerRects(ODD_LIGHTS_LIT) },
};
