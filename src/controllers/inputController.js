import { CONTROLS, MOUSE_BUTTON_CODES } from '../config/controls.js';

const pressedKeys = new Set();
const freshPresses = new Set();
let inputEnabled = true;
let pointerLocked = false;

function isControlKey(code) {
  return Object.values(CONTROLS).some((codes) => codes.includes(code));
}

export function pressKey(code) {
  if (!isControlKey(code)) {
    return;
  }
  if (inputEnabled && !pressedKeys.has(code)) {
    freshPresses.add(code);
  }
  pressedKeys.add(code);
}

export function releaseKey(code) {
  pressedKeys.delete(code);
}

export function releaseAllKeys() {
  pressedKeys.clear();
  freshPresses.clear();
}

export function pressPointerButton(button) {
  const code = MOUSE_BUTTON_CODES[button];
  if (code) {
    pressKey(code);
  }
}

export function pressMouseButton(button) {
  if (pointerLocked) {
    pressPointerButton(button);
  }
}

export function releaseMouseButton(button) {
  releaseKey(MOUSE_BUTTON_CODES[button]);
}

export function setPointerLocked(locked) {
  pointerLocked = locked;
}

export function isPointerLocked() {
  return pointerLocked;
}

export function setInputEnabled(enabled) {
  inputEnabled = enabled;
}

export function isInputEnabled() {
  return inputEnabled;
}

export function resetInput() {
  releaseAllKeys();
  inputEnabled = true;
  pointerLocked = false;
}

export function isActionPressed(action) {
  return inputEnabled && CONTROLS[action].some((code) => pressedKeys.has(code));
}

export function consumeActionPress(action) {
  const freshCodes = CONTROLS[action].filter((code) => freshPresses.has(code));
  freshCodes.forEach((code) => freshPresses.delete(code));
  return inputEnabled && freshCodes.length > 0;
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
