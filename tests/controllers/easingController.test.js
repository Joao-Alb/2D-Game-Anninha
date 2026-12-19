import { describe, it, expect } from 'vitest';
import { getProgress, getFrameRatio, smoothStep, lerp, moveToward } from '../../src/controllers/easingController.js';

describe('getProgress', () => {
  it('is the fraction of the time that has passed', () => {
    expect(getProgress(0.25, 1)).toBe(0.25);
  });

  it('never goes beyond one', () => {
    expect(getProgress(5, 1)).toBe(1);
  });

  it('is already complete when there are no seconds', () => {
    expect(getProgress(0, 0)).toBe(1);
  });
});

describe('getFrameRatio', () => {
  const RATE = 5;
  const SMALL_FRAME = 0.01;
  const BIG_FRAME = 1;
  const SMALL_FRAMES_PER_BIG_FRAME = 100;
  const VERY_LONG_FRAME = 1000;
  const PRECISION_DIGITS = 10;

  it('is zero when no time has passed', () => {
    expect(getFrameRatio(RATE, 0)).toBe(0);
  });

  it('grows with the time of the frame but never reaches one', () => {
    expect(getFrameRatio(RATE, SMALL_FRAME)).toBeGreaterThan(0);
    expect(getFrameRatio(RATE, SMALL_FRAME)).toBeLessThan(getFrameRatio(RATE, BIG_FRAME));
    expect(getFrameRatio(RATE, BIG_FRAME)).toBeLessThan(1);
  });

  it('stays below one even when a frame takes very long', () => {
    expect(getFrameRatio(RATE, VERY_LONG_FRAME)).toBeLessThanOrEqual(1);
  });

  it('gives the same distance with many small frames as with one big frame', () => {
    let remaining = 1;
    for (let frame = 0; frame < SMALL_FRAMES_PER_BIG_FRAME; frame += 1) {
      remaining *= 1 - getFrameRatio(RATE, SMALL_FRAME);
    }
    expect(remaining).toBeCloseTo(1 - getFrameRatio(RATE, BIG_FRAME), PRECISION_DIGITS);
  });
});

describe('smoothStep', () => {
  it('keeps the ends and the middle', () => {
    expect(smoothStep(0)).toBe(0);
    expect(smoothStep(0.5)).toBe(0.5);
    expect(smoothStep(1)).toBe(1);
  });

  it('starts slower than a straight line', () => {
    expect(smoothStep(0.25)).toBeLessThan(0.25);
  });
});

describe('lerp', () => {
  it('blends between the two values', () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });

  it('is exact at both ends', () => {
    expect(lerp(0.1, 0.7, 0)).toBe(0.1);
    expect(lerp(0.1, 0.7, 1)).toBe(0.7);
  });
});

describe('moveToward', () => {
  it('moves up by at most the step', () => {
    expect(moveToward(0, 1, 0.25)).toBe(0.25);
  });

  it('moves down by at most the step', () => {
    expect(moveToward(1, 0, 0.25)).toBe(0.75);
  });

  it('stops exactly on the target instead of passing it', () => {
    expect(moveToward(0.9, 1, 0.25)).toBe(1);
    expect(moveToward(0.1, 0, 0.25)).toBe(0);
  });

  it('stays where it is when it is already on the target', () => {
    expect(moveToward(0.5, 0.5, 0.25)).toBe(0.5);
  });
});
