const SCREEN_WIDTH = 252;
const SCREEN_HEIGHT = 144;
const PANEL_X = 6;
const PANEL_Y = 6;
const PANEL_WIDTH = 240;
const BAND_HEIGHT = 14;
const FRAME_DARK = '#2a2d3d';
const FRAME_BEVEL = '#4a4f66';
const FRAME_LIGHT = '#6a708a';
const POST = '#3a3e52';
const POST_LIGHT = '#50566e';
const FILM_SKY_COLORS = ['#1d1245', '#2c1a5c', '#46246e', '#6b2f7d', '#97407f', '#c4577a', '#e98473'];
const FILM_HILL = '#2a1646';
const FILM_HILL_DARK = '#1c0f33';

function filmBand(color, index) {
  return [PANEL_X, PANEL_Y + index * BAND_HEIGHT, PANEL_WIDTH, BAND_HEIGHT, color];
}

const SCREEN_FRAME_RECTS = [
  [24, 112, 12, 32, POST],
  [26, 112, 3, 32, POST_LIGHT],
  [216, 112, 12, 32, POST],
  [218, 112, 3, 32, POST_LIGHT],
  [118, 112, 16, 32, POST],
  [24, 124, 204, 4, POST],
  [24, 136, 204, 4, POST],
  [18, 140, 24, 4, FRAME_DARK],
  [210, 140, 24, 4, FRAME_DARK],
  [112, 140, 28, 4, FRAME_DARK],
  [0, 0, SCREEN_WIDTH, 112, FRAME_DARK],
  [3, 3, 246, 106, FRAME_BEVEL],
  [0, 0, SCREEN_WIDTH, 3, FRAME_LIGHT],
  ...FILM_SKY_COLORS.map(filmBand),
  [PANEL_X, 92, PANEL_WIDTH, 14, FILM_HILL],
  [PANEL_X, 98, PANEL_WIDTH, 8, FILM_HILL_DARK],
  [PANEL_X + 40, 88, 80, 4, FILM_HILL],
  [PANEL_X + 150, 86, 60, 6, FILM_HILL],
];

const HEART_PALETTE = { h: '#ff6b9a', p: '#ffc0d6' };

const HEART_GRID = [
  '....hhhhhh......hhhhhh....',
  '....hhhhhh......hhhhhh....',
  '..hhhhhhhhhh..hhhhhhhhhh..',
  '..hhhhhhhhhh..hhhhhhhhhh..',
  'hhhhpphhhhhhhhhhhhhhhhhhhh',
  'hhhhpphhhhhhhhhhhhhhhhhhhh',
  'hhhhhhhhhhhhhhhhhhhhhhhhhh',
  'hhhhhhhhhhhhhhhhhhhhhhhhhh',
  'hhhhhhhhhhhhhhhhhhhhhhhhhh',
  'hhhhhhhhhhhhhhhhhhhhhhhhhh',
  '..hhhhhhhhhhhhhhhhhhhhhh..',
  '..hhhhhhhhhhhhhhhhhhhhhh..',
  '....hhhhhhhhhhhhhhhhhh....',
  '....hhhhhhhhhhhhhhhhhh....',
  '......hhhhhhhhhhhhhh......',
  '......hhhhhhhhhhhhhh......',
  '........hhhhhhhhhh........',
  '........hhhhhhhhhh........',
  '..........hhhhhh..........',
  '..........hhhhhh..........',
  '............hh............',
  '............hh............',
];

const COUPLE_PALETTE = { k: '#120a24' };

const COUPLE_GRID = [
  '....kkk....kkk....',
  '...kkkkk..kkkkk...',
  '...kkkkk..kkkkk...',
  '....kkk....kkk....',
  '..kkkkkkk.kkkkkkk.',
  '.kkkkkkkkkkkkkkkkk',
  '.kkkkkkkkkkkkkkkkk',
  '.kkkkkkkkkkkkkkkkk',
  '.kkkkkkkkkkkkkkkkk',
];

export const SCREEN_SPRITES = {
  screenFrame: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, rects: SCREEN_FRAME_RECTS },
  screenHeart: { palette: HEART_PALETTE, grid: HEART_GRID },
  screenCouple: { palette: COUPLE_PALETTE, grid: COUPLE_GRID },
  driveInScreen: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    parts: [
      { sprite: 'screenFrame', x: 0, y: 0 },
      { sprite: 'moon', x: 190, y: 14 },
      { sprite: 'screenHeart', x: 40, y: 26 },
      { sprite: 'screenCouple', x: 100, y: 83 },
    ],
  },
};
