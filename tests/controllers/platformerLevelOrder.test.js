import { describe, it, expect, beforeEach } from 'vitest';
import {
  selectLevels,
  resetGameFlow,
  startGame,
  beginPlaying,
  completeLevel,
  failLevel,
  finishOutro,
  finishDefeatPause,
  confirmMessage,
  getCurrentLevel,
  getCurrentStage,
  getNextScreen,
  isLastLevel,
} from '../../src/controllers/gameFlowController.js';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { FLOW_STAGES, SCREEN_NAMES } from '../../src/config/flow.js';

function winCurrentLevel() {
  beginPlaying();
  completeLevel();
  finishOutro();
}

describe('platformer game flow', () => {
  beforeEach(() => {
    selectLevels(PLATFORMER_LEVELS);
    resetGameFlow();
    startGame();
  });

  it('starts on level 1', () => {
    expect(getCurrentLevel().id).toBe('level1');
    expect(isLastLevel()).toBe(false);
  });

  it('shows the victory message after winning level 1', () => {
    winCurrentLevel();
    expect(getCurrentStage()).toBe(FLOW_STAGES.victory);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.message);
    expect(getNextScreen().params.titleKey).toBe('victoryTitle');
  });

  it('goes to level 2 when the victory message of level 1 is confirmed', () => {
    winCurrentLevel();
    confirmMessage();
    expect(getCurrentLevel().id).toBe('level2');
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.level);
    expect(isLastLevel()).toBe(true);
  });

  it('shows the ending after winning level 2', () => {
    winCurrentLevel();
    confirmMessage();
    winCurrentLevel();
    confirmMessage();
    expect(getCurrentStage()).toBe(FLOW_STAGES.ending);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.message);
    expect(getNextScreen().params.titleKey).toBe('endingTitle');
  });

  it('plays level 1 again after a defeat in level 1', () => {
    beginPlaying();
    failLevel();
    finishDefeatPause();
    confirmMessage();
    expect(getCurrentLevel().id).toBe('level1');
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
  });

  it('goes back to the start screen after the ending is confirmed', () => {
    winCurrentLevel();
    confirmMessage();
    winCurrentLevel();
    confirmMessage();
    confirmMessage();
    expect(getCurrentStage()).toBe(FLOW_STAGES.intro);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.intro);
  });
});
