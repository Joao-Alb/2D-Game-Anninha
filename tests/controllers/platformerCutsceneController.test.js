import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  playPlatformerCutscene,
  updatePlatformerCutscene,
  isPlatformerCutscenePlaying,
  resetPlatformerCutscene,
  handlePlatformerCutsceneKey,
  handlePlatformerCutsceneMouse,
} from '../../src/controllers/platformerCutsceneController.js';
import { startPlatformerLevel, getPlatformerActorById, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { getCurrentDialogue } from '../../src/controllers/dialogueController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { isInputEnabled, resetInput } from '../../src/controllers/inputController.js';
import {
  getPlatformerCameraX,
  getFollowCameraX,
  setPlatformerViewport,
  resetPlatformerCamera,
  updatePlatformerCamera,
} from '../../src/controllers/platformerCameraController.js';
import { updatePlatformerAnimations } from '../../src/controllers/platformerAnimationController.js';
import {
  getPlatformerParticles,
  resetPlatformerParticles,
  updatePlatformerParticles,
} from '../../src/controllers/platformerParticleController.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { buildPlatformerLevel, buildStairsLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 0.1;
const WEAK_LIFE = 20;
const POSE_SETTLE_SECONDS = 1;
const EU_LINE = { type: 'say', actorId: 'eu', textKey: 'level2ProposalEuAsk' };
const ELA_LINE = { type: 'say', actorId: 'ela', textKey: 'level2ProposalElaNo' };
const NARRATION = { type: 'narrate', textKey: 'level2ProposalEuAsk' };
const SECOND_NARRATION = { type: 'narrate', textKey: 'level2ProposalElaNo' };

function run(seconds) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    updatePlatformerCutscene(FRAME_SECONDS);
  }
}

