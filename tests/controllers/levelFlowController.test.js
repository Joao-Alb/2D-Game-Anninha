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

function buildLevel(cutscenes) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
    enemies: [{ id: 'robo1', type: 'robot', x: 20, z: 0, facing: 0 }],
    cutscenes,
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
