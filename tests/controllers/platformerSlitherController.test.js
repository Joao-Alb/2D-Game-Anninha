import { describe, it, expect } from 'vitest';
import {
  isSlitherEnemyType,
  isSlithering,
  placeSlitherOnGround,
  updateSlitherSegments,
  getSlitherHitBoxes,
} from '../../src/controllers/platformerSlitherController.js';
import { startPlatformerLevel, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { SERPENT_PIECE_OFFSETS } from '../../src/config/platformer/animation.js';
import { SLITHER_LOOK_UP_ROWS } from '../../src/config/platformer/slither.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { buildStairsLevel, buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const LOW_GROUND = 3;
const HIGH_GROUND = 4;
const STEP_COLUMN = 20;
const MAP_COLUMNS = 40;
const FRAME_SECONDS = 1 / 60;
const SETTLE_FRAMES = 120;
const SMALL_FRAMES_PER_BIG_FRAME = 20;
const PRECISION_DIGITS = 2;
const SECOND_STEP_COLUMN = 30;
const TALL_GROUND = LOW_GROUND + SLITHER_LOOK_UP_ROWS + 1;
const FIRST_PIECE = 0;
const LAST_PIECE = SERPENT_PIECE_OFFSETS.length - 1;
const FRONT_PIECES_ACROSS_THE_STEP = 3;

function buildHeights(heightsByColumn) {
  return Array.from({ length: MAP_COLUMNS }, (_, column) => heightsByColumn(column));
}

function oneStepUp(column) {
  return column < STEP_COLUMN ? LOW_GROUND : HIGH_GROUND;
}

function startWithAmaruAt(x, heightsByColumn = oneStepUp, y = LOW_GROUND) {
  const columnHeights = buildHeights(heightsByColumn);
  startPlatformerLevel(buildStairsLevel({ columnHeights, enemy: { x, y }, player: { x: 1, y: LOW_GROUND } }));
  return getPlatformerActorById('amaru1');
}

function updateFrames(amaru, count, delta = FRAME_SECONDS) {
  for (let frame = 0; frame < count; frame += 1) {
    updateSlitherSegments(amaru, delta);
  }
}

function getSegmentHeights(amaru) {
  return amaru.segments.map((segment) => segment.y);
}

describe('slither enemy type', () => {
  it('knows which enemy types slither', () => {
    expect(isSlitherEnemyType('amaru')).toBe(true);
    expect(isSlitherEnemyType('caterpillar')).toBe(false);
    expect(isSlitherEnemyType('robot')).toBe(false);
  });

  it('builds one segment for each piece of the serpent, with no segments for other enemies', () => {
    const amaru = startWithAmaruAt(10);
    expect(amaru.segments.map((segment) => segment.offsetX)).toEqual(SERPENT_PIECE_OFFSETS);
    expect(isSlithering(amaru)).toBe(true);
    startPlatformerLevel(buildPlatformerLevel());
    expect(isSlithering(getPlatformerActorById('taturana1'))).toBe(false);
  });
});

describe('slither on the ground', () => {
  it('starts every segment on the ground under it, even across a step', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN);
    amaru.segments.forEach((segment) => {
      const expectedGround = amaru.x + segment.offsetX < STEP_COLUMN ? LOW_GROUND : HIGH_GROUND;
      expect(segment.y).toBe(expectedGround);
    });
  });

  it('keeps the actor height at the ground under its middle', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN + 1);
    expect(amaru.y).toBe(HIGH_GROUND);
  });

  it('stays on flat ground without moving up or down', () => {
    const amaru = startWithAmaruAt(10);
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === LOW_GROUND)).toBe(true);
  });

  it('never hovers: after settling, every segment sits exactly on the ground under it', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN - 1);
    amaru.x = STEP_COLUMN + 3;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === HIGH_GROUND)).toBe(true);
  });

  it('settles back down on the lower ground when it slithers down the step', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN + 4, oneStepUp, HIGH_GROUND);
    amaru.x = STEP_COLUMN - 4;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === LOW_GROUND)).toBe(true);
    expect(amaru.y).toBe(LOW_GROUND);
  });
});

