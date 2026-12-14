import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  selectLevels,
  resetGameFlow,
  startGame,
  getCurrentLevel,
  getFirstLevel,
  isLastLevel,
  getNextScreen,
} from '../../src/controllers/gameFlowController.js';
import { SCREEN_NAMES } from '../../src/config/flow.js';

const { mockLevels } = vi.hoisted(() => ({ mockLevels: [] }));

vi.mock('../../src/config/levels/index.js', () => ({ LEVELS: mockLevels }));
vi.mock('../../src/controllers/objectiveController.js');

const THREE_D_LEVEL = { id: 'threeD' };
const FIRST_FLAT_LEVEL = { id: 'flatOne', messages: { victoryTitleKey: 'level2VictoryTitle' } };
const SECOND_FLAT_LEVEL = { id: 'flatTwo' };

describe('selectLevels', () => {
  beforeEach(() => {
    mockLevels.length = 0;
    mockLevels.push(THREE_D_LEVEL);
    selectLevels(mockLevels);
    resetGameFlow();
  });

  it('uses the default level list until another one is selected', () => {
    expect(getFirstLevel()).toBe(THREE_D_LEVEL);
  });

  it('switches the whole flow to the selected levels', () => {
    selectLevels([FIRST_FLAT_LEVEL, SECOND_FLAT_LEVEL]);
    startGame();
    expect(getFirstLevel()).toBe(FIRST_FLAT_LEVEL);
    expect(getCurrentLevel()).toBe(FIRST_FLAT_LEVEL);
    expect(isLastLevel()).toBe(false);
  });

  it('knows the last level of the selected list', () => {
    selectLevels([FIRST_FLAT_LEVEL]);
    startGame();
    expect(isLastLevel()).toBe(true);
  });

  it('opens the level screen after the game starts with the selected levels', () => {
    selectLevels([FIRST_FLAT_LEVEL]);
    startGame();
    expect(getNextScreen().name).toBe(SCREEN_NAMES.level);
  });
});
