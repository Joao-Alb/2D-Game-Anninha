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
  pressPointerButton,
  releasePointerButton,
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

  it('triggers the action with the left mouse button', () => {
    pressPointerButton(0);
    expect(consumeActionPress('action')).toBe(true);
    releasePointerButton(0);
    expect(isActionPressed('action')).toBe(false);
  });

  it('ignores mouse buttons that are not mapped', () => {
    pressPointerButton(2);
    expect(consumeActionPress('action')).toBe(false);
  });

  it('ignores the release of mouse buttons that are not mapped', () => {
    pressPointerButton(0);
    releasePointerButton(2);
    expect(isActionPressed('action')).toBe(true);
  });

  it('shoots with X, with J and with the left mouse button', () => {
    ['KeyX', 'KeyJ'].forEach((code) => {
      resetInput();
      pressKey(code);
      expect(isActionPressed('shoot')).toBe(true);
      expect(consumeActionPress('shoot')).toBe(true);
    });
    resetInput();
    pressPointerButton(0);
    expect(consumeActionPress('shoot')).toBe(true);
  });

  it('keeps shooting while X is held and stops when it is released', () => {
    pressKey('KeyX');
    consumeActionPress('shoot');
    expect(isActionPressed('shoot')).toBe(true);
    releaseKey('KeyX');
    expect(isActionPressed('shoot')).toBe(false);
  });

  it('does not move, jump or act when X is pressed', () => {
    pressKey('KeyX');
    expect(getMoveIntent()).toEqual({ forward: 0, right: 0 });
    expect(isActionPressed('jump')).toBe(false);
    expect(isActionPressed('action')).toBe(false);
  });
});
