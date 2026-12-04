import { CONTROLS } from '../config/controls.js';

const pressedKeys = new Set();
let inputEnabled = true;

function isControlKey(code) {
  return Object.values(CONTROLS).some((codes) => codes.includes(code));
}

export function pressKey(code) {
  if (isControlKey(code)) {
    pressedKeys.add(code);
  }
}

export function releaseKey(code) {
  pressedKeys.delete(code);
}

export function releaseAllKeys() {
  pressedKeys.clear();
}

export function setInputEnabled(enabled) {
  inputEnabled = enabled;
}

export function isInputEnabled() {
  return inputEnabled;
}

export function resetInput() {
  pressedKeys.clear();
  inputEnabled = true;
}

export function isActionPressed(action) {
  return inputEnabled && CONTROLS[action].some((code) => pressedKeys.has(code));
}

function getActionValue(action) {
  if (isActionPressed(action)) {
    return 1;
  }
  return 0;
}

export function getMoveIntent() {
  return {
    forward: getActionValue('forward') - getActionValue('backward'),
    right: getActionValue('right') - getActionValue('left'),
  };
}
