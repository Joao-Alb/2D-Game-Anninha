import {
  FLOW_STAGES,
  LEVEL_OUTRO_PAUSE_SECONDS,
  LEVEL_DEFEAT_PAUSE_SECONDS,
} from '../config/flow.js';
import { CUTSCENE_NAMES } from '../config/cutscene.js';
import {
  getCurrentLevel,
  getCurrentStage,
  beginPlaying,
  resolveLevelOutcome,
  finishOutro,
  finishDefeatPause,
} from './gameFlowController.js';
import { playCutscene, updateCutscene, isCutscenePlaying, resetCutscene } from './cutsceneController.js';
import { updatePlayer } from './playerController.js';
import { updateCombat } from './combatController.js';
import { updateCompanions } from './companionController.js';
import { updateDamageTimers } from './damageController.js';
import { updateActorAnimations } from './actorAnimationController.js';

let preparedStage = null;
let pauseRemaining = 0;

export function beginLevel() {
  resetCutscene();
  preparedStage = null;
  pauseRemaining = 0;
}

function getLevelCutscene(cutsceneName) {
  return getCurrentLevel().cutscenes?.[cutsceneName] ?? [];
}

function enterIntro() {
  playCutscene(getLevelCutscene(CUTSCENE_NAMES.intro));
}

function enterOutro() {
  playCutscene(getLevelCutscene(CUTSCENE_NAMES.victory));
  pauseRemaining = isCutscenePlaying() ? 0 : LEVEL_OUTRO_PAUSE_SECONDS;
}

function enterDefeat() {
  pauseRemaining = LEVEL_DEFEAT_PAUSE_SECONDS;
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

function updatePlaying(delta) {
  updatePlayer(delta);
  updateCombat(delta);
  updateCompanions(delta);
  resolveLevelOutcome();
}

function updateOutro(delta) {
  updateDamageTimers(delta);
  updateCutscene(delta);
  if (isCutscenePlaying()) {
    return;
  }
  pauseRemaining -= delta;
  if (pauseRemaining <= 0) {
    finishOutro();
  }
}

function updateDefeat(delta) {
  updateDamageTimers(delta);
  pauseRemaining -= delta;
  if (pauseRemaining <= 0) {
    finishDefeatPause();
  }
}

const STAGE_UPDATES = {
  [FLOW_STAGES.levelIntro]: updateIntro,
  [FLOW_STAGES.playing]: updatePlaying,
  [FLOW_STAGES.levelOutro]: updateOutro,
  [FLOW_STAGES.levelDefeat]: updateDefeat,
};

export function updateLevel(delta) {
  prepareStageIfNew();
  STAGE_UPDATES[getCurrentStage()]?.(delta);
  updateActorAnimations(delta);
}
