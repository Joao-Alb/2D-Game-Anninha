const START_GROUND_TOP = 2;
const ZONE_TOPS = { first: 3, second: 4, third: 5, fourth: 6, fifth: 7, summit: 8 };
const OUTCROP_TOP = 7;
const CLOUD_LAYER_BOTTOM = 9;
const SNOW_PEAKS_BOTTOM = 4;
const RAINBOW_MOUNTAIN_BOTTOM = 1;
const PUNA_HILLS_BOTTOM = 1.5;
const SIGN_X = 96.5;

export const LEVEL4_LAYERS = [
  { id: 'sky', sprite: 'daySkyBands', worldSpeed: 0, repeat: true, bottom: 0, order: 'sky' },
  { id: 'clouds', sprite: 'dayClouds', worldSpeed: 0.04, repeat: true, bottom: CLOUD_LAYER_BOTTOM, order: 'stars' },
  { id: 'snowPeaks', sprite: 'snowPeaks', worldSpeed: 0.1, repeat: true, bottom: SNOW_PEAKS_BOTTOM, order: 'moon' },
  {
    id: 'rainbowMountain',
    sprite: 'rainbowMountain',
    worldSpeed: 0.3,
    repeat: true,
    bottom: RAINBOW_MOUNTAIN_BOTTOM,
    order: 'farForest',
  },
  { id: 'punaHills', sprite: 'punaHills', worldSpeed: 0.55, repeat: true, bottom: PUNA_HILLS_BOTTOM, order: 'nearForest' },
];

export const LEVEL4_PROPS = [
  { id: 'alpacaStart', sprites: ['alpacaCream'], x: 13, y: START_GROUND_TOP, order: 'props' },
  { id: 'cairnFirst', sprites: ['apacheta'], x: 22.5, y: ZONE_TOPS.first, order: 'props' },
  { id: 'cairnSecond', sprites: ['apacheta'], x: 33, y: ZONE_TOPS.second, order: 'props' },
  { id: 'alpacaOutcrop', sprites: ['alpacaCream'], x: 41.5, y: OUTCROP_TOP, order: 'props' },
  { id: 'cairnGap', sprites: ['apacheta'], x: 47.5, y: ZONE_TOPS.third, order: 'props' },
  { id: 'alpacaBrown', sprites: ['alpacaBrown'], x: 61, y: ZONE_TOPS.fourth, order: 'props' },
  { id: 'cairnFifth', sprites: ['apacheta'], x: 68.5, y: ZONE_TOPS.fifth, order: 'props' },
  { id: 'cairnSummit', sprites: ['apacheta'], x: 99, y: ZONE_TOPS.summit, order: 'props' },
  { id: 'summitSign', sprites: ['summitSign'], x: SIGN_X, y: ZONE_TOPS.summit, order: 'props' },
];
