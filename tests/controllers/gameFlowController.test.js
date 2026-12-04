import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  resetGameFlow,
  startGame,
  getCurrentLevel,
  getCurrentLevelIndex,
  getCurrentStage,
  isLastLevel,
  beginPlaying,
  completeLevel,
  failLevel,
  finishOutro,
  finishDefeatPause,
  startLevelCutscene,
  finishLevelCutscene,
  retryLevel,
  confirmMessage,
  handleTestKey,
  resolveLevelOutcome,
  isPlayingLevel,
  shouldLeaveLevel,
  getFirstLevel,
  getNextScreen,
} from '../../src/controllers/gameFlowController.js';
import { setDebugEnabled } from '../../src/controllers/debugController.js';
import { MESSAGE_SCREENS, FLOW_STAGES, TEST_KEYS } from '../../src/config/flow.js';
import { isLevelWon, isLevelLost } from '../../src/controllers/objectiveController.js';

const { mockLevels } = vi.hoisted(() => ({ mockLevels: [] }));

vi.mock('../../src/config/levels/index.js', () => ({ LEVELS: mockLevels }));
vi.mock('../../src/controllers/objectiveController.js');

const FIRST_LEVEL = { id: 'first' };
const SECOND_LEVEL = { id: 'second' };
const FIRST_LEVEL_INDEX = 0;
const SECOND_LEVEL_INDEX = 1;

function useLevels(...levels) {
  mockLevels.length = 0;
  mockLevels.push(...levels);
}

function winLevel() {
  beginPlaying();
  completeLevel();
  finishOutro();
}

function loseLevel() {
  beginPlaying();
  failLevel();
  finishDefeatPause();
}

function startAndPlay() {
  startGame();
  beginPlaying();
}

describe('gameFlowController with one level', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
  });

  it('starts on the intro screen', () => {
    expect(getNextScreen()).toEqual({ name: 'intro', params: {} });
  });

  it('enters the level intro when the game starts', () => {
    startGame();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getNextScreen()).toEqual({ name: 'level', params: {} });
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
    expect(getCurrentLevelIndex()).toBe(FIRST_LEVEL_INDEX);
  });

  it('knows the only level is the last one', () => {
    expect(isLastLevel()).toBe(true);
  });

  it('starts playing when the level intro ends', () => {
    startGame();
    beginPlaying();
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
    expect(isPlayingLevel()).toBe(true);
  });

  it('ignores beginPlaying outside the level intro', () => {
    beginPlaying();
    expect(getCurrentStage()).toBe(FLOW_STAGES.intro);
  });

  it('stays on the level screen during the outro after completing the level', () => {
    startAndPlay();
    completeLevel();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    expect(getNextScreen().name).toBe('level');
    expect(shouldLeaveLevel()).toBe(false);
  });

  it('shows the victory message when the outro ends', () => {
    startAndPlay();
    completeLevel();
    finishOutro();
    expect(shouldLeaveLevel()).toBe(true);
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.victory] });
  });

  it('stays on the level screen during the defeat pause after failing the level', () => {
    startAndPlay();
    failLevel();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
    expect(getNextScreen().name).toBe('level');
  });

  it('shows the defeat message when the defeat pause ends', () => {
    startAndPlay();
    failLevel();
    finishDefeatPause();
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.defeat] });
  });

  it('goes to the ending after confirming the victory of the last level', () => {
    startGame();
    winLevel();
    confirmMessage();
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.ending] });
  });

  it('goes back to the intro after confirming the ending', () => {
    startGame();
    winLevel();
    confirmMessage();
    confirmMessage();
    expect(getNextScreen().name).toBe('intro');
    expect(getCurrentLevelIndex()).toBe(FIRST_LEVEL_INDEX);
  });

  it('plays the same level again, starting by its intro, after a defeat', () => {
    startGame();
    loseLevel();
    confirmMessage();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getNextScreen().name).toBe('level');
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
  });

  it('ignores completing or failing a level that is not being played', () => {
    completeLevel();
    failLevel();
    expect(getNextScreen().name).toBe('intro');
  });

  it('ignores completing or failing during the level intro', () => {
    startGame();
    completeLevel();
    failLevel();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
  });

  it('ignores finishing the outro or the defeat pause out of order', () => {
    startAndPlay();
    finishOutro();
    finishDefeatPause();
    expect(isPlayingLevel()).toBe(true);
  });

  it('ignores retry when the player has not been defeated', () => {
    startGame();
    winLevel();
    retryLevel();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });
});

describe('gameFlowController with two levels', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL, SECOND_LEVEL);
    resetGameFlow();
    startGame();
  });

  it('knows the first level is not the last one', () => {
    expect(isLastLevel()).toBe(false);
  });

  it('advances to the intro of the second level after confirming the victory', () => {
    winLevel();
    confirmMessage();
    expect(getNextScreen().name).toBe('level');
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getCurrentLevel()).toBe(SECOND_LEVEL);
    expect(getCurrentLevelIndex()).toBe(SECOND_LEVEL_INDEX);
    expect(isLastLevel()).toBe(true);
  });

  it('goes to the ending only after the second level', () => {
    winLevel();
    confirmMessage();
    winLevel();
    confirmMessage();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.ending]);
  });

  it('retries the second level without going back to the first', () => {
    winLevel();
    confirmMessage();
    loseLevel();
    retryLevel();
    expect(getCurrentLevel()).toBe(SECOND_LEVEL);
    expect(getNextScreen().name).toBe('level');
  });

  it('restarts from the first level after the ending', () => {
    winLevel();
    confirmMessage();
    winLevel();
    confirmMessage();
    confirmMessage();
    startGame();
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
  });
});

