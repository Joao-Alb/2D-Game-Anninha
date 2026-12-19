import {
  FLOW_STAGES,
  LEVEL_ACTIVE_STAGES,
  LEVEL_OUTRO_PAUSE_SECONDS,
  LEVEL_DEFEAT_PAUSE_SECONDS,
} from '../config/flow.js';
import { CUTSCENE_NAMES } from '../config/cutscene.js';
import { MAX_FRAME_DELTA_SECONDS } from '../config/platformer/physics.js';
import {
  getCurrentLevel,
  getCurrentStage,
  beginPlaying,
  isPlayingLevel,
  startLevelCutscene,
  finishLevelCutscene,
  completeLevel,
  failLevel,
  finishOutro,
  finishDefeatPause,
} from './gameFlowController.js';
import {
  playPlatformerCutscene,
  updatePlatformerCutscene,
  isPlatformerCutscenePlaying,
  resetPlatformerCutscene,
} from './platformerCutsceneController.js';
import { resetPlatformerTriggers, takeFiredPlatformerTrigger } from './platformerTriggerController.js';
import { updatePlatformerPlayer } from './platformerPlayerController.js';
import { updatePlatformerThinAir } from './platformerThinAirController.js';
import { updatePlatformerCompanions, settleActorsOnGround } from './platformerCompanionController.js';
import { updatePlatformerCombat, tickPlatformerDamageTimers } from './platformerCombatController.js';
import { getPlatformerPlayer } from './platformerLevelController.js';
import { isPlatformerLevelWon, isPlatformerLevelLost } from './platformerObjectiveController.js';
import { updatePlatformerAnimations } from './platformerAnimationController.js';
import { updatePlatformerCamera, resetPlatformerCamera } from './platformerCameraController.js';
import { updatePlatformerAmbient, resetPlatformerAmbient } from './platformerAmbientController.js';
import { resetDamageFeedback, updateDamageFeedback } from './damageFeedbackController.js';
import { resetPlatformerParticles, updatePlatformerParticles } from './platformerParticleController.js';

const NO_WATCHED_PLAYER = null;

let preparedStage = null;
let pauseRemaining = 0;

export function beginPlatformerLevel() {
  resetPlatformerCutscene();
  resetDamageFeedback();
  resetPlatformerTriggers();
  resetPlatformerAmbient();
  resetPlatformerParticles();
  resetPlatformerCamera();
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
  playPlatformerCutscene(getLevelCutscene(cutsceneName));
  pauseRemaining = isPlatformerCutscenePlaying() ? 0 : pauseSeconds;
}

function enterIntro() {
  playPlatformerCutscene(getLevelCutscene(CUTSCENE_NAMES.intro));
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
  settleActorsOnGround(delta);
  updatePlatformerCutscene(delta);
  if (!isPlatformerCutscenePlaying()) {
    beginPlaying();
  }
}

function playTriggerCutscene(trigger) {
  playPlatformerCutscene(getLevelCutscene(trigger.cutscene));
  if (isPlatformerCutscenePlaying()) {
    startLevelCutscene();
  }
}

function runTriggers() {
  const trigger = takeFiredPlatformerTrigger();
  if (trigger !== null) {
    playTriggerCutscene(trigger);
  }
}

function resolveLevelOutcome() {
  if (isPlatformerLevelWon()) {
    completeLevel();
    return;
  }
  if (isPlatformerLevelLost()) {
    failLevel();
  }
}

function updatePlaying(delta) {
  updatePlatformerPlayer(delta);
  updatePlatformerThinAir(delta);
  updatePlatformerCombat(delta);
  updatePlatformerCompanions(delta);
  resolveLevelOutcome();
  if (isPlayingLevel()) {
    runTriggers();
  }
}

function updateLevelCutscene(delta) {
  tickPlatformerDamageTimers(delta);
  settleActorsOnGround(delta);
  updatePlatformerCutscene(delta);
  if (!isPlatformerCutscenePlaying()) {
    finishLevelCutscene();
  }
}

function updateCutsceneThenPause(delta, finishStage) {
  tickPlatformerDamageTimers(delta);
  settleActorsOnGround(delta);
  updatePlatformerCutscene(delta);
  if (isPlatformerCutscenePlaying()) {
    return;
  }
  pauseRemaining -= delta;
  if (pauseRemaining <= 0) {
    finishStage();
  }
}

const STAGE_UPDATES = {
  [FLOW_STAGES.levelIntro]: updateIntro,
  [FLOW_STAGES.playing]: updatePlaying,
  [FLOW_STAGES.levelCutscene]: updateLevelCutscene,
  [FLOW_STAGES.levelOutro]: (delta) => updateCutsceneThenPause(delta, finishOutro),
  [FLOW_STAGES.levelDefeat]: (delta) => updateCutsceneThenPause(delta, finishDefeatPause),
};

function clampFrameDelta(delta) {
  return Math.min(delta, MAX_FRAME_DELTA_SECONDS);
}

function getPlayerWatchedForLowLife() {
  if (LEVEL_ACTIVE_STAGES.includes(getCurrentStage())) {
    return getPlatformerPlayer();
  }
  return NO_WATCHED_PLAYER;
}

export function updatePlatformerLevel(rawDelta) {
  const delta = clampFrameDelta(rawDelta);
  prepareStageIfNew();
  STAGE_UPDATES[getCurrentStage()]?.(delta);
  updatePlatformerAnimations(delta);
  updatePlatformerParticles(delta);
  updatePlatformerAmbient(delta);
  updatePlatformerCamera(delta);
  updateDamageFeedback(delta, getPlayerWatchedForLowLife());
}
