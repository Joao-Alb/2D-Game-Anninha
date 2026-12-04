import { describe, it, expect, beforeEach } from 'vitest';
import { shouldShowCrosshair, getCrosshairVisible } from '../../src/controllers/crosshairController.js';
import { resetGameFlow, startGame, beginPlaying, startLevelCutscene } from '../../src/controllers/gameFlowController.js';
import { resetInput, setPointerLocked } from '../../src/controllers/inputController.js';
import { FLOW_STAGES } from '../../src/config/flow.js';

const NON_PLAYING_STAGES = Object.values(FLOW_STAGES).filter((stage) => stage !== FLOW_STAGES.playing);

describe('shouldShowCrosshair', () => {
  it('shows the crosshair while playing with the mouse locked', () => {
    expect(shouldShowCrosshair(FLOW_STAGES.playing, true)).toBe(true);
  });

  it('hides the crosshair while playing without the mouse locked', () => {
    expect(shouldShowCrosshair(FLOW_STAGES.playing, false)).toBe(false);
  });

  it.each(NON_PLAYING_STAGES)('hides the crosshair in the %s stage even with the mouse locked', (stage) => {
    expect(shouldShowCrosshair(stage, true)).toBe(false);
  });
});

describe('getCrosshairVisible', () => {
  beforeEach(() => {
    resetGameFlow();
    resetInput();
    startGame();
  });

  it('is hidden during the level intro', () => {
    setPointerLocked(true);
    expect(getCrosshairVisible()).toBe(false);
  });

  it('is visible once the game is being played with the mouse locked', () => {
    beginPlaying();
    setPointerLocked(true);
    expect(getCrosshairVisible()).toBe(true);
  });

  it('is hidden when the mouse gets unlocked while playing', () => {
    beginPlaying();
    setPointerLocked(true);
    setPointerLocked(false);
    expect(getCrosshairVisible()).toBe(false);
  });

  it('is hidden during a cutscene', () => {
    beginPlaying();
    setPointerLocked(true);
    startLevelCutscene();
    expect(getCrosshairVisible()).toBe(false);
  });
});
