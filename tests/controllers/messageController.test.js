import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  startMessageDelay,
  updateMessageDelay,
  tryConfirmMessage,
  isMessageConfirmKey,
} from '../../src/controllers/messageController.js';
import { confirmMessage } from '../../src/controllers/gameFlowController.js';
import { MESSAGE_CONFIRM_DELAY_SECONDS } from '../../src/config/flow.js';

vi.mock('../../src/controllers/gameFlowController.js');

describe('message confirmation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    startMessageDelay();
  });

  it('refuses to confirm right after the message appears', () => {
    expect(tryConfirmMessage()).toBe(false);
    expect(confirmMessage).not.toHaveBeenCalled();
  });

  it('refuses to confirm while the delay has not passed', () => {
    updateMessageDelay(MESSAGE_CONFIRM_DELAY_SECONDS / 2);
    expect(tryConfirmMessage()).toBe(false);
  });

  it('confirms once the delay has passed', () => {
    updateMessageDelay(MESSAGE_CONFIRM_DELAY_SECONDS);
    expect(tryConfirmMessage()).toBe(true);
    expect(confirmMessage).toHaveBeenCalledOnce();
  });

  it('waits the delay again for the next message', () => {
    updateMessageDelay(MESSAGE_CONFIRM_DELAY_SECONDS);
    startMessageDelay();
    expect(tryConfirmMessage()).toBe(false);
  });

  it('accepts space and enter as confirm keys and nothing else', () => {
    expect(isMessageConfirmKey('Space')).toBe(true);
    expect(isMessageConfirmKey('Enter')).toBe(true);
    expect(isMessageConfirmKey('KeyW')).toBe(false);
  });
});
