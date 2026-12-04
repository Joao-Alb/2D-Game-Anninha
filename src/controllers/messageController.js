import { MESSAGE_CONFIRM_CODES } from '../config/controls.js';
import { MESSAGE_CONFIRM_DELAY_SECONDS } from '../config/flow.js';
import { confirmMessage } from './gameFlowController.js';

let confirmDelayRemaining = 0;

export function startMessageDelay() {
  confirmDelayRemaining = MESSAGE_CONFIRM_DELAY_SECONDS;
}

export function updateMessageDelay(delta) {
  confirmDelayRemaining = Math.max(0, confirmDelayRemaining - delta);
}

export function isMessageConfirmKey(code) {
  return MESSAGE_CONFIRM_CODES.includes(code);
}

export function tryConfirmMessage() {
  if (confirmDelayRemaining > 0) {
    return false;
  }
  confirmMessage();
  return true;
}
