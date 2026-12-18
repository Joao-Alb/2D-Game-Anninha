import { describe, it, expect, beforeEach } from 'vitest';
import {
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
import { FLOW_STAGES, SCREEN_NAMES } from '../../src/config/flow.js';

function winCurrentLevel() {
  beginPlaying();
  completeLevel();
  finishOutro();
}

function winThroughLevel(levelNumber) {
  for (let played = 0; played < levelNumber; played += 1) {
    winCurrentLevel();
    confirmMessage();
  }
}

describe('platformer game flow', () => {
  beforeEach(() => {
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
    expect(isLastLevel()).toBe(false);
  });

  it('goes to level 3 when the victory message of level 2 is confirmed', () => {
    winThroughLevel(2);
    expect(getCurrentLevel().id).toBe('level3');
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.level);
    expect(isLastLevel()).toBe(true);
  });

  it('shows the ending after winning level 3', () => {
    winThroughLevel(3);
    expect(getCurrentStage()).toBe(FLOW_STAGES.ending);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.message);
    expect(getNextScreen().params.titleKey).toBe('endingTitle');
  });

  it('shows the own victory and defeat messages of level 3', () => {
    winThroughLevel(2);
    winCurrentLevel();
    expect(getNextScreen().params.titleKey).toBe('level3VictoryTitle');
    expect(getNextScreen().params.bodyKey).toBe('level3VictoryBody');
  });

  it('shows the own defeat message of level 3 and plays level 3 again', () => {
    winThroughLevel(2);
    beginPlaying();
    failLevel();
    finishDefeatPause();
    expect(getNextScreen().params.titleKey).toBe('level3DefeatTitle');
    expect(getNextScreen().params.bodyKey).toBe('level3DefeatBody');
    confirmMessage();
    expect(getCurrentLevel().id).toBe('level3');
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
    winThroughLevel(3);
    confirmMessage();
    expect(getCurrentStage()).toBe(FLOW_STAGES.intro);
    expect(getNextScreen().name).toBe(SCREEN_NAMES.intro);
  });
});
