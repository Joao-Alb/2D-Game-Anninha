import { describe, it, expect, beforeEach, vi } from 'vitest';
import { beginLevel, updateLevel } from '../../src/controllers/levelFlowController.js';
import {
  resetGameFlow,
  startGame,
  getCurrentStage,
  getNextScreen,
  handleTestKey,
  isPlayingLevel,
} from '../../src/controllers/gameFlowController.js';
import { setDebugEnabled } from '../../src/controllers/debugController.js';
import { isCutscenePlaying, skipCutscene } from '../../src/controllers/cutsceneController.js';
import { startLevel, getPlayer, getActorById } from '../../src/controllers/levelController.js';
import { resetInput, isInputEnabled } from '../../src/controllers/inputController.js';
import { resetCamera } from '../../src/controllers/cameraController.js';
import { updatePlayer } from '../../src/controllers/playerController.js';
import { updateCombat } from '../../src/controllers/combatController.js';
import { updateCompanions } from '../../src/controllers/companionController.js';
import { isLevelWon, isLevelLost } from '../../src/controllers/objectiveController.js';
import { FLOW_STAGES, TEST_KEYS, LEVEL_OUTRO_PAUSE_SECONDS, LEVEL_DEFEAT_PAUSE_SECONDS } from '../../src/config/flow.js';
import { triggerDamageFeedback, getDamageVignetteOpacity } from '../../src/controllers/damageFeedbackController.js';
import { DAMAGE_VIGNETTE_SECONDS } from '../../src/config/damageFeedback.js';
import { ACTOR_POSES } from '../../src/config/actors.js';

const { mockLevels } = vi.hoisted(() => ({ mockLevels: [] }));

vi.mock('../../src/config/levels/index.js', () => ({ LEVELS: mockLevels }));
vi.mock('../../src/controllers/objectiveController.js');
vi.mock('../../src/controllers/playerController.js');
vi.mock('../../src/controllers/combatController.js');
vi.mock('../../src/controllers/companionController.js');

const FRAME_SECONDS = 0.125;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const INTRO_STEPS = [
  { type: 'teleport', actorId: 'robo1', x: 5, z: 5 },
  { type: 'wait', seconds: 0.5 },
];
const VICTORY_STEPS = [
  { type: 'wait', seconds: 0.5 },
  { type: 'teleport', actorId: 'ela', x: 9, z: 9 },
];

function buildLevel(cutscenes, triggers) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
    enemies: [{ id: 'robo1', type: 'robot', x: 20, z: 0, facing: 0 }],
    cutscenes,
    triggers,
  };
}

function enterLevel(level) {
  mockLevels.length = 0;
  mockLevels.push(level);
  resetGameFlow();
  startGame();
  resetInput();
  resetCamera();
  startLevel(level);
  beginLevel();
}

function runSeconds(seconds) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    updateLevel(FRAME_SECONDS);
  }
}

function reachPlaying() {
  updateLevel(FRAME_SECONDS);
  runSeconds(1);
}

describe('level flow with cutscenes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    setDebugEnabled(true);
    enterLevel(buildLevel({ intro: INTRO_STEPS, victory: VICTORY_STEPS }));
  });

  it('plays the intro cutscene first with the input disabled', () => {
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(isCutscenePlaying()).toBe(true);
    expect(getActorById('robo1')).toMatchObject({ x: 5, z: 5 });
    expect(isInputEnabled()).toBe(false);
  });

  it('does not move the player, fight or move the companions during the intro', () => {
    runSeconds(0.25);
    expect(updatePlayer).not.toHaveBeenCalled();
    expect(updateCombat).not.toHaveBeenCalled();
    expect(updateCompanions).not.toHaveBeenCalled();
  });

  it('starts playing when the intro ends and gives the input back', () => {
    reachPlaying();
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
    expect(isInputEnabled()).toBe(true);
  });

  it('starts playing when the intro is skipped', () => {
    updateLevel(FRAME_SECONDS);
    skipCutscene();
    updateLevel(FRAME_SECONDS);
    expect(isPlayingLevel()).toBe(true);
  });

  it('updates player, combat and companions while playing', () => {
    reachPlaying();
    vi.clearAllMocks();
    updateLevel(FRAME_SECONDS);
    expect(updatePlayer).toHaveBeenCalledWith(FRAME_SECONDS);
    expect(updateCombat).toHaveBeenCalledWith(FRAME_SECONDS);
    expect(updateCompanions).toHaveBeenCalledWith(FRAME_SECONDS);
  });

  it('plays the victory cutscene when the level is won, without fighting', () => {
    reachPlaying();
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    vi.clearAllMocks();
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(true);
    expect(updatePlayer).not.toHaveBeenCalled();
    expect(updateCombat).not.toHaveBeenCalled();
    expect(updateCompanions).not.toHaveBeenCalled();
  });

  it('goes to the victory message only after the victory cutscene ends', () => {
    reachPlaying();
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(0.25);
    expect(getNextScreen().name).toBe('level');
    runSeconds(0.5);
    expect(getPlayer()).toMatchObject({ x: 9, z: 9 });
    expect(getNextScreen()).toMatchObject({ name: 'message', params: { titleKey: 'victoryTitle' } });
  });

  it('plays the victory cutscene after the debug victory key', () => {
    reachPlaying();
    handleTestKey(TEST_KEYS.victory);
    updateLevel(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(true);
  });

  it('waits the defeat pause before the defeat message', () => {
    reachPlaying();
    isLevelLost.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
    runSeconds(LEVEL_DEFEAT_PAUSE_SECONDS - FRAME_SECONDS * 2);
    expect(getNextScreen().name).toBe('level');
    runSeconds(FRAME_SECONDS * 3);
    expect(getNextScreen()).toMatchObject({ name: 'message', params: { titleKey: 'defeatTitle' } });
  });

  it('does not fight during the defeat pause', () => {
    reachPlaying();
    isLevelLost.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    vi.clearAllMocks();
    runSeconds(0.25);
    expect(updateCombat).not.toHaveBeenCalled();
    expect(updateCompanions).not.toHaveBeenCalled();
  });

  it('plays the intro again when the level restarts', () => {
    reachPlaying();
    enterLevel(buildLevel({ intro: INTRO_STEPS, victory: VICTORY_STEPS }));
    updateLevel(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(true);
  });
});

