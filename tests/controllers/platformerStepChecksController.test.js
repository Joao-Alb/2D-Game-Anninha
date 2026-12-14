import { describe, it, expect } from 'vitest';
import { hasActorId } from '../../src/controllers/platformerStepChecksController.js';

describe('hasActorId', () => {
  it('accepts a step with a text actor id', () => {
    expect(hasActorId({ actorId: 'ela' })).toBe(true);
  });

  it('rejects a step without an actor id', () => {
    expect(hasActorId({})).toBe(false);
  });

  it('rejects an actor id that is not a text', () => {
    expect(hasActorId({ actorId: 7 })).toBe(false);
    expect(hasActorId({ actorId: null })).toBe(false);
  });
});
