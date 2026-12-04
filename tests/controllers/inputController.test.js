import { describe, it, expect, beforeEach } from 'vitest';
import {
  pressKey,
  releaseKey,
  releaseAllKeys,
  setInputEnabled,
  resetInput,
  getMoveIntent,
  consumeActionPress,
  isActionPressed,
  pressMouseButton,
  releaseMouseButton,
  setPointerLocked,
  isPointerLocked,
} from '../../src/controllers/inputController.js';

describe('inputController', () => {
  beforeEach(() => {
    resetInput();
  });

  it('starts with no movement intent', () => {
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
  });

  it('moves forward when W is pressed', () => {
    pressKey('KeyW');
    expect(getMoveIntent().forward).toBe(1);
  });

  it('moves forward with the arrow up key too', () => {
    pressKey('ArrowUp');
    expect(getMoveIntent().forward).toBe(1);
  });

  it('moves backward when S is pressed', () => {
    pressKey('KeyS');
    expect(getMoveIntent().forward).toBe(-1);
  });

  it('cancels forward and backward when both are pressed', () => {
    pressKey('KeyW');
    pressKey('KeyS');
    expect(getMoveIntent().forward).toBe(0);
  });

  it('moves right with D and left with A', () => {
    pressKey('KeyD');
    expect(getMoveIntent().right).toBe(1);
    releaseKey('KeyD');
    pressKey('KeyA');
    expect(getMoveIntent().right).toBe(-1);
  });

  it('combines forward and right', () => {
    pressKey('KeyW');
    pressKey('ArrowRight');
    expect(getMoveIntent()).toEqual({ forward: 1, right: 1 });
  });

  it('keeps moving while another key for the same action is still pressed', () => {
    pressKey('KeyW');
    pressKey('ArrowUp');
    releaseKey('KeyW');
    expect(getMoveIntent().forward).toBe(1);
  });

  it('stops when the key is released', () => {
    pressKey('KeyW');
    releaseKey('KeyW');
    expect(getMoveIntent().forward).toBe(0);
  });

  it('ignores keys that are not controls', () => {
    pressKey('KeyP');
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
  });

  it('releases every key at once', () => {
    pressKey('KeyW');
    pressKey('KeyD');
    releaseAllKeys();
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
  });

  it('returns zero intent while input is disabled', () => {
    pressKey('KeyW');
    setInputEnabled(false);
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
  });

  it('moves again when input is enabled with the key still held', () => {
    pressKey('KeyW');
    setInputEnabled(false);
    setInputEnabled(true);
    expect(getMoveIntent().forward).toBe(1);
  });

  it('forgets held keys and enables input on reset', () => {
    pressKey('KeyW');
    setInputEnabled(false);
    resetInput();
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
    pressKey('KeyW');
    expect(getMoveIntent().forward).toBe(1);
  });

  it('consumes an action press only once per touch', () => {
    pressKey('Space');
    expect(consumeActionPress('action')).toBe(true);
    expect(consumeActionPress('action')).toBe(false);
  });

  it('does not repeat the action while the key is held', () => {
    pressKey('Space');
    consumeActionPress('action');
    pressKey('Space');
    pressKey('Space');
    expect(consumeActionPress('action')).toBe(false);
    expect(isActionPressed('action')).toBe(true);
  });

  it('consumes the action again after releasing and pressing the key', () => {
    pressKey('Space');
    consumeActionPress('action');
    releaseKey('Space');
    pressKey('Space');
    expect(consumeActionPress('action')).toBe(true);
  });

  it('keeps a quick tap that was released before being consumed', () => {
    pressKey('Space');
    releaseKey('Space');
    expect(consumeActionPress('action')).toBe(true);
  });

  it('has nothing to consume when no action key was touched', () => {
    expect(consumeActionPress('action')).toBe(false);
  });

  it('does not consume actions of other controls', () => {
    pressKey('KeyW');
    expect(consumeActionPress('action')).toBe(false);
  });

  it('does not consume the action while input is disabled', () => {
    setInputEnabled(false);
    pressKey('Space');
    setInputEnabled(true);
    expect(consumeActionPress('action')).toBe(false);
  });

  it('forgets a pending action press when everything is released', () => {
    pressKey('Space');
    releaseAllKeys();
    expect(consumeActionPress('action')).toBe(false);
  });

  it('triggers the action with the left mouse button when the pointer is locked', () => {
    setPointerLocked(true);
    pressMouseButton(0);
    expect(consumeActionPress('action')).toBe(true);
    releaseMouseButton(0);
    expect(isActionPressed('action')).toBe(false);
  });

  it('ignores the mouse click that only locks the pointer', () => {
    pressMouseButton(0);
    expect(consumeActionPress('action')).toBe(false);
  });

  it('ignores mouse buttons that are not mapped', () => {
    setPointerLocked(true);
    pressMouseButton(2);
    expect(consumeActionPress('action')).toBe(false);
  });

  it('remembers the pointer lock until reset', () => {
    setPointerLocked(true);
    expect(isPointerLocked()).toBe(true);
    resetInput();
    expect(isPointerLocked()).toBe(false);
  });
});
