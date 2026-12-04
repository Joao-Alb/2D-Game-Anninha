import { LEVELS } from '../config/levels/index.js';
import { FLOW_STAGES, MESSAGE_SCREENS, SCREEN_NAMES, TEST_KEYS } from '../config/flow.js';
import { isLevelWon, isLevelLost } from './objectiveController.js';

let currentStage = FLOW_STAGES.intro;
let currentLevelIndex = 0;

export function resetGameFlow() {
  currentStage = FLOW_STAGES.intro;
  currentLevelIndex = 0;
}

export function getFirstLevel() {
  return LEVELS[0];
}

export function getCurrentLevel() {
  return LEVELS[currentLevelIndex];
}

export function getCurrentLevelIndex() {
  return currentLevelIndex;
}

export function isLastLevel() {
  return currentLevelIndex === LEVELS.length - 1;
}

function isInStage(stage) {
  return currentStage === stage;
}

export function startGame() {
  currentLevelIndex = 0;
  currentStage = FLOW_STAGES.level;
}

export function completeLevel() {
  if (isInStage(FLOW_STAGES.level)) {
    currentStage = FLOW_STAGES.victory;
  }
}

export function failLevel() {
  if (isInStage(FLOW_STAGES.level)) {
    currentStage = FLOW_STAGES.defeat;
  }
}

export function resolveLevelOutcome() {
  if (!isInStage(FLOW_STAGES.level)) {
    return;
  }
  if (isLevelWon()) {
    completeLevel();
    return;
  }
  if (isLevelLost()) {
    failLevel();
  }
}

export function retryLevel() {
  if (isInStage(FLOW_STAGES.defeat)) {
    currentStage = FLOW_STAGES.level;
  }
}

function continueAfterVictory() {
  if (isLastLevel()) {
    currentStage = FLOW_STAGES.ending;
    return;
  }
  currentLevelIndex = currentLevelIndex + 1;
  currentStage = FLOW_STAGES.level;
}

export function confirmMessage() {
  if (isInStage(FLOW_STAGES.victory)) {
    continueAfterVictory();
    return;
  }
  if (isInStage(FLOW_STAGES.defeat)) {
    retryLevel();
    return;
  }
  if (isInStage(FLOW_STAGES.ending)) {
    resetGameFlow();
  }
}

export function handleTestKey(code) {
  if (code === TEST_KEYS.victory) {
    completeLevel();
    return;
  }
  if (code === TEST_KEYS.defeat) {
    failLevel();
  }
}

export function isPlayingLevel() {
  return isInStage(FLOW_STAGES.level);
}

export function getNextScreen() {
  if (isInStage(FLOW_STAGES.intro)) {
    return { name: SCREEN_NAMES.intro, params: {} };
  }
  if (isInStage(FLOW_STAGES.level)) {
    return { name: SCREEN_NAMES.level, params: {} };
  }
  return { name: SCREEN_NAMES.message, params: { ...MESSAGE_SCREENS[currentStage] } };
}