describe('platformer cutscenes', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(buildPlatformerLevel());
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('shows a line with the speaker name and waits for the player to advance', () => {
    playPlatformerCutscene([EU_LINE, ELA_LINE]);
    run(1);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: 'euName', textKey: 'level2ProposalEuAsk' });
    handlePlatformerCutsceneKey('Enter', false);
    run(0.1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
  });

  it('shows the speaker name from the step instead of the actor name when the step has one', () => {
    playPlatformerCutscene([{ ...EU_LINE, speakerNameKey: 'elaName' }]);
    run(1);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: 'elaName', textKey: 'level2ProposalEuAsk' });
  });

  it('skips a line whose speaker name key does not exist in the texts and warns', () => {
    playPlatformerCutscene([{ ...EU_LINE, speakerNameKey: 'missingName' }]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(getCurrentDialogue()).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('shows a narration with no speaker name and waits for the player to advance', () => {
    playPlatformerCutscene([NARRATION, SECOND_NARRATION]);
    run(1);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: null, textKey: 'level2ProposalEuAsk' });
    handlePlatformerCutsceneKey('Enter', false);
    run(0.1);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: null, textKey: 'level2ProposalElaNo' });
    handlePlatformerCutsceneKey('Space', false);
    run(0.1);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(getCurrentDialogue()).toBeNull();
  });

  it('advances a narration with the left mouse button', () => {
    playPlatformerCutscene([NARRATION, ELA_LINE]);
    run(0.1);
    handlePlatformerCutsceneMouse(0);
    run(0.1);
    expect(getCurrentDialogue().speakerNameKey).toBe('elaName');
  });

  it('moves a narration on by itself when it has a duration', () => {
    playPlatformerCutscene([{ ...NARRATION, seconds: 1 }, SECOND_NARRATION]);
    run(0.5);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalEuAsk');
    run(1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
  });

  it('skips a narration with a missing text and warns', () => {
    playPlatformerCutscene([{ type: 'narrate', textKey: 'missingText' }, { type: 'narrate' }]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(console.warn).toHaveBeenCalledTimes(2);
  });

  it('advances with Space and with the left mouse button', () => {
    playPlatformerCutscene([EU_LINE, ELA_LINE, EU_LINE]);
    run(0.1);
    handlePlatformerCutsceneKey('Space', false);
    run(0.1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
    handlePlatformerCutsceneMouse(0);
    run(0.1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalEuAsk');
  });

  it('ignores held keys and keys that do not advance', () => {
    playPlatformerCutscene([EU_LINE, ELA_LINE]);
    run(0.1);
    handlePlatformerCutsceneKey('Enter', true);
    handlePlatformerCutsceneKey('KeyA', false);
    run(0.1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalEuAsk');
  });

  it('moves a line on by itself when it has a duration', () => {
    playPlatformerCutscene([{ ...EU_LINE, seconds: 1 }, ELA_LINE]);
    run(1.5);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
  });

  it('blocks the player input while playing and gives it back at the end', () => {
    playPlatformerCutscene([{ type: 'wait', seconds: 0.5 }]);
    expect(isInputEnabled()).toBe(false);
    run(1);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(isInputEnabled()).toBe(true);
    expect(getCurrentDialogue()).toBeNull();
  });

  it('does nothing for an empty cutscene', () => {
    playPlatformerCutscene([]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(isInputEnabled()).toBe(true);
  });

  it('skips steps that are unknown or badly formed and warns', () => {
    playPlatformerCutscene([{ type: 'dance' }, { type: 'say', actorId: 'nobody', textKey: 'level2ProposalEuAsk' }, { type: 'wait' }]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(console.warn).toHaveBeenCalledTimes(3);
  });

  it('walks an actor to a point and stops there', () => {
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'taturana1', x: 20, speed: 5 }]);
    run(1);
    expect(getPlatformerActorById('taturana1').x).toBeCloseTo(25, 5);
    run(4);
    expect(getPlatformerActorById('taturana1').x).toBe(20);
    expect(getPlatformerActorById('taturana1').moving).toBe(false);
  });

  it('turns the actor toward where it is walking', () => {
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'eu', x: 0 }]);
    run(0.2);
    expect(getPlatformerActorById('eu1').facing).toBe(-1);
  });

  it('teleports and faces actors', () => {
    playPlatformerCutscene([
      { type: 'teleport', actorId: 'ela', x: 12, y: GROUND_TOP },
      { type: 'teleport', actorId: 'eu', x: 14, y: GROUND_TOP },
      { type: 'face', actorId: 'ela', target: 'eu' },
      { type: 'face', actorId: 'eu', target: 'ela' },
    ]);
    run(0.1);
    expect(getPlatformerActorById('player').x).toBe(12);
    expect(getPlatformerActorById('player').facing).toBe(1);
    expect(getPlatformerActorById('eu1').facing).toBe(-1);
  });

  it('shows and hides an actor', () => {
    playPlatformerCutscene([{ type: 'setVisible', actorId: 'taturana1', visible: false }]);
    run(0.1);
    expect(getPlatformerActorById('taturana1').visible).toBe(false);
  });

  it('runs steps in parallel and finishes when all are done', () => {
    playPlatformerCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'wait', seconds: 0.3 },
          { type: 'animate', actorId: 'eu', animation: 'hop', seconds: 0.6 },
        ],
      },
      { ...ELA_LINE },
    ]);
    run(0.3);
    updatePlatformerAnimations(0.1);
    expect(getCurrentDialogue()).toBeNull();
    expect(getPlatformerActorById('eu1').animation).not.toBeNull();
    run(0.5);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
  });

  it('fades to black and back to clear', () => {
    playPlatformerCutscene([{ type: 'fade', to: 'black', seconds: 1 }, { type: 'fade', to: 'clear', seconds: 1 }]);
    run(1);
    expect(getFadeOpacity()).toBeCloseTo(1, 5);
    run(1.2);
    expect(getFadeOpacity()).toBeCloseTo(0, 5);
  });

  it('pans the camera to a point', () => {
    playPlatformerCutscene([{ type: 'cameraPan', x: 20, seconds: 1 }, { type: 'wait', seconds: 5 }]);
    run(1.2);
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBeCloseTo(20, 5);
  });

  it('lets the camera follow the player again after panning', () => {
    playPlatformerCutscene([{ type: 'cameraPan', x: 25, seconds: 0.2 }, { type: 'cameraFollow', seconds: 0.5 }]);
    run(1.5);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBeCloseTo(getFollowCameraX(), 0);
  });

  it('throws rocks with a burst step and goes on right away', () => {
    resetPlatformerParticles();
    playPlatformerCutscene([{ type: 'burst', x: 20, y: GROUND_TOP, count: 8, effect: 'rocks' }, { ...EU_LINE }]);
    run(FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(8);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalEuAsk');
  });

  it('keeps the rocks flying while later steps run, and they land after the cutscene', () => {
    resetPlatformerParticles();
    playPlatformerCutscene([{ type: 'burst', x: 20, y: GROUND_TOP, count: 8, effect: 'rocks' }, { type: 'wait', seconds: 0.2 }]);
    run(0.3);
    updatePlatformerParticles(FRAME_SECONDS);
    expect(getPlatformerParticles().length).toBeGreaterThan(0);
    expect(isPlatformerCutscenePlaying()).toBe(false);
  });

  it('skips a burst step with an unknown effect and warns', () => {
    resetPlatformerParticles();
    playPlatformerCutscene([{ type: 'burst', x: 20, y: GROUND_TOP, count: 8, effect: 'confetti' }]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(getPlatformerParticles()).toHaveLength(0);
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('runs a burst together with an emerging actor inside a parallel step', () => {
    resetPlatformerParticles();
    playPlatformerCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'burst', x: 30, y: GROUND_TOP, count: 5, effect: 'rocks' },
          { type: 'animate', actorId: 'taturana1', animation: 'emerge', seconds: 0.5 },
        ],
      },
    ]);
    run(FRAME_SECONDS);
    updatePlatformerAnimations(FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(5);
    expect(getPlatformerActorById('taturana1').offsetY).toBeLessThan(0);
    run(0.6);
    updatePlatformerAnimations(0.6);
    expect(getPlatformerActorById('taturana1').offsetY).toBe(0);
  });

  it('restarts when another cutscene is played over it', () => {
    playPlatformerCutscene([EU_LINE]);
    run(0.1);
    playPlatformerCutscene([ELA_LINE]);
    run(0.1);
    expect(getCurrentDialogue().textKey).toBe('level2ProposalElaNo');
  });
});

