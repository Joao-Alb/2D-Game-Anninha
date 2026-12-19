import { describe, it, expect } from 'vitest';
import { hasActorId, hasTextKey, hasValidSpeakerNameKey } from '../../src/controllers/platformerStepChecksController.js';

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

describe('hasTextKey', () => {
  it('accepts a step whose text key exists in the texts', () => {
    expect(hasTextKey({ textKey: 'level1IntroEuFirstMeeting' })).toBe(true);
  });

  it('rejects a text key that does not exist in the texts', () => {
    expect(hasTextKey({ textKey: 'missingText' })).toBe(false);
  });

  it('rejects a step without a text key or with a key that is not a text', () => {
    expect(hasTextKey({})).toBe(false);
    expect(hasTextKey({ textKey: 7 })).toBe(false);
    expect(hasTextKey({ textKey: null })).toBe(false);
  });
});

describe('hasValidSpeakerNameKey', () => {
  it('accepts a step without a speaker name key', () => {
    expect(hasValidSpeakerNameKey({})).toBe(true);
  });

  it('accepts a speaker name key that exists in the texts', () => {
    expect(hasValidSpeakerNameKey({ speakerNameKey: 'elaName' })).toBe(true);
  });

  it('rejects a speaker name key that does not exist in the texts', () => {
    expect(hasValidSpeakerNameKey({ speakerNameKey: 'missingName' })).toBe(false);
  });

  it('rejects a speaker name key that is not a text', () => {
    expect(hasValidSpeakerNameKey({ speakerNameKey: 7 })).toBe(false);
    expect(hasValidSpeakerNameKey({ speakerNameKey: null })).toBe(false);
  });
});
