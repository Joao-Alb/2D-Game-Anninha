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

const DUSK_SKY_BAND_HEIGHT = 18;
const DUSK_SKY_BAND_WIDTH = 8;
const DUSK_SKY_BAND_COLORS = [
  '#294291',
  '#2d4594',
  '#314898',
  '#354b9b',
  '#384e9e',
  '#3c51a2',
  '#4054a5',
  '#4457a9',
  '#485aac',
  '#5460b2',
  '#6767b9',
  '#7a6fc0',
  '#9078c0',
  '#a581bf',
  '#bb8abf',
  '#ce92b9',
  '#de99ae',
  '#ee9fa2',
  '#f2a992',
  '#f5b282',
  '#f8ba7c',
  '#fac081',
  '#fcc785',
  '#fecd8a',
];

const DAY_CLOUD_COLORS = { light: '#ffffff', shade: '#c9def5' };
const DUSK_CLOUD_COLORS = { light: '#f8cfc8', shade: '#b690bb' };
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

function cloudRects(puffs, colors) {
  const shadeRects = puffs.flatMap(([centerX, centerY, radiusX, radiusY]) =>
    ellipseRects(centerX, centerY + CLOUD_SHADE_DROP, radiusX, radiusY, colors.shade),
  );
  const lightRects = puffs.flatMap(([centerX, centerY, radiusX, radiusY]) =>
    ellipseRects(centerX, centerY, radiusX, radiusY, colors.light),
  );
  return [...shadeRects, ...lightRects];
}

function cloudSprite(colors) {
  return { width: CLOUDS_WIDTH, height: CLOUDS_HEIGHT, rects: CLOUDS.flatMap((puffs) => cloudRects(puffs, colors)) };
}

export const SKY_SPRITES = {
  daySkyBands: {
    width: DAY_SKY_BAND_WIDTH,
    height: DAY_SKY_BAND_COLORS.length * DAY_SKY_BAND_HEIGHT,
    rects: DAY_SKY_BAND_COLORS.map((color, index) => [0, index * DAY_SKY_BAND_HEIGHT, DAY_SKY_BAND_WIDTH, DAY_SKY_BAND_HEIGHT, color]),
  },
  dayClouds: cloudSprite(DAY_CLOUD_COLORS),
  duskSkyBands: {
    width: DUSK_SKY_BAND_WIDTH,
    height: DUSK_SKY_BAND_COLORS.length * DUSK_SKY_BAND_HEIGHT,
    rects: DUSK_SKY_BAND_COLORS.map((color, index) => [0, index * DUSK_SKY_BAND_HEIGHT, DUSK_SKY_BAND_WIDTH, DUSK_SKY_BAND_HEIGHT, color]),
  },
  duskClouds: cloudSprite(DUSK_CLOUD_COLORS),
};