describe('platformer cutscene poses and life', () => {
  beforeEach(() => {
    resetInput();
    startPlatformerLevel(buildPlatformerLevel());
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('sits an actor down and keeps it sitting until another pose is set', () => {
    playPlatformerCutscene([{ type: 'setPose', actorId: 'ela', pose: 'sitting' }, { type: 'wait', seconds: 5 }]);
    run(POSE_SETTLE_SECONDS);
    updatePlatformerAnimations(POSE_SETTLE_SECONDS);
    const player = getPlatformerPlayer();
    expect(player.pose).toBe('sitting');
    expect(player.poseAmount).toBe(1);
    expect(player.scaleY).toBeLessThan(1);
  });

  it('stands the actor up again', () => {
    playPlatformerCutscene([
      { type: 'setPose', actorId: 'ela', pose: 'sitting' },
      { type: 'setPose', actorId: 'ela', pose: 'standing' },
    ]);
    run(POSE_SETTLE_SECONDS);
    updatePlatformerAnimations(POSE_SETTLE_SECONDS);
    const player = getPlatformerPlayer();
    expect(player.pose).toBe('standing');
    expect(player.poseAmount).toBe(0);
    expect(player.scaleY).toBe(1);
  });

  it('skips a pose that does not exist', () => {
    playPlatformerCutscene([{ type: 'setPose', actorId: 'ela', pose: 'flying' }]);
    run(FRAME_SECONDS);
    expect(getPlatformerPlayer().pose).toBe('standing');
    expect(console.warn).toHaveBeenCalled();
  });

  it('skips a pose of an actor that the level does not have', () => {
    playPlatformerCutscene([{ type: 'setPose', actorId: 'ghost1', pose: 'sitting' }]);
    run(FRAME_SECONDS);
    expect(console.warn).toHaveBeenCalled();
  });

  it('gives the full life back to the player', () => {
    getPlatformerPlayer().life = WEAK_LIFE;
    playPlatformerCutscene([{ type: 'restoreLife', target: 'player' }]);
    run(FRAME_SECONDS);
    expect(getPlatformerPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('gives the full life back to an enemy by its id', () => {
    const enemy = getPlatformerActorById('taturana1');
    enemy.life = 1;
    playPlatformerCutscene([{ type: 'restoreLife', target: 'taturana1' }]);
    run(FRAME_SECONDS);
    expect(enemy.life).toBe(enemy.maxLife);
  });

  it('does nothing to an actor that has no life, like the companion', () => {
    const companion = getPlatformerActorById('eu1');
    playPlatformerCutscene([{ type: 'restoreLife', target: 'eu1' }]);
    run(FRAME_SECONDS);
    expect(Number.isFinite(companion.life)).toBe(false);
  });

  it('skips a restoreLife without target or with an unknown target', () => {
    playPlatformerCutscene([{ type: 'restoreLife' }]);
    run(FRAME_SECONDS);
    resetPlatformerCutscene();
    playPlatformerCutscene([{ type: 'restoreLife', target: 'ghost1' }]);
    run(FRAME_SECONDS);
    expect(console.warn).toHaveBeenCalledTimes(2);
  });
});

const STEP_COLUMN = 20;
const LOW_GROUND = 3;
const HIGH_GROUND = 4;
const COLUMN_COUNT = 40;
const AMARU_START_X = 5;
const WALK_DESTINATION_X = 15;
const WALK_SPEED = 4;
const FRONT_PIECE_REACH = 2;
const SLITHER_SETTLE_SECONDS = 3;

function stepUpAtColumn(column) {
  return column < STEP_COLUMN ? LOW_GROUND : HIGH_GROUND;
}

function startWithAmaruOnStep() {
  const columnHeights = Array.from({ length: COLUMN_COUNT }, (_, column) => stepUpAtColumn(column));
  const enemy = { x: AMARU_START_X, y: LOW_GROUND };
  startPlatformerLevel(buildStairsLevel({ columnHeights, enemy, player: { x: 1, y: LOW_GROUND } }));
  resetPlatformerCutscene();
  return getPlatformerActorById('amaru1');
}

function getGroundUnderSegment(amaru, segment) {
  return stepUpAtColumn(Math.floor(amaru.x + segment.offsetX));
}

describe('platformer cutscenes with a slithering actor', () => {
  beforeEach(() => {
    resetInput();
  });

  it('puts every piece on the ground under it when the actor is teleported to another height', () => {
    const amaru = startWithAmaruOnStep();
    playPlatformerCutscene([{ type: 'teleport', actorId: 'amaru1', x: STEP_COLUMN, y: HIGH_GROUND }]);
    run(FRAME_SECONDS);
    expect(amaru.x).toBe(STEP_COLUMN);
    amaru.segments.forEach((segment) => {
      expect(segment.y).toBe(getGroundUnderSegment(amaru, segment));
    });
    const middleSegment = amaru.segments[Math.floor(amaru.segments.length / 2)];
    expect(amaru.y).toBe(middleSegment.y);
  });

  it('keeps the pieces on the ground while the actor walks across the step', () => {
    const amaru = startWithAmaruOnStep();
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'amaru1', x: STEP_COLUMN + WALK_DESTINATION_X, speed: WALK_SPEED }]);
    run(SLITHER_SETTLE_SECONDS * COLUMN_COUNT);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    amaru.segments.forEach((segment) => {
      expect(segment.y).toBe(HIGH_GROUND);
    });
    expect(amaru.y).toBe(HIGH_GROUND);
  });

  it('lets the pieces rise gradually instead of jumping while the actor walks', () => {
    const amaru = startWithAmaruOnStep();
    amaru.x = STEP_COLUMN - FRONT_PIECE_REACH;
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'amaru1', x: STEP_COLUMN + 1, speed: WALK_SPEED }]);
    run(FRAME_SECONDS);
    const frontSegment = amaru.segments[amaru.segments.length - 1];
    expect(frontSegment.y).toBeGreaterThan(LOW_GROUND);
    expect(frontSegment.y).toBeLessThan(HIGH_GROUND);
  });
});

