const STONE = '#8d939e';
const STONE_LIGHT = '#c9ced6';
const STONE_DARK = '#5d626b';
const DIRT = '#7a5334';
const DIRT_LIGHT = '#9c7048';
const DIRT_DARK = '#4f3522';

const ROCK_CHUNK_SIZE = { width: 10, height: 8 };
const ROCK_PEBBLE_SIZE = { width: 6, height: 5 };
const DIRT_CLOD_SIZE = { width: 9, height: 7 };

const ROCK_CHUNK_RECTS = [
  [3, 0, 4, 1, STONE],
  [1, 1, 8, 1, STONE],
  [0, 2, 10, 4, STONE],
  [1, 6, 8, 1, STONE_DARK],
  [3, 7, 4, 1, STONE_DARK],
  [3, 1, 4, 1, STONE_LIGHT],
  [1, 2, 3, 2, STONE_LIGHT],
  [6, 4, 4, 2, STONE_DARK],
  [4, 3, 1, 3, STONE_DARK],
];

const ROCK_PEBBLE_RECTS = [
  [2, 0, 2, 1, STONE],
  [1, 1, 4, 1, STONE],
  [0, 2, 6, 2, STONE],
  [1, 4, 4, 1, STONE_DARK],
  [1, 1, 2, 1, STONE_LIGHT],
  [4, 3, 2, 1, STONE_DARK],
];

const DIRT_CLOD_RECTS = [
  [2, 0, 5, 1, DIRT],
  [1, 1, 7, 1, DIRT],
  [0, 2, 9, 3, DIRT],
  [1, 5, 7, 1, DIRT_DARK],
  [2, 6, 5, 1, DIRT_DARK],
  [2, 1, 3, 1, DIRT_LIGHT],
  [1, 2, 2, 1, DIRT_LIGHT],
  [6, 3, 3, 2, DIRT_DARK],
];

export const ROCK_SPRITES = {
  rockChunk: { ...ROCK_CHUNK_SIZE, rects: ROCK_CHUNK_RECTS },
  rockPebble: { ...ROCK_PEBBLE_SIZE, rects: ROCK_PEBBLE_RECTS },
  dirtClod: { ...DIRT_CLOD_SIZE, rects: DIRT_CLOD_RECTS },
};
