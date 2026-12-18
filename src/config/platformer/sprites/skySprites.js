import { ellipseRects } from './shapeRects.js';

const DAY_SKY_BAND_HEIGHT = 36;
const DAY_SKY_BAND_WIDTH = 8;
const DAY_SKY_BAND_COLORS = [
  '#14439b',
  '#1a50ad',
  '#205dbd',
  '#2669c9',
  '#2c74d3',
  '#327fdc',
  '#3e8ce3',
  '#4f9be9',
  '#66abee',
  '#82bcf2',
  '#a2cff6',
  '#c3e1f9',
];

const CLOUD_WHITE = '#ffffff';
const CLOUD_SHADE = '#c9def5';
const CLOUD_SHADE_DROP = 3;
const CLOUDS_WIDTH = 288;
const CLOUDS_HEIGHT = 72;

const CLOUDS = [
  [
    [30, 46, 28, 8],
    [24, 40, 13, 9],
    [46, 38, 15, 11],
  ],
  [
    [140, 22, 24, 6],
    [134, 18, 10, 7],
    [150, 16, 11, 8],
  ],
  [
    [226, 56, 36, 9],
    [212, 50, 15, 10],
    [236, 46, 18, 13],
    [252, 52, 14, 9],
  ],
  [
    [74, 10, 14, 4],
    [70, 7, 7, 4],
  ],
];

function puffShadeRects([centerX, centerY, radiusX, radiusY]) {
  return ellipseRects(centerX, centerY + CLOUD_SHADE_DROP, radiusX, radiusY, CLOUD_SHADE);
}

function puffRects([centerX, centerY, radiusX, radiusY]) {
  return ellipseRects(centerX, centerY, radiusX, radiusY, CLOUD_WHITE);
}

function cloudRects(puffs) {
  return [...puffs.flatMap(puffShadeRects), ...puffs.flatMap(puffRects)];
}

export const SKY_SPRITES = {
  daySkyBands: {
    width: DAY_SKY_BAND_WIDTH,
    height: DAY_SKY_BAND_COLORS.length * DAY_SKY_BAND_HEIGHT,
    rects: DAY_SKY_BAND_COLORS.map((color, index) => [0, index * DAY_SKY_BAND_HEIGHT, DAY_SKY_BAND_WIDTH, DAY_SKY_BAND_HEIGHT, color]),
  },
  dayClouds: { width: CLOUDS_WIDTH, height: CLOUDS_HEIGHT, rects: CLOUDS.flatMap(cloudRects) },
};
