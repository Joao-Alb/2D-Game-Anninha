import { describe, it, expect } from 'vitest';
import { clampFrameDelta, normalizeDirection, getFacingToward } from '../../src/controllers/actorMovementController.js';
import { MAX_FRAME_DELTA_SECONDS } from '../../src/config/movement.js';

const SHORT_FRAME_SECONDS = 0.01;
const LONG_FRAME_FACTOR = 50;
const PRECISION_DIGITS = 5;

describe('clampFrameDelta', () => {
  it('keeps a short frame as it is', () => {
    expect(clampFrameDelta(SHORT_FRAME_SECONDS)).toBe(SHORT_FRAME_SECONDS);
  });

  it('limits a very long frame', () => {
    expect(clampFrameDelta(MAX_FRAME_DELTA_SECONDS * LONG_FRAME_FACTOR)).toBe(MAX_FRAME_DELTA_SECONDS);
  });
});

describe('normalizeDirection', () => {
  it('returns a vector of length one', () => {
    const direction = normalizeDirection(3, 4);
    expect(Math.hypot(direction.x, direction.z)).toBeCloseTo(1, PRECISION_DIGITS);
  });

  it('returns null when there is no direction', () => {
    expect(normalizeDirection(0, 0)).toBeNull();
  });
});

describe('getFacingToward', () => {
  it('faces positive z with angle zero', () => {
    expect(getFacingToward(0, 1)).toBe(0);
  });

  it('faces positive x with a quarter turn', () => {
    expect(getFacingToward(1, 0)).toBeCloseTo(Math.PI / 2, PRECISION_DIGITS);
  });
});
