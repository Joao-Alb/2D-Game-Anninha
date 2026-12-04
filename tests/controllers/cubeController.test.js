import { describe, it, expect, beforeEach } from 'vitest';
import { advanceCubeRotation, getCubeRotation, resetCubeRotation } from '../../src/controllers/cubeController.js';
import { CUBE_ROTATION_SPEED } from '../../src/config/constants.js';

const ONE_SECOND = 1;
const HALF_SECOND = 0.5;

describe('advanceCubeRotation', () => {
  beforeEach(() => {
    resetCubeRotation();
  });

  it('starts with no rotation', () => {
    expect(getCubeRotation()).toBe(0);
  });

  it('rotates by the configured speed in one second', () => {
    advanceCubeRotation(ONE_SECOND);
    expect(getCubeRotation()).toBe(CUBE_ROTATION_SPEED);
  });

  it('accumulates rotation across frames', () => {
    advanceCubeRotation(HALF_SECOND);
    advanceCubeRotation(HALF_SECOND);
    expect(getCubeRotation()).toBe(CUBE_ROTATION_SPEED);
  });
});
