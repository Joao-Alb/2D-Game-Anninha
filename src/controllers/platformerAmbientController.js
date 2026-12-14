import { FLAME_FRAME_SECONDS, GLOW_FLICKER_SECONDS, GLOW_FLICKER_AMOUNT } from '../config/platformer/view.js';

const FULL_TURN = Math.PI * 2;
const SECOND_WAVE_SPEED_RATIO = 2.7;
const SECOND_WAVE_STRENGTH = 0.5;
const FLAME_FRAME_COUNT = 2;

let elapsedSeconds = 0;

export function resetPlatformerAmbient() {
  elapsedSeconds = 0;
}

export function updatePlatformerAmbient(delta) {
  elapsedSeconds += delta;
}

export function getFlameFrameIndex(frameCount = FLAME_FRAME_COUNT) {
  return Math.floor(elapsedSeconds / FLAME_FRAME_SECONDS) % frameCount;
}

export function getGlowFlicker() {
  const phase = (FULL_TURN * elapsedSeconds) / GLOW_FLICKER_SECONDS;
  const wave = Math.sin(phase) + SECOND_WAVE_STRENGTH * Math.sin(phase * SECOND_WAVE_SPEED_RATIO);
  return 1 + (wave / (1 + SECOND_WAVE_STRENGTH)) * GLOW_FLICKER_AMOUNT;
}