describe('handleTestKey with debug enabled', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
    startAndPlay();
    setDebugEnabled(true);
  });

  it('starts the victory outro with the victory key', () => {
    handleTestKey(TEST_KEYS.victory);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });

  it('starts the defeat pause with the defeat key', () => {
    handleTestKey(TEST_KEYS.defeat);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
  });

  it('keeps playing when another key is pressed', () => {
    handleTestKey('KeyW');
    expect(isPlayingLevel()).toBe(true);
    expect(getNextScreen().name).toBe('level');
  });

  it('ignores the keys during the level intro', () => {
    resetGameFlow();
    startGame();
    handleTestKey(TEST_KEYS.victory);
    handleTestKey(TEST_KEYS.defeat);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
  });
});

describe('handleTestKey with debug disabled', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
    startAndPlay();
    setDebugEnabled(false);
  });

  it('ignores the victory key', () => {
    handleTestKey(TEST_KEYS.victory);
    expect(isPlayingLevel()).toBe(true);
  });

  it('ignores the defeat key', () => {
    handleTestKey(TEST_KEYS.defeat);
    expect(isPlayingLevel()).toBe(true);
  });
});

describe('resolveLevelOutcome', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
    startAndPlay();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
  });

  it('keeps playing while the level is neither won nor lost', () => {
    resolveLevelOutcome();
    expect(isPlayingLevel()).toBe(true);
  });

  it('starts the outro when the level is won', () => {
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });

  it('starts the defeat pause when the level is lost', () => {
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
  });

  it('prefers the victory when the level is won and lost at the same time', () => {
    isLevelWon.mockReturnValue(true);
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });

  it('does not change the stage once the level is already over', () => {
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });

  it('does nothing outside a level', () => {
    resetGameFlow();
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().name).toBe('intro');
  });
});

describe('isPlayingLevel and shouldLeaveLevel', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
  });

  it('leaves the level on the intro screen and plays only in the playing stage', () => {
    expect(isPlayingLevel()).toBe(false);
    expect(shouldLeaveLevel()).toBe(true);
    startGame();
    expect(isPlayingLevel()).toBe(false);
    expect(shouldLeaveLevel()).toBe(false);
    beginPlaying();
    expect(isPlayingLevel()).toBe(true);
    expect(shouldLeaveLevel()).toBe(false);
  });
});

describe('getFirstLevel', () => {
  it('returns the first level even when a later one is current', () => {
    useLevels(FIRST_LEVEL, SECOND_LEVEL);
    resetGameFlow();
    startGame();
    winLevel();
    confirmMessage();
    expect(getFirstLevel()).toBe(FIRST_LEVEL);
  });
});

describe('level cutscene stage', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
  });

  it('enters the cutscene stage from playing and stays on the level screen', () => {
    startAndPlay();
    startLevelCutscene();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
    expect(getNextScreen().name).toBe('level');
    expect(shouldLeaveLevel()).toBe(false);
    expect(isPlayingLevel()).toBe(false);
  });

  it('goes back to playing when the cutscene ends', () => {
    startAndPlay();
    startLevelCutscene();
    finishLevelCutscene();
    expect(isPlayingLevel()).toBe(true);
  });

  it('only enters the cutscene stage while playing', () => {
    startGame();
    startLevelCutscene();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
  });

  it('only leaves the cutscene stage when it is in it', () => {
    startAndPlay();
    finishLevelCutscene();
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
  });

  it('does not complete or fail the level in the middle of the cutscene', () => {
    startAndPlay();
    startLevelCutscene();
    completeLevel();
    failLevel();
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
  });
});

describe('level messages', () => {
  const MESSAGES_LEVEL = {
    id: 'custom',
    messages: { victoryTitleKey: 'customVictoryTitle', victoryBodyKey: 'customVictoryBody', defeatBodyKey: 'customDefeatBody' },
  };
  const PARTIAL_LEVEL = { id: 'partial', messages: { victoryBodyKey: 'customVictoryBody' } };

  beforeEach(() => {
    resetGameFlow();
  });

  it('uses the level victory title and body instead of the global ones', () => {
    useLevels(MESSAGES_LEVEL);
    startGame();
    winLevel();
    expect(getNextScreen().params).toEqual({
      ...MESSAGE_SCREENS[FLOW_STAGES.victory],
      titleKey: 'customVictoryTitle',
      bodyKey: 'customVictoryBody',
    });
  });

  it('falls back to the global key for the part the level does not override', () => {
    useLevels(PARTIAL_LEVEL);
    startGame();
    winLevel();
    const { params } = getNextScreen();
    expect(params.titleKey).toBe(MESSAGE_SCREENS[FLOW_STAGES.victory].titleKey);
    expect(params.bodyKey).toBe('customVictoryBody');
    expect(params.buttonKey).toBe(MESSAGE_SCREENS[FLOW_STAGES.victory].buttonKey);
  });

  it('uses the global victory message when the level has no messages', () => {
    useLevels(FIRST_LEVEL);
    startGame();
    winLevel();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });

  it('can override the defeat message too', () => {
    useLevels(MESSAGES_LEVEL);
    startGame();
    loseLevel();
    expect(getNextScreen().params).toEqual({
      ...MESSAGE_SCREENS[FLOW_STAGES.defeat],
      bodyKey: 'customDefeatBody',
    });
  });

  it('keeps the global ending message', () => {
    useLevels(MESSAGES_LEVEL);
    startGame();
    winLevel();
    confirmMessage();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.ending]);
  });
});