describe('level flow without cutscenes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    enterLevel(buildLevel(undefined));
  });

  it('goes straight from the intro to playing', () => {
    updateLevel(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(false);
    expect(isPlayingLevel()).toBe(true);
  });

  it('uses the default pause before the victory message', () => {
    reachPlaying();
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    runSeconds(LEVEL_OUTRO_PAUSE_SECONDS - FRAME_SECONDS * 2);
    expect(getNextScreen().name).toBe('level');
    runSeconds(FRAME_SECONDS * 3);
    expect(getNextScreen()).toMatchObject({ name: 'message', params: { titleKey: 'victoryTitle' } });
  });

  it('counts the hit flash down during the pause', () => {
    reachPlaying();
    getActorById('robo1').hitFlashRemaining = 0.25;
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(0.5);
    expect(getActorById('robo1').hitFlashRemaining).toBe(0);
  });

  it('fades the damage vignette with the delta during the pause', () => {
    reachPlaying();
    triggerDamageFeedback();
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(DAMAGE_VIGNETTE_SECONDS);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('clears the damage feedback when the level restarts', () => {
    reachPlaying();
    triggerDamageFeedback();
    enterLevel(buildLevel({ intro: INTRO_STEPS, victory: VICTORY_STEPS }));
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('keeps animating the actors during the pause', () => {
    reachPlaying();
    const robot = getActorById('robo1');
    robot.pose = ACTOR_POSES.lying;
    robot.animation = { name: 'fall', elapsed: 0, duration: 0.5 };
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(0.5);
    expect(robot.animation).toBeNull();
  });
});

describe('level flow with an empty cutscene list', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    enterLevel(buildLevel({ intro: [], victory: [] }));
  });

  it('behaves like a level without cutscenes', () => {
    updateLevel(FRAME_SECONDS);
    expect(isPlayingLevel()).toBe(true);
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(false);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });
});

const TRIGGER_STEPS = [
  { type: 'teleport', actorId: 'eu1', x: 7, z: 7 },
  { type: 'wait', seconds: 0.5 },
];
const TRIGGER_AREA = { minX: 40, maxX: 50, minZ: -5, maxZ: 5 };
const INSIDE_TRIGGER_AREA_X = 45;
const OUTSIDE_TRIGGER_AREA_X = 0;
const AREA_TRIGGER = { id: 'enterArea', when: { type: 'playerInArea', area: TRIGGER_AREA }, cutscene: 'middle' };
const TRIGGER_CUTSCENE_SECONDS = 0.5;

function enterLevelWithTrigger(trigger, cutscenes) {
  enterLevel(buildLevel({ middle: TRIGGER_STEPS, ...cutscenes }, [trigger]));
  reachPlaying();
  vi.clearAllMocks();
}

function enterTriggerArea() {
  getPlayer().x = INSIDE_TRIGGER_AREA_X;
}

function leaveTriggerArea() {
  getPlayer().x = OUTSIDE_TRIGGER_AREA_X;
}

