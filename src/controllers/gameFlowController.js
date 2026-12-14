import { LEVELS } from '../config/levels/index.js';
import { FLOW_STAGES, LEVEL_STAGES, LEVEL_MESSAGE_KEYS, MESSAGE_SCREENS, SCREEN_NAMES, TEST_KEYS } from '../config/flow.js';
import { isLevelWon, isLevelLost } from './objectiveController.js';
import { isDebugEnabled } from './debugController.js';

let currentStage = FLOW_STAGES.intro;
let currentLevelIndex = 0;
let levels = LEVELS;

export function selectLevels(levelList) {
  levels = levelList;
}

export function resetGameFlow() {
  currentStage = FLOW_STAGES.intro;
  currentLevelIndex = 0;
}

export function getFirstLevel() {
  return levels[0];
}

export function getCurrentLevel() {
  return levels[currentLevelIndex];
}

export function getCurrentLevelIndex() {
  return currentLevelIndex;
}

export function getCurrentStage() {
  return currentStage;
}

export function isLastLevel() {
  return currentLevelIndex === levels.length - 1;
}

function isInStage(stage) {
  return currentStage === stage;
}

export function startGame() {
  currentLevelIndex = 0;
  currentStage = FLOW_STAGES.levelIntro;
}

export function beginPlaying() {
  if (isInStage(FLOW_STAGES.levelIntro)) {
    currentStage = FLOW_STAGES.playing;
  }
}

export function startLevelCutscene() {
  if (isInStage(FLOW_STAGES.playing)) {
    currentStage = FLOW_STAGES.levelCutscene;
  }
}

export function finishLevelCutscene() {
  if (isInStage(FLOW_STAGES.levelCutscene)) {
    currentStage = FLOW_STAGES.playing;
  }
}

export function completeLevel() {
  if (isInStage(FLOW_STAGES.playing)) {
    currentStage = FLOW_STAGES.levelOutro;
  }
}

export function failLevel() {
  if (isInStage(FLOW_STAGES.playing)) {
    currentStage = FLOW_STAGES.levelDefeat;
  }
}

export function finishOutro() {
  if (isInStage(FLOW_STAGES.levelOutro)) {
    currentStage = FLOW_STAGES.victory;
  }
}

export function finishDefeatPause() {
  if (isInStage(FLOW_STAGES.levelDefeat)) {
    currentStage = FLOW_STAGES.defeat;
  }
}

export function resolveLevelOutcome() {
  if (!isInStage(FLOW_STAGES.playing)) {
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
    currentStage = FLOW_STAGES.levelIntro;
  }
}

function continueAfterVictory() {
  if (isLastLevel()) {
    currentStage = FLOW_STAGES.ending;
    return;
  }
  currentLevelIndex = currentLevelIndex + 1;
  currentStage = FLOW_STAGES.levelIntro;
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
  if (!isDebugEnabled()) {
    return;
  }
  if (code === TEST_KEYS.victory) {
    completeLevel();
    return;
  }
  if (code === TEST_KEYS.defeat) {
    failLevel();
  }
}

export function isPlayingLevel() {
  return isInStage(FLOW_STAGES.playing);
}

export function shouldLeaveLevel() {
  return !LEVEL_STAGES.includes(currentStage);
}

function getMessageParams() {
  const params = { ...MESSAGE_SCREENS[currentStage] };
  const overrideKeys = LEVEL_MESSAGE_KEYS[currentStage];
  if (overrideKeys === undefined) {
    return params;
  }
  const messages = getCurrentLevel().messages ?? {};
  params.titleKey = messages[overrideKeys.titleKey] ?? params.titleKey;
  params.bodyKey = messages[overrideKeys.bodyKey] ?? params.bodyKey;
  return params;
}

export function getNextScreen() {
  if (isInStage(FLOW_STAGES.intro)) {
    return { name: SCREEN_NAMES.intro, params: {} };
  }
  if (!shouldLeaveLevel()) {
    return { name: SCREEN_NAMES.level, params: {} };
  }
  return { name: SCREEN_NAMES.message, params: getMessageParams() };
}
