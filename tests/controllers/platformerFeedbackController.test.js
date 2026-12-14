import { describe, it, expect } from 'vitest';
import { getPlatformerActorOpacity } from '../../src/controllers/platformerFeedbackController.js';
import { BLINK_PERIOD_SECONDS, DOWNED_OPACITY } from '../../src/config/platformer/animation.js';

const FULL_OPACITY = 1;
const HIDDEN_OPACITY = 0;
const HALF_PERIOD = BLINK_PERIOD_SECONDS / 2;
const ONE_AND_A_HALF_PERIODS = BLINK_PERIOD_SECONDS * 1.5;

function buildActor(overrides = {}) {
  return { opacity: FULL_OPACITY, invulnerableRemaining: 0, ...overrides };
}

describe('getPlatformerActorOpacity', () => {
  it('keeps the actor opacity when it is not invulnerable', () => {
    expect(getPlatformerActorOpacity(buildActor())).toBe(FULL_OPACITY);
    expect(getPlatformerActorOpacity(buildActor({ opacity: HIDDEN_OPACITY }))).toBe(HIDDEN_OPACITY);
  });

  it('dims an invulnerable actor on the blink-out phase', () => {
    const actor = buildActor({ invulnerableRemaining: HALF_PERIOD });
    expect(getPlatformerActorOpacity(actor)).toBe(DOWNED_OPACITY);
  });

  it('shows an invulnerable actor on the blink-in phase', () => {
    const actor = buildActor({ invulnerableRemaining: ONE_AND_A_HALF_PERIODS });
    expect(getPlatformerActorOpacity(actor)).toBe(FULL_OPACITY);
  });

  it('alternates while the invulnerability runs out', () => {
    const phases = [HALF_PERIOD, ONE_AND_A_HALF_PERIODS, HALF_PERIOD + BLINK_PERIOD_SECONDS * 2].map((remaining) =>
      getPlatformerActorOpacity(buildActor({ invulnerableRemaining: remaining })),
    );
    expect(phases).toEqual([DOWNED_OPACITY, FULL_OPACITY, DOWNED_OPACITY]);
  });
});