function runUntilTriggerCutsceneEnds() {
  runSeconds(TRIGGER_CUTSCENE_SECONDS + FRAME_SECONDS * 2);
}

describe('level flow with a trigger cutscene', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    enterLevelWithTrigger(AREA_TRIGGER);
  });

  it('keeps playing while the trigger condition is not met', () => {
    runSeconds(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('plays the trigger cutscene in the middle of the level with the input disabled', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
    expect(isCutscenePlaying()).toBe(true);
    expect(isInputEnabled()).toBe(false);
  });

  it('pauses the player, the combat and the companions during the cutscene', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    vi.clearAllMocks();
    updateLevel(FRAME_SECONDS);
    expect(updatePlayer).not.toHaveBeenCalled();
    expect(updateCombat).not.toHaveBeenCalled();
    expect(updateCompanions).not.toHaveBeenCalled();
  });

  it('runs the cutscene steps and goes back to playing when it ends', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    updateLevel(FRAME_SECONDS);
    expect(getActorById('eu1')).toMatchObject({ x: 7, z: 7 });
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
    runUntilTriggerCutsceneEnds();
    expect(isPlayingLevel()).toBe(true);
    expect(isInputEnabled()).toBe(true);
  });

  it('goes back to playing when the cutscene is skipped', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    updateLevel(FRAME_SECONDS);
    skipCutscene();
    updateLevel(FRAME_SECONDS);
    expect(isPlayingLevel()).toBe(true);
  });

  it('resumes the player, the combat and the companions after the cutscene', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    runUntilTriggerCutsceneEnds();
    vi.clearAllMocks();
    updateLevel(FRAME_SECONDS);
    expect(updatePlayer).toHaveBeenCalledWith(FRAME_SECONDS);
    expect(updateCombat).toHaveBeenCalledWith(FRAME_SECONDS);
    expect(updateCompanions).toHaveBeenCalledWith(FRAME_SECONDS);
  });

  it('does not repeat a trigger that fires once', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    runUntilTriggerCutsceneEnds();
    leaveTriggerArea();
    updateLevel(FRAME_SECONDS);
    enterTriggerArea();
    runSeconds(1);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
  });

  it('fires the trigger again when the level restarts', () => {
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    enterLevel(buildLevel({ middle: TRIGGER_STEPS }, [AREA_TRIGGER]));
    reachPlaying();
    enterTriggerArea();
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
  });

  it('wins the level instead of playing a trigger cutscene at the same moment', () => {
    enterTriggerArea();
    isLevelWon.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
  });
});

describe('level flow with a trigger that cannot play', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
  });

  it('stays in playing when the trigger cutscene does not exist', () => {
    enterLevelWithTrigger({ ...AREA_TRIGGER, cutscene: 'missing' });
    enterTriggerArea();
    runSeconds(1);
    expect(isPlayingLevel()).toBe(true);
  });

  it('stays in playing when the trigger cutscene is empty', () => {
    enterLevelWithTrigger(AREA_TRIGGER, { middle: [] });
    enterTriggerArea();
    runSeconds(1);
    expect(isPlayingLevel()).toBe(true);
  });
});

describe('level flow with a defeat cutscene', () => {
  const DEFEAT_STEPS = [{ type: 'wait', seconds: 2 }];

  beforeEach(() => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    enterLevel(buildLevel({ defeat: DEFEAT_STEPS }));
    reachPlaying();
  });

  it('plays the defeat cutscene instead of the default pause', () => {
    isLevelLost.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(LEVEL_DEFEAT_PAUSE_SECONDS + 0.5);
    expect(getNextScreen().name).toBe('level');
    expect(isCutscenePlaying()).toBe(true);
  });

  it('shows the defeat message right after the defeat cutscene ends', () => {
    isLevelLost.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    runSeconds(2 + FRAME_SECONDS * 3);
    expect(getNextScreen()).toMatchObject({ name: 'message', params: { titleKey: 'defeatTitle' } });
  });

  it('does not fight during the defeat cutscene', () => {
    isLevelLost.mockReturnValue(true);
    updateLevel(FRAME_SECONDS);
    vi.clearAllMocks();
    runSeconds(0.5);
    expect(updateCombat).not.toHaveBeenCalled();
    expect(updateCompanions).not.toHaveBeenCalled();
  });
});

describe('level flow with a cutscene name that is not a list', () => {
  it('ignores a cutscene that is not a list of steps', () => {
    vi.clearAllMocks();
    isLevelWon.mockReturnValue(false);
    isLevelLost.mockReturnValue(false);
    enterLevel(buildLevel({ intro: 'not a list' }));
    updateLevel(FRAME_SECONDS);
    expect(isPlayingLevel()).toBe(true);
  });
});
