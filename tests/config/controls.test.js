import { describe, it, expect } from 'vitest';
import { CONTROLS, MESSAGE_CONFIRM_CODES } from '../../src/config/controls.js';
import { CUTSCENE_CONTROLS } from '../../src/config/cutscene.js';
import { TEST_KEYS } from '../../src/config/flow.js';
import { TEXTS } from '../../src/config/texts.js';

const SHOOT_KEY = 'KeyX';

function getActionsUsing(code) {
  return Object.keys(CONTROLS).filter((action) => CONTROLS[action].includes(code));
}

describe('controls', () => {
  it('shoots with X first, then J and the left mouse button', () => {
    expect(CONTROLS.shoot).toEqual([SHOOT_KEY, 'KeyJ', 'MouseLeft']);
  });

  it('uses X for shooting only', () => {
    expect(getActionsUsing(SHOOT_KEY)).toEqual(['shoot']);
  });

  it('does not use X in the cutscene, message or test keys', () => {
    expect(CUTSCENE_CONTROLS.advance).not.toContain(SHOOT_KEY);
    expect(MESSAGE_CONFIRM_CODES).not.toContain(SHOOT_KEY);
    expect(Object.values(TEST_KEYS)).not.toContain(SHOOT_KEY);
  });

  it('tells the player about the X key in the controls hint', () => {
    expect(TEXTS.platformerControlsHint).toContain('X');
    expect(TEXTS.platformerControlsHint).toContain('atirar');
  });
});