describe('slither across a step', () => {
  it('moves smoothly to the new height instead of jumping', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN - 4);
    amaru.x = STEP_COLUMN - 1;
    updateFrames(amaru, 1);
    const frontHeight = amaru.segments[LAST_PIECE].y;
    expect(frontHeight).toBeGreaterThan(LOW_GROUND);
    expect(frontHeight).toBeLessThan(HIGH_GROUND);
  });

  it('lets each segment take the step only when it reaches it, front first', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN - 4);
    amaru.x = STEP_COLUMN - 1;
    updateFrames(amaru, SETTLE_FRAMES);
    const heights = getSegmentHeights(amaru);
    expect(heights[LAST_PIECE]).toBe(HIGH_GROUND);
    expect(heights[FIRST_PIECE]).toBe(LOW_GROUND);
    const climbed = heights.filter((height) => height === HIGH_GROUND).length;
    expect(climbed).toBe(FRONT_PIECES_ACROSS_THE_STEP);
  });

  it('keeps the tail down while the front is already up, then brings the tail up when it arrives', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN - 4);
    amaru.x = STEP_COLUMN - 1;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(amaru.segments[FIRST_PIECE].y).toBe(LOW_GROUND);
    amaru.x = STEP_COLUMN + 4;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(amaru.segments[FIRST_PIECE].y).toBe(HIGH_GROUND);
  });

  it('gives the same height with many small frames as with one big frame', () => {
    const slowAmaru = startWithAmaruAt(STEP_COLUMN - 4);
    slowAmaru.x = STEP_COLUMN - 1;
    updateFrames(slowAmaru, 1, FRAME_SECONDS * SMALL_FRAMES_PER_BIG_FRAME);
    const bigFrameHeights = getSegmentHeights(slowAmaru);
    const smoothAmaru = startWithAmaruAt(STEP_COLUMN - 4);
    smoothAmaru.x = STEP_COLUMN - 1;
    updateFrames(smoothAmaru, SMALL_FRAMES_PER_BIG_FRAME);
    getSegmentHeights(smoothAmaru).forEach((height, index) => {
      expect(height).toBeCloseTo(bigFrameHeights[index], PRECISION_DIGITS);
    });
  });

  it('climbs two steps one at a time on a staircase', () => {
    const stairs = (column) => LOW_GROUND + Number(column >= STEP_COLUMN) + Number(column >= SECOND_STEP_COLUMN);
    const amaru = startWithAmaruAt(STEP_COLUMN - 5, stairs);
    amaru.x = SECOND_STEP_COLUMN + 5;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === LOW_GROUND + 2)).toBe(true);
  });
});

describe('slither on difficult ground', () => {
  it('climbs a wall taller than one step instead of walking through it', () => {
    const wall = (column) => (column < STEP_COLUMN ? LOW_GROUND : TALL_GROUND);
    const amaru = startWithAmaruAt(STEP_COLUMN - 4, wall);
    amaru.x = STEP_COLUMN + 4;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === TALL_GROUND)).toBe(true);
  });

  it('keeps its height over a pit with no ground', () => {
    const pit = (column) => (column < STEP_COLUMN ? LOW_GROUND : 0);
    const amaru = startWithAmaruAt(STEP_COLUMN - 4, pit);
    amaru.x = STEP_COLUMN + 4;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === LOW_GROUND)).toBe(true);
  });

  it('does not climb the invisible wall at the edge of the map', () => {
    const amaru = startWithAmaruAt(MAP_COLUMNS - 1);
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === HIGH_GROUND)).toBe(true);
    amaru.x = 0;
    updateFrames(amaru, SETTLE_FRAMES);
    expect(getSegmentHeights(amaru).every((height) => height === LOW_GROUND)).toBe(true);
  });

  it('puts the segments back on the ground at once when it is moved somewhere else', () => {
    const amaru = startWithAmaruAt(5);
    amaru.x = STEP_COLUMN + 6;
    amaru.y = HIGH_GROUND;
    placeSlitherOnGround(amaru);
    expect(getSegmentHeights(amaru).every((height) => height === HIGH_GROUND)).toBe(true);
  });
});

describe('slither hit boxes', () => {
  it('has one box for each segment, centered on the segment and as wide as the enemy type asks', () => {
    const amaru = startWithAmaruAt(10);
    const boxes = getSlitherHitBoxes(amaru);
    expect(boxes).toHaveLength(SERPENT_PIECE_OFFSETS.length);
    boxes.forEach((box, index) => {
      expect(box.x).toBe(amaru.x + SERPENT_PIECE_OFFSETS[index]);
      expect(box.width).toBe(PLATFORMER_ENEMY_TYPES.amaru.segmentWidth);
      expect(box.height).toBe(amaru.height);
    });
  });

  it('puts each box at the height of its own segment', () => {
    const amaru = startWithAmaruAt(STEP_COLUMN);
    const boxes = getSlitherHitBoxes(amaru);
    expect(boxes[FIRST_PIECE].y).toBe(LOW_GROUND);
    expect(boxes[LAST_PIECE].y).toBe(HIGH_GROUND);
  });

  it('covers the whole length of the serpent without holes', () => {
    const amaru = startWithAmaruAt(10);
    const boxes = getSlitherHitBoxes(amaru);
    boxes.slice(1).forEach((box, index) => {
      const previous = boxes[index];
      expect(box.x - box.width / 2).toBeLessThan(previous.x + previous.width / 2);
    });
  });
});
