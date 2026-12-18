import { describe, it, expect, beforeEach, vi } from 'vitest';
import { beginPlatformerLevel, updatePlatformerLevel } from '../../src/controllers/platformerFlowController.js';
import { startPlatformerLevel, getPlatformerPlayer, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { setPlatformerViewport } from '../../src/controllers/platformerCameraController.js';
import { damagePlatformerEnemy } from '../../src/controllers/platformerEnemyController.js';
import { resetPlatformerProjectiles } from '../../src/controllers/platformerProjectileController.js';
import { resetInput } from '../../src/controllers/inputController.js';
import { handlePlatformerCutsceneKey } from '../../src/controllers/platformerCutsceneController.js';
import { startGame, resetGameFlow, getCurrentStage, shouldLeaveLevel } from '../../src/controllers/gameFlowController.js';
import { FLOW_STAGES, LEVEL_OUTRO_PAUSE_SECONDS, LEVEL_DEFEAT_PAUSE_SECONDS } from '../../src/config/flow.js';
import { getDamageVignetteOpacity } from '../../src/controllers/damageFeedbackController.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { LOW_LIFE_RATIO } from '../../src/config/damageFeedback.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

const { mockLevels } = vi.hoisted(() => ({ mockLevels: [] }));

vi.mock('../../src/config/platformer/levels/index.js', () => ({ PLATFORMER_LEVELS: mockLevels }));

const FRAME_SECONDS = 0.05;
const HUGE_FRAME_SECONDS = 10;
const ENEMY_MAX_LIFE = PLATFORMER_ENEMY_TYPES.caterpillar.maxLife;
const THIN_AIR = { lifeLossPerSecond: 5, minLife: 10 };
const THIN_AIR_WAIT_SECONDS = 2;
const SAY_ELA = { type: 'say', actorId: 'ela', textKey: 'level2ProposalElaNo' };

function startFlow(levelOverrides = {}) {
  const level = buildPlatformerLevel(levelOverrides);
  mockLevels.length = 0;
  mockLevels.push(level);
  resetGameFlow();
  startGame();
  resetInput();
  startPlatformerLevel(level);
  resetPlatformerProjectiles();
  setPlatformerViewport(1280, 720);
  beginPlatformerLevel();
}

function runFrames(count) {
  for (let frame = 0; frame < count; frame += 1) {
    updatePlatformerLevel(FRAME_SECONDS);
  }
}

function runSeconds(seconds) {
  runFrames(Math.ceil(seconds / FRAME_SECONDS));
}

describe('platformer level flow', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

  it('goes straight to playing when the level has no intro cutscene', () => {
    startFlow();
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
  });

  it('plays the intro cutscene before the player can play', () => {
    startFlow({ cutscenes: { intro: [SAY_ELA] } });
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    handlePlatformerCutsceneKey('Enter', false);
    runFrames(3);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
  });

  it('takes life with thin air only while playing and not during a cutscene', () => {
    startFlow({ thinAir: THIN_AIR, cutscenes: { intro: [SAY_ELA] } });
    runSeconds(THIN_AIR_WAIT_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
    handlePlatformerCutsceneKey('Enter', false);
    runFrames(3);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
    runSeconds(THIN_AIR_WAIT_SECONDS);
    expect(getPlatformerPlayer().life).toBeLessThan(PLAYER_MAX_LIFE);
  });

  it('wins the level when the caterpillar is defeated and then leaves to the victory message', () => {
    startFlow();
    runFrames(2);
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), ENEMY_MAX_LIFE);
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    runSeconds(LEVEL_OUTRO_PAUSE_SECONDS + 1);
    expect(getCurrentStage()).toBe(FLOW_STAGES.victory);
    expect(shouldLeaveLevel()).toBe(true);
  });

  it('loses the level when the player runs out of life and then leaves to the defeat message', () => {
    startFlow();
    runFrames(2);
    getPlatformerPlayer().life = 0;
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
    runSeconds(LEVEL_DEFEAT_PAUSE_SECONDS + 1);
    expect(getCurrentStage()).toBe(FLOW_STAGES.defeat);
    expect(shouldLeaveLevel()).toBe(true);
  });

  it('limits a huge frame so a long pause does not end in a single update', () => {
    startFlow();
    runFrames(2);
    getPlatformerPlayer().life = 0;
    runFrames(2);
    updatePlatformerLevel(HUGE_FRAME_SECONDS);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelDefeat);
  });

  it('plays the victory cutscene before showing the victory message', () => {
    startFlow({ cutscenes: { victory: [SAY_ELA] } });
    runFrames(2);
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), ENEMY_MAX_LIFE);
    runSeconds(1);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    handlePlatformerCutsceneKey('Enter', false);
    runSeconds(LEVEL_OUTRO_PAUSE_SECONDS + 1);
    expect(getCurrentStage()).toBe(FLOW_STAGES.victory);
  });

  it('runs a trigger cutscene when the player enters its area and then goes back to playing', () => {
    startFlow({
      cutscenes: { proposal: [SAY_ELA] },
      triggers: [{ id: 'proposal', when: { type: 'playerInArea', area: { minX: 10, maxX: 20 } }, cutscene: 'proposal' }],
    });
    runFrames(2);
    getPlatformerPlayer().x = 12;
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelCutscene);
    handlePlatformerCutsceneKey('Enter', false);
    runFrames(3);
    expect(getCurrentStage()).toBe(FLOW_STAGES.playing);
  });

  it('does not let the player act during a trigger cutscene', () => {
    startFlow({
      cutscenes: { proposal: [SAY_ELA] },
      triggers: [{ id: 'proposal', when: { type: 'playerInArea', area: { minX: 10, maxX: 20 } }, cutscene: 'proposal' }],
    });
    runFrames(2);
    getPlatformerPlayer().x = 12;
    runFrames(3);
    const frozenX = getPlatformerPlayer().x;
    runFrames(10);
    expect(getPlatformerPlayer().x).toBe(frozenX);
  });

  it('wins and loses only while playing', () => {
    startFlow({ cutscenes: { intro: [SAY_ELA] } });
    runFrames(2);
    getPlatformerPlayer().life = 0;
    runFrames(2);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelIntro);
  });
});

describe('low life pulse in the platformer flow', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

  it('does not pulse while the player has plenty of life', () => {
    startFlow();
    runFrames(5);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('pulses while the player is playing with low life', () => {
    startFlow();
    runFrames(2);
    getPlatformerPlayer().life = PLAYER_MAX_LIFE * LOW_LIFE_RATIO;
    runFrames(5);
    expect(getDamageVignetteOpacity()).toBeGreaterThan(0);
  });

  it('stops pulsing when the player dies', () => {
    startFlow();
    runFrames(2);
    getPlatformerPlayer().life = PLAYER_MAX_LIFE * LOW_LIFE_RATIO;
    runFrames(5);
    getPlatformerPlayer().life = 0;
    runFrames(2);
    expect(getDamageVignetteOpacity()).toBe(0);
  });

  it('stops pulsing once the level is won', () => {
    startFlow();
    runFrames(2);
    getPlatformerPlayer().life = PLAYER_MAX_LIFE * LOW_LIFE_RATIO;
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), ENEMY_MAX_LIFE);
    runFrames(3);
    expect(getCurrentStage()).toBe(FLOW_STAGES.levelOutro);
    expect(getDamageVignetteOpacity()).toBe(0);
  });
});
