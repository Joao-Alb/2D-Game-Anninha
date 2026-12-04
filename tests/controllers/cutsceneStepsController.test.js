import { describe, it, expect } from 'vitest';
import { isStepWellFormed } from '../../src/controllers/cutsceneStepsController.js';

const VALID_POINT = { x: 1, y: 2, z: 3 };

function buildMoveStep(overrides = {}) {
  return { type: 'moveActor', actorId: 'robo1', to: { x: 4, z: 5 }, ...overrides };
}

function buildCameraStep(overrides = {}) {
  return { type: 'camera', position: VALID_POINT, lookAt: VALID_POINT, ...overrides };
}

describe('moveActor step data', () => {
  it('accepts a destination with numeric x and z and no speed', () => {
    expect(isStepWellFormed(buildMoveStep())).toBe(true);
  });

  it('accepts a positive speed', () => {
    expect(isStepWellFormed(buildMoveStep({ speed: 6 }))).toBe(true);
  });

  it('rejects a step without destination', () => {
    expect(isStepWellFormed(buildMoveStep({ to: undefined }))).toBe(false);
    expect(isStepWellFormed(buildMoveStep({ to: null }))).toBe(false);
  });

  it('rejects a destination with non numeric coordinates', () => {
    expect(isStepWellFormed(buildMoveStep({ to: { x: 'a', z: 5 } }))).toBe(false);
    expect(isStepWellFormed(buildMoveStep({ to: { x: 4 } }))).toBe(false);
    expect(isStepWellFormed(buildMoveStep({ to: { x: NaN, z: 5 } }))).toBe(false);
  });

  it('rejects a speed that is zero, negative or not a number', () => {
    expect(isStepWellFormed(buildMoveStep({ speed: 0 }))).toBe(false);
    expect(isStepWellFormed(buildMoveStep({ speed: -2 }))).toBe(false);
    expect(isStepWellFormed(buildMoveStep({ speed: 'fast' }))).toBe(false);
  });

  it('rejects a step without actor id', () => {
    expect(isStepWellFormed(buildMoveStep({ actorId: undefined }))).toBe(false);
  });
});

describe('camera step data', () => {
  it('accepts position and lookAt with numeric x, y and z', () => {
    expect(isStepWellFormed(buildCameraStep())).toBe(true);
  });

  it('rejects a missing position or lookAt', () => {
    expect(isStepWellFormed(buildCameraStep({ position: undefined }))).toBe(false);
    expect(isStepWellFormed(buildCameraStep({ lookAt: null }))).toBe(false);
  });

  it('rejects a point that lacks one of the coordinates', () => {
    expect(isStepWellFormed(buildCameraStep({ position: { x: 1, z: 3 } }))).toBe(false);
    expect(isStepWellFormed(buildCameraStep({ lookAt: { x: 1, y: 2 } }))).toBe(false);
  });

  it('rejects a point with non numeric coordinates', () => {
    expect(isStepWellFormed(buildCameraStep({ position: { x: 1, y: 'high', z: 3 } }))).toBe(false);
    expect(isStepWellFormed(buildCameraStep({ lookAt: { x: NaN, y: 2, z: 3 } }))).toBe(false);
  });
});
