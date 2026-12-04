import {
  FLOW_STAGES,
  LEVEL_ACTIVE_STAGES,
  LEVEL_OUTRO_PAUSE_SECONDS,
  LEVEL_DEFEAT_PAUSE_SECONDS,
} from '../config/flow.js';
import { CUTSCENE_NAMES } from '../config/cutscene.js';
import {
  getCurrentLevel,
  getCurrentStage,
  beginPlaying,
  isPlayingLevel,
  startLevelCutscene,
  finishLevelCutscene,
  resolveLevelOutcome,
  finishOutro,
  finishDefeatPause,
} from './gameFlowController.js';
import { playCutscene, updateCutscene, isCutscenePlaying, resetCutscene } from './cutsceneController.js';
import { resetTriggers, takeFiredTrigger } from './triggerController.js';
import { updatePlayer } from './playerController.js';
import { updateCombat } from './combatController.js';
import { updateCompanions } from './companionController.js';
import { updateDamageTimers } from './damageController.js';
import { updateActorAnimations } from './actorAnimationController.js';
import { resetDamageFeedback, updateDamageFeedback } from './damageFeedbackController.js';

let preparedStage = null;
let pauseRemaining = 0;

export function beginLevel() {
  resetCutscene();
  resetDamageFeedback();
  resetTriggers();
  preparedStage = null;
  pauseRemaining = 0;
}

function getLevelCutscene(cutsceneName) {
  const steps = getCurrentLevel().cutscenes?.[cutsceneName];
  if (Array.isArray(steps)) {
    return steps;
  }
  return [];
}

function enterWithCutscene(cutsceneName, pauseSeconds) {
  playCutscene(getLevelCutscene(cutsceneName));
  pauseRemaining = isCutscenePlaying() ? 0 : pauseSeconds;
}

function enterIntro() {
  playCutscene(getLevelCutscene(CUTSCENE_NAMES.intro));
}

function enterOutro() {
  enterWithCutscene(CUTSCENE_NAMES.victory, LEVEL_OUTRO_PAUSE_SECONDS);
}

function enterDefeat() {
  enterWithCutscene(CUTSCENE_NAMES.defeat, LEVEL_DEFEAT_PAUSE_SECONDS);
}

const STAGE_ENTRIES = {
  [FLOW_STAGES.levelIntro]: enterIntro,
  [FLOW_STAGES.levelOutro]: enterOutro,
  [FLOW_STAGES.levelDefeat]: enterDefeat,
};

function prepareStageIfNew() {
  const stage = getCurrentStage();
  if (stage === preparedStage) {
    return;
  }
  preparedStage = stage;
  STAGE_ENTRIES[stage]?.();
}

function updateIntro(delta) {
  updateCutscene(delta);
  if (!isCutscenePlaying()) {
    beginPlaying();
  }
}

function playTriggerCutscene(trigger) {
  playCutscene(getLevelCutscene(trigger.cutscene));
  if (isCutscenePlaying()) {
    startLevelCutscene();
  }
}

function runTriggers(delta) {
  const trigger = takeFiredTrigger(delta);
  if (trigger !== null) {
    playTriggerCutscene(trigger);
  }
}

function updatePlaying(delta) {
  updatePlayer(delta);
  updateCombat(delta);
  updateCompanions(delta);
  resolveLevelOutcome();
  if (isPlayingLevel()) {
    runTriggers(delta);
  }
}

function updateLevelCutscene(delta) {
  updateDamageTimers(delta);
  updateCutscene(delta);
  if (!isCutscenePlaying()) {
    finishLevelCutscene();
  }
}

function updateCutsceneThenPause(delta, finishStage) {
  updateDamageTimers(delta);
  updateCutscene(delta);
  if (isCutscenePlaying()) {
    return;
  }
  pauseRemaining -= delta;
  if (pauseRemaining <= 0) {
    finishStage();
  }
}

function updateOutro(delta) {
  updateCutsceneThenPause(delta, finishOutro);
}

function updateDefeat(delta) {
  updateCutsceneThenPause(delta, finishDefeatPause);
}

const STAGE_UPDATES = {
  [FLOW_STAGES.levelIntro]: updateIntro,
  [FLOW_STAGES.playing]: updatePlaying,
  [FLOW_STAGES.levelCutscene]: updateLevelCutscene,
  [FLOW_STAGES.levelOutro]: updateOutro,
  [FLOW_STAGES.levelDefeat]: updateDefeat,
};

export function updateLevel(delta) {
  prepareStageIfNew();
  STAGE_UPDATES[getCurrentStage()]?.(delta);
  updateActorAnimations(delta);
  updateDamageFeedback(delta, LEVEL_ACTIVE_STAGES.includes(getCurrentStage()));
}
