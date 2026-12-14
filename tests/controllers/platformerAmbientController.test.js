import { describe, it, expect, beforeEach } from 'vitest';
import {
  resetPlatformerAmbient,
  updatePlatformerAmbient,
  getFlameFrameIndex,
  getGlowFlicker,
} from '../../src/controllers/platformerAmbientController.js';
import { FLAME_FRAME_SECONDS, GLOW_FLICKER_SECONDS, GLOW_FLICKER_AMOUNT } from '../../src/config/platformer/view.js';

const DEFAULT_FRAME_COUNT = 2;
const THREE_FRAMES = 3;
const FLICKER_SAMPLES = 500;
const FLOAT_MARGIN = 1e-9;
const SECOND_FRAME = 1;
const FIRST_FRAME = 0;
const NEUTRAL_GLOW = 1;

describe('flame animation', () => {
  beforeEach(() => resetPlatformerAmbient());

  it('starts on the first frame', () => {
    expect(getFlameFrameIndex()).toBe(FIRST_FRAME);
  });

  it('stays on the same frame before the frame time passes', () => {
    updatePlatformerAmbient(FLAME_FRAME_SECONDS / 2);
    expect(getFlameFrameIndex()).toBe(FIRST_FRAME);
  });

  it('switches to the next frame after the frame time passes', () => {
    updatePlatformerAmbient(FLAME_FRAME_SECONDS);
    expect(getFlameFrameIndex()).toBe(SECOND_FRAME);
  });

  it('loops back to the first frame after the last one', () => {
    updatePlatformerAmbient(FLAME_FRAME_SECONDS * DEFAULT_FRAME_COUNT);
    expect(getFlameFrameIndex()).toBe(FIRST_FRAME);
  });

  it('loops over a custom frame count', () => {
    updatePlatformerAmbient(FLAME_FRAME_SECONDS * (THREE_FRAMES - 1));
    expect(getFlameFrameIndex(THREE_FRAMES)).toBe(THREE_FRAMES - 1);
    updatePlatformerAmbient(FLAME_FRAME_SECONDS);
    expect(getFlameFrameIndex(THREE_FRAMES)).toBe(FIRST_FRAME);
  });

  it('goes back to the first frame when reset', () => {
    updatePlatformerAmbient(FLAME_FRAME_SECONDS);
    resetPlatformerAmbient();
    expect(getFlameFrameIndex()).toBe(FIRST_FRAME);
  });
});

describe('glow flicker', () => {
  beforeEach(() => resetPlatformerAmbient());

  it('starts at the neutral brightness', () => {
    expect(getGlowFlicker()).toBe(NEUTRAL_GLOW);
  });

  it('always stays within the flicker amount around the neutral brightness', () => {
    const step = GLOW_FLICKER_SECONDS / 7;
    for (let sample = 0; sample < FLICKER_SAMPLES; sample += 1) {
      updatePlatformerAmbient(step);
      const flicker = getGlowFlicker();
      expect(flicker).toBeGreaterThanOrEqual(NEUTRAL_GLOW - GLOW_FLICKER_AMOUNT - FLOAT_MARGIN);
      expect(flicker).toBeLessThanOrEqual(NEUTRAL_GLOW + GLOW_FLICKER_AMOUNT + FLOAT_MARGIN);
    }
  });

  it('changes over time', () => {
    updatePlatformerAmbient(GLOW_FLICKER_SECONDS / 4);
    expect(getGlowFlicker()).not.toBe(NEUTRAL_GLOW);
  });
});
