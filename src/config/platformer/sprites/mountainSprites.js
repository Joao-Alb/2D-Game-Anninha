import { MOUNTAIN_BANDS, MOUNTAIN_SHADE_BANDS } from './andeanPalette.js';

export const RIDGE_COLUMN_WIDTH = 2;

const SNOW_PEAKS_WIDTH = 288;
const SNOW_PEAKS_HEIGHT = 150;
const SNOW_LINE_Y = 58;
const SNOW_LINE_JAGGEDNESS = 3;
const SNOW_LINE_STEP = 2;
const SNOW_COLOR = '#ffffff';
const SNOW_SHADE_COLOR = '#d3e3f7';
const SNOW_ROCK_COLOR = '#9db6dd';
const SNOW_ROCK_SHADE_COLOR = '#869fcc';
const SNOW_PEAK_POINTS = [
  [0, 70],
  [22, 92],
  [46, 128],
  [64, 104],
  [78, 116],
  [104, 84],
  [132, 96],
  [160, 114],
  [176, 148],
  [196, 114],
  [212, 122],
  [240, 90],
  [264, 94],
  [288, 70],
];

const RAINBOW_WIDTH = 288;
const RAINBOW_HEIGHT = 170;
const RAINBOW_BAND_HEIGHT = 13;
const RAINBOW_BAND_SLOPE = 0.35;
const RAINBOW_POINTS = [
  [0, 70],
  [24, 98],
  [52, 138],
  [80, 160],
  [104, 148],
  [130, 164],
  [156, 126],
  [184, 104],
  [214, 122],
  [246, 90],
  [270, 76],
  [288, 70],
];

const HILLS_WIDTH = 240;
const HILLS_HEIGHT = 90;
const HILL_COLOR = '#7f9a3c';
const HILL_SHADE_COLOR = '#667f2e';
const HILL_RIM_COLOR = '#b9b04a';
const HILL_RIM_ROWS = 2;
const HILL_POINTS = [
  [0, 44],
  [30, 62],
  [64, 78],
  [96, 58],
  [128, 70],
  [160, 86],
  [194, 60],
  [220, 52],
  [240, 44],
];

function findSegment(points, x) {
  const nextIndex = Math.max(1, points.findIndex(([pointX]) => pointX >= x));
  return { from: points[nextIndex - 1], to: points[nextIndex] };
}

function interpolateHeight({ from, to }, x) {
  return Math.round(from[1] + ((to[1] - from[1]) * (x - from[0])) / (to[0] - from[0]));
}

export function ridgeHeightAt(points, x) {
  return interpolateHeight(findSegment(points, x), x);
}

function buildColumns(width, points) {
  const count = width / RIDGE_COLUMN_WIDTH;
  return Array.from({ length: count }, (_, index) => {
    const x = index * RIDGE_COLUMN_WIDTH;
    const segment = findSegment(points, x);
    return { index, x, height: interpolateHeight(segment, x), shaded: segment.to[1] < segment.from[1] };
  });
}

export function ridgeSprite({ width, height, points, paintColumn }) {
  const columns = buildColumns(width, points);
  const rects = columns.flatMap((column) =>
    paintColumn({ x: column.x, index: column.index, top: height - column.height, bottom: height, shaded: column.shaded }),
  );
  return { width, height, rects };
}

function paintSnowPeakColumn({ x, index, top, bottom, shaded }) {
  const snowLine = SNOW_LINE_Y + (index % SNOW_LINE_JAGGEDNESS) * SNOW_LINE_STEP;
  const rockColor = shaded ? SNOW_ROCK_SHADE_COLOR : SNOW_ROCK_COLOR;
  const rects = [[x, top, RIDGE_COLUMN_WIDTH, bottom - top, rockColor]];
  if (top < snowLine) {
    rects.push([x, top, RIDGE_COLUMN_WIDTH, snowLine - top, shaded ? SNOW_SHADE_COLOR : SNOW_COLOR]);
  }
  return rects;
}

function getBandIndex(x, y) {
  return Math.floor((y + x * RAINBOW_BAND_SLOPE) / RAINBOW_BAND_HEIGHT);
}

function getBandEnd(x, y) {
  return Math.ceil((getBandIndex(x, y) + 1) * RAINBOW_BAND_HEIGHT - x * RAINBOW_BAND_SLOPE);
}

function paintRainbowColumn({ x, top, bottom, shaded }) {
  const colors = shaded ? MOUNTAIN_SHADE_BANDS : MOUNTAIN_BANDS;
  const rects = [];
  let y = top;
  while (y < bottom) {
    const end = Math.min(bottom, getBandEnd(x, y));
    rects.push([x, y, RIDGE_COLUMN_WIDTH, end - y, colors[getBandIndex(x, y) % colors.length]]);
    y = end;
  }
  return rects;
}

function paintHillColumn({ x, top, bottom, shaded }) {
  return [
    [x, top, RIDGE_COLUMN_WIDTH, bottom - top, shaded ? HILL_SHADE_COLOR : HILL_COLOR],
    [x, top, RIDGE_COLUMN_WIDTH, HILL_RIM_ROWS, HILL_RIM_COLOR],
  ];
}

export const MOUNTAIN_SPRITES = {
  snowPeaks: ridgeSprite({
    width: SNOW_PEAKS_WIDTH,
    height: SNOW_PEAKS_HEIGHT,
    points: SNOW_PEAK_POINTS,
    paintColumn: paintSnowPeakColumn,
  }),
  rainbowMountain: ridgeSprite({
    width: RAINBOW_WIDTH,
    height: RAINBOW_HEIGHT,
    points: RAINBOW_POINTS,
    paintColumn: paintRainbowColumn,
  }),
  punaHills: ridgeSprite({
    width: HILLS_WIDTH,
    height: HILLS_HEIGHT,
    points: HILL_POINTS,
    paintColumn: paintHillColumn,
  }),
};
