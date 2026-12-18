import { describe, it, expect } from 'vitest';
import { getProgress, smoothStep, lerp, moveToward } from '../../src/controllers/easingController.js';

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
