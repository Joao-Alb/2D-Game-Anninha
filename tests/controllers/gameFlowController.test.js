import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  resetGameFlow,
  startGame,
  getCurrentLevel,
  getCurrentLevelIndex,
  isLastLevel,
  completeLevel,
  failLevel,
  retryLevel,
  confirmMessage,
  handleTestKey,
  resolveLevelOutcome,
  isPlayingLevel,
  getFirstLevel,
  getNextScreen,
} from '../../src/controllers/gameFlowController.js';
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

describe('gameFlowController with one level', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
  });

  it('starts on the intro screen', () => {
    expect(getNextScreen()).toEqual({ name: 'intro', params: {} });
  });

  it('goes to the first level when the game starts', () => {
    startGame();
    expect(getNextScreen()).toEqual({ name: 'level', params: {} });
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
    expect(getCurrentLevelIndex()).toBe(FIRST_LEVEL_INDEX);
  });

  it('knows the only level is the last one', () => {
    expect(isLastLevel()).toBe(true);
  });

  it('shows the victory message when the level is completed', () => {
    startGame();
    completeLevel();
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.victory] });
  });

  it('goes to the ending after confirming the victory of the last level', () => {
    startGame();
    completeLevel();
    confirmMessage();
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.ending] });
  });

  it('goes back to the intro after confirming the ending', () => {
    startGame();
    completeLevel();
    confirmMessage();
    confirmMessage();
    expect(getNextScreen().name).toBe('intro');
    expect(getCurrentLevelIndex()).toBe(FIRST_LEVEL_INDEX);
  });

  it('shows the defeat message when the level fails', () => {
    startGame();
    failLevel();
    expect(getNextScreen()).toEqual({ name: 'message', params: MESSAGE_SCREENS[FLOW_STAGES.defeat] });
  });

  it('plays the same level again after a defeat', () => {
    startGame();
    failLevel();
    confirmMessage();
    expect(getNextScreen().name).toBe('level');
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
  });

  it('ignores completing or failing a level that is not being played', () => {
    completeLevel();
    failLevel();
    expect(getNextScreen().name).toBe('intro');
  });

  it('ignores retry when the player has not been defeated', () => {
    startGame();
    completeLevel();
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

  it('advances to the second level after confirming the victory', () => {
    completeLevel();
    confirmMessage();
    expect(getNextScreen().name).toBe('level');
    expect(getCurrentLevel()).toBe(SECOND_LEVEL);
    expect(getCurrentLevelIndex()).toBe(SECOND_LEVEL_INDEX);
    expect(isLastLevel()).toBe(true);
  });

  it('goes to the ending only after the second level', () => {
    completeLevel();
    confirmMessage();
    completeLevel();
    confirmMessage();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.ending]);
  });

  it('retries the second level without going back to the first', () => {
    completeLevel();
    confirmMessage();
    failLevel();
    retryLevel();
    expect(getCurrentLevel()).toBe(SECOND_LEVEL);
    expect(getNextScreen().name).toBe('level');
  });

  it('restarts from the first level after the ending', () => {
    completeLevel();
    confirmMessage();
    completeLevel();
    confirmMessage();
    confirmMessage();
    startGame();
    expect(getCurrentLevel()).toBe(FIRST_LEVEL);
  });
});

describe('handleTestKey', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
    startGame();
  });

  it('completes the level with the victory key', () => {
    handleTestKey(TEST_KEYS.victory);
    expect(isPlayingLevel()).toBe(false);
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });

  it('fails the level with the defeat key', () => {
    handleTestKey(TEST_KEYS.defeat);
    expect(isPlayingLevel()).toBe(false);
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.defeat]);
  });

  it('keeps playing when another key is pressed', () => {
    handleTestKey('KeyW');
    expect(isPlayingLevel()).toBe(true);
    expect(getNextScreen().name).toBe('level');
  });
});

describe('resolveLevelOutcome', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
    startGame();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
  });

  it('keeps playing while the level is neither won nor lost', () => {
    resolveLevelOutcome();
    expect(isPlayingLevel()).toBe(true);
  });

  it('completes the level when it is won', () => {
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });

  it('fails the level when it is lost', () => {
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.defeat]);
  });

  it('prefers the victory when the level is won and lost at the same time', () => {
    isLevelWon.mockReturnValue(true);
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });

  it('does not change the stage once the level is already over', () => {
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().params).toEqual(MESSAGE_SCREENS[FLOW_STAGES.victory]);
  });

  it('does nothing outside a level', () => {
    resetGameFlow();
    isLevelWon.mockReturnValue(true);
    resolveLevelOutcome();
    expect(getNextScreen().name).toBe('intro');
  });
});

describe('isPlayingLevel', () => {
  beforeEach(() => {
    useLevels(FIRST_LEVEL);
    resetGameFlow();
  });

  it('is false on the intro and true while a level is played', () => {
    expect(isPlayingLevel()).toBe(false);
    startGame();
    expect(isPlayingLevel()).toBe(true);
  });
});

describe('getFirstLevel', () => {
  it('returns the first level even when a later one is current', () => {
    useLevels(FIRST_LEVEL, SECOND_LEVEL);
    resetGameFlow();
    startGame();
    completeLevel();
    confirmMessage();
    expect(getFirstLevel()).toBe(FIRST_LEVEL);
  });
});