describe('platformer cutscene moveActor with a height', () => {
  const SAUCER_START_Y = 20;
  const SAUCER_END = { x: 16, y: 12, speed: 5 };
  const SAUCER = { id: 'disco1', actorId: 'discoVoador', x: 10, y: SAUCER_START_Y, facing: 1, visible: true };
  const MOVE_SAUCER = { type: 'moveActor', actorId: 'disco1', ...SAUCER_END };
  const TRAVEL_SECONDS = Math.hypot(SAUCER_END.x - SAUCER.x, SAUCER_END.y - SAUCER_START_Y) / SAUCER_END.speed;

  beforeEach(() => {
    resetInput();
    startPlatformerLevel(buildPlatformerLevel({ enemies: [], npcs: [SAUCER] }));
    setPlatformerViewport(1280, 720);
    resetPlatformerCamera();
    resetPlatformerCutscene();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('moves in a straight line to the point, at the speed asked', () => {
    playPlatformerCutscene([MOVE_SAUCER]);
    run(TRAVEL_SECONDS / 2);
    const saucer = getPlatformerActorById('disco1');
    expect(saucer.x).toBeCloseTo((SAUCER.x + SAUCER_END.x) / 2, 5);
    expect(saucer.y).toBeCloseTo((SAUCER_START_Y + SAUCER_END.y) / 2, 5);
    expect(saucer.moving).toBe(true);
  });

  it('stops exactly at the point and takes no more time than the straight line needs', () => {
    playPlatformerCutscene([MOVE_SAUCER]);
    run(TRAVEL_SECONDS + FRAME_SECONDS);
    const saucer = getPlatformerActorById('disco1');
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(saucer.x).toBe(SAUCER_END.x);
    expect(saucer.y).toBe(SAUCER_END.y);
    expect(saucer.moving).toBe(false);
  });

  it('goes straight up or down when the destination has the same x', () => {
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'disco1', x: SAUCER.x, y: SAUCER_END.y, speed: SAUCER_END.speed }]);
    run(1);
    const saucer = getPlatformerActorById('disco1');
    expect(saucer.x).toBe(SAUCER.x);
    expect(saucer.y).toBeCloseTo(SAUCER_START_Y - SAUCER_END.speed, 5);
  });

  it('keeps the height of the actor when the step has no y', () => {
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'disco1', x: SAUCER_END.x, speed: SAUCER_END.speed }]);
    run(1);
    expect(getPlatformerActorById('disco1').y).toBe(SAUCER_START_Y);
  });

  it('skips a step whose y is not a number and warns', () => {
    playPlatformerCutscene([{ type: 'moveActor', actorId: 'disco1', x: SAUCER_END.x, y: 'high' }]);
    expect(isPlatformerCutscenePlaying()).toBe(false);
    expect(console.warn).toHaveBeenCalledTimes(1);
  });
});
