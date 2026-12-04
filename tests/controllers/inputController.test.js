import { describe, it, expect, beforeEach } from 'vitest';
import {
  pressKey,
  releaseKey,
  releaseAllKeys,
  setInputEnabled,
  resetInput,
  getMoveIntent,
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
});
