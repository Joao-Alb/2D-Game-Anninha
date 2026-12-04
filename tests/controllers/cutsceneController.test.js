import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  playCutscene,
  updateCutscene,
  isCutscenePlaying,
  skipCutscene,
  handleCutsceneKey,
  handleCutsceneMouse,
  resetCutscene,
} from '../../src/controllers/cutsceneController.js';
import { advanceDialogue, getCurrentDialogue } from '../../src/controllers/dialogueController.js';
import { getFadeOpacity } from '../../src/controllers/fadeController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { resetInput, isInputEnabled } from '../../src/controllers/inputController.js';
import { resetCamera, getCameraPose, getFollowPose, setCameraOverride } from '../../src/controllers/cameraController.js';
import { ACTOR_POSES } from '../../src/config/actors.js';
import { CUTSCENE_WALK_SPEED } from '../../src/config/cutscene.js';

vi.mock('../../src/config/texts.js', () => ({
  TEXTS: { hello: 'Hello', first: 'First', second: 'Second', walkAndTalk: 'Walk and talk' },
}));

const FRAME_SECONDS = 0.125;
const PRECISION_DIGITS = 5;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const WALL = { shape: 'box', size: { width: 2, height: 2, depth: 40 }, position: { x: 5, y: 1, z: 0 }, solid: true };
const POSE_A = { position: { x: 0, y: 10, z: 20 }, lookAt: { x: 0, y: 0, z: 0 } };
const POSE_B = { position: { x: 10, y: 20, z: 0 }, lookAt: { x: 4, y: 2, z: -6 } };
const QUARTER_TURN = Math.PI / 2;

function buildLevel() {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [WALL],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
    enemies: [{ id: 'robo1', type: 'robot', x: 20, z: 0, facing: 0 }],
  };
}

function runSeconds(seconds) {
  const frames = Math.round(seconds / FRAME_SECONDS);
  for (let frame = 0; frame < frames; frame += 1) {
    updateCutscene(FRAME_SECONDS);
  }
}

describe('cutscene lifecycle', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('finishes right away when the cutscene is empty', () => {
    playCutscene([]);
    expect(isCutscenePlaying()).toBe(false);
    expect(isInputEnabled()).toBe(true);
  });

  it('disables the input while it plays and enables it again at the end', () => {
    playCutscene([{ type: 'wait', seconds: 0.5 }]);
    expect(isCutscenePlaying()).toBe(true);
    expect(isInputEnabled()).toBe(false);
    runSeconds(0.5);
    expect(isCutscenePlaying()).toBe(false);
    expect(isInputEnabled()).toBe(true);
  });

  it('runs the steps in order', () => {
    playCutscene([
      { type: 'teleport', actorId: 'robo1', x: 1, z: 1 },
      { type: 'wait', seconds: 0.5 },
      { type: 'teleport', actorId: 'robo1', x: 2, z: 2 },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').x).toBe(1);
    runSeconds(0.25);
    expect(getActorById('robo1').x).toBe(1);
    runSeconds(0.25);
    expect(getActorById('robo1').x).toBe(2);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('runs several instant steps in a single update', () => {
    playCutscene([
      { type: 'setVisible', actorId: 'robo1', visible: false },
      { type: 'teleport', actorId: 'robo1', x: 7, z: 8 },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1')).toMatchObject({ visible: false, x: 7, z: 8 });
    expect(isCutscenePlaying()).toBe(false);
  });

  it('does not change the steps given by the level data', () => {
    const steps = [{ type: 'wait', seconds: 0.25 }];
    playCutscene(steps);
    runSeconds(0.5);
    expect(steps).toEqual([{ type: 'wait', seconds: 0.25 }]);
  });

  it('can play the same steps twice', () => {
    const steps = [{ type: 'wait', seconds: 0.5 }];
    playCutscene(steps);
    runSeconds(0.5);
    playCutscene(steps);
    expect(isCutscenePlaying()).toBe(true);
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(true);
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('skips a step of unknown type with a warning and keeps the others', () => {
    playCutscene([{ type: 'dance' }, { type: 'teleport', actorId: 'robo1', x: 3, z: 3 }]);
    updateCutscene(FRAME_SECONDS);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(getActorById('robo1').x).toBe(3);
  });

  it('skips a step that mentions an unknown actor with a warning', () => {
    playCutscene([{ type: 'teleport', actorId: 'ghost', x: 3, z: 3 }]);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(isCutscenePlaying()).toBe(false);
  });

  it('skips steps that are missing required data', () => {
    playCutscene([
      { type: 'wait' },
      { type: 'moveActor', actorId: 'robo1' },
      { type: 'fade', to: 'purple', seconds: 1 },
      { type: 'animate', actorId: 'robo1', animation: 'moonwalk', seconds: 1 },
      { type: 'camera', seconds: 1 },
      { type: 'parallel' },
    ]);
    expect(console.warn).toHaveBeenCalledTimes(6);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('skips actor steps that have no actor id', () => {
    playCutscene([
      { type: 'moveActor', to: { x: 1, z: 1 } },
      { type: 'face', target: 'ela' },
      { type: 'animate', animation: 'jump' },
      { type: 'setVisible', visible: true },
      { type: 'teleport', x: 1, z: 1 },
    ]);
    expect(console.warn).toHaveBeenCalledTimes(5);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('skips teleport and setVisible steps with the wrong data', () => {
    playCutscene([
      { type: 'teleport', actorId: 'robo1', x: 'left', z: 1 },
      { type: 'setVisible', actorId: 'robo1', visible: 'yes' },
      { type: 'face', actorId: 'robo1' },
    ]);
    expect(console.warn).toHaveBeenCalledTimes(3);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('refers to actors by instance id or by definition id', () => {
    playCutscene([
      { type: 'teleport', actorId: 'robo1', x: 1, z: 1 },
      { type: 'teleport', actorId: 'robo', x: 2, z: 2 },
      { type: 'teleport', actorId: 'ela', x: 3, z: 3 },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1')).toMatchObject({ x: 2, z: 2 });
    expect(getPlayer()).toMatchObject({ x: 3, z: 3 });
  });

  it('forgets the cutscene when it is reset', () => {
    playCutscene([{ type: 'wait', seconds: 5 }]);
    resetCutscene();
    expect(isCutscenePlaying()).toBe(false);
    expect(getFadeOpacity()).toBe(0);
  });
});

describe('say step', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('shows the speaker name and the text', () => {
    playCutscene([{ type: 'say', actorId: 'robo1', textKey: 'hello' }]);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: 'robotName', textKey: 'hello' });
  });

  it('skips a line whose text key does not exist and warns', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    playCutscene([
      { type: 'say', actorId: 'ela', textKey: 'missingKey' },
      { type: 'say', actorId: 'ela', textKey: 'first' },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(getCurrentDialogue().textKey).toBe('first');
  });

  it('never shows an empty dialogue box when the only line has a wrong key', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'missingKey' }]);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).toBeNull();
    expect(isCutscenePlaying()).toBe(false);
  });

  it('skips a line that has no speaker', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    playCutscene([{ type: 'say', textKey: 'first' }]);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(isCutscenePlaying()).toBe(false);
  });

  it('has no dialogue when nothing is being said', () => {
    expect(getCurrentDialogue()).toBeNull();
  });

  it('waits for the dialogue to be advanced', () => {
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'first' }]);
    runSeconds(10);
    expect(isCutscenePlaying()).toBe(true);
    advanceDialogue();
    updateCutscene(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(false);
    expect(getCurrentDialogue()).toBeNull();
  });

  it('moves to the next line when advanced', () => {
    playCutscene([
      { type: 'say', actorId: 'ela', textKey: 'first' },
      { type: 'say', actorId: 'eu', textKey: 'second' },
    ]);
    updateCutscene(FRAME_SECONDS);
    advanceDialogue();
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).toEqual({ speakerNameKey: 'euName', textKey: 'second' });
  });

  it('does not let one advance skip two lines', () => {
    playCutscene([
      { type: 'say', actorId: 'ela', textKey: 'first' },
      { type: 'say', actorId: 'eu', textKey: 'second' },
    ]);
    updateCutscene(FRAME_SECONDS);
    advanceDialogue();
    updateCutscene(FRAME_SECONDS);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue().textKey).toBe('second');
  });

  it('ignores an advance when nobody is speaking', () => {
    advanceDialogue();
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'first' }]);
    updateCutscene(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(true);
  });

  it('finishes by itself when it has seconds', () => {
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'first', seconds: 1 }]);
    runSeconds(0.875);
    expect(isCutscenePlaying()).toBe(true);
    runSeconds(0.125);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('can still be advanced before its seconds run out', () => {
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'first', seconds: 5 }]);
    updateCutscene(FRAME_SECONDS);
    advanceDialogue();
    updateCutscene(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(false);
  });
});

describe('moveActor step', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('walks in proportion to the delta at the default speed', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 40 } }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').z).toBeCloseTo(CUTSCENE_WALK_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').z).toBeCloseTo(CUTSCENE_WALK_SPEED * FRAME_SECONDS * 2, PRECISION_DIGITS);
  });

  it('walks at the speed given by the step', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 40 }, speed: 10 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').z).toBeCloseTo(10 * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('is walking while it moves and turns toward the destination', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 40, z: 0 } }]);
    updateCutscene(FRAME_SECONDS);
    const robot = getActorById('robo1');
    expect(robot.moving).toBe(true);
    expect(robot.facing).toBeCloseTo(QUARTER_TURN, PRECISION_DIGITS);
  });

  it('arrives exactly at the destination and stops', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 1 }, speed: 2 }]);
    runSeconds(0.25);
    expect(getActorById('robo1').moving).toBe(true);
    runSeconds(0.5);
    const robot = getActorById('robo1');
    expect(robot).toMatchObject({ x: 20, z: 1, moving: false });
    expect(isCutscenePlaying()).toBe(false);
  });

  it('does not overshoot when the frame is longer than the trip', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 0.1 } }]);
    updateCutscene(1);
    expect(getActorById('robo1')).toMatchObject({ x: 20, z: 0.1, moving: false });
  });

  it('finishes at once when the actor is already at the destination', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 0 } }]);
    updateCutscene(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(false);
    expect(getActorById('robo1').moving).toBe(false);
  });

  it('goes through solid scenery because the cutscene is in charge', () => {
    playCutscene([{ type: 'moveActor', actorId: 'ela', to: { x: 10, z: 0 }, speed: 100 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getPlayer().x).toBe(10);
  });

  it('follows each waypoint in order', () => {
    playCutscene([
      { type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 4 }, speed: 4 },
      { type: 'moveActor', actorId: 'robo1', to: { x: 24, z: 4 }, speed: 4 },
    ]);
    runSeconds(1);
    expect(getActorById('robo1')).toMatchObject({ x: 20, z: 4 });
    runSeconds(1);
    expect(getActorById('robo1')).toMatchObject({ x: 24, z: 4 });
  });
});

describe('face, animate, visibility and teleport steps', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('faces another actor', () => {
    playCutscene([{ type: 'face', actorId: 'robo1', target: 'ela' }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').facing).toBeCloseTo(-QUARTER_TURN, PRECISION_DIGITS);
  });

  it('faces a point', () => {
    playCutscene([{ type: 'face', actorId: 'ela', target: { x: 0, z: -9 } }]);
    updateCutscene(FRAME_SECONDS);
    expect(getPlayer().facing).toBeCloseTo(Math.PI, PRECISION_DIGITS);
  });

  it('keeps the facing when the target is at the same spot', () => {
    getPlayer().facing = 1.5;
    playCutscene([{ type: 'face', actorId: 'ela', target: { x: 0, z: 0 } }]);
    updateCutscene(FRAME_SECONDS);
    expect(getPlayer().facing).toBe(1.5);
  });

  it('starts the animation on the actor and waits for its duration', () => {
    playCutscene([{ type: 'animate', actorId: 'eu', animation: 'hop', seconds: 1 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('eu1').animation).toEqual({ name: 'hop', elapsed: 0, duration: 1 });
    runSeconds(0.75);
    expect(isCutscenePlaying()).toBe(true);
    runSeconds(0.125);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('plays a clip animation on an actor that has that clip', () => {
    playCutscene([{ type: 'animate', actorId: 'robo1', animation: 'dance', seconds: 1 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').animation).toEqual({ name: 'dance', elapsed: 0, duration: 1 });
    expect(isCutscenePlaying()).toBe(true);
  });

  it('skips a clip animation on an actor that does not have that clip', () => {
    playCutscene([{ type: 'animate', actorId: 'ela', animation: 'dance', seconds: 1 }]);
    expect(console.warn).toHaveBeenCalledOnce();
    expect(getPlayer().animation).toBeNull();
    expect(isCutscenePlaying()).toBe(false);
  });

  it('lies the actor down when a shake in parallel interrupts a fall', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'animate', actorId: 'robo1', animation: 'fall', seconds: 1 },
          { type: 'animate', actorId: 'robo1', animation: 'shake', seconds: 0.25 },
        ],
      },
    ]);
    runSeconds(2);
    expect(getActorById('robo1').pose).toBe(ACTOR_POSES.lying);
  });

  it('shows and hides an actor', () => {
    playCutscene([
      { type: 'setVisible', actorId: 'robo1', visible: false },
      { type: 'wait', seconds: 0.25 },
      { type: 'setVisible', actorId: 'robo1', visible: true },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').visible).toBe(false);
    runSeconds(0.25);
    expect(getActorById('robo1').visible).toBe(true);
  });

  it('teleports an actor and keeps the facing when none is given', () => {
    getActorById('robo1').facing = 2;
    playCutscene([{ type: 'teleport', actorId: 'robo1', x: -4, z: 9 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1')).toMatchObject({ x: -4, z: 9, facing: 2 });
  });

  it('teleports an actor with a new facing', () => {
    playCutscene([{ type: 'teleport', actorId: 'robo1', x: -4, z: 9, facing: 1 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').facing).toBe(1);
  });
});

describe('camera steps', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
    setCameraOverride(POSE_A);
  });

  it('jumps to the pose when the step has no seconds', () => {
    playCutscene([{ type: 'camera', ...POSE_B }, { type: 'wait', seconds: 5 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getCameraPose(getPlayer())).toEqual(POSE_B);
  });

  it('moves smoothly and reaches the pose at the end', () => {
    playCutscene([{ type: 'camera', ...POSE_B, seconds: 1 }, { type: 'wait', seconds: 5 }]);
    runSeconds(0.5);
    const halfway = getCameraPose(getPlayer());
    expect(halfway.position.x).toBeCloseTo((POSE_A.position.x + POSE_B.position.x) / 2, PRECISION_DIGITS);
    expect(halfway.lookAt.y).toBeCloseTo((POSE_A.lookAt.y + POSE_B.lookAt.y) / 2, PRECISION_DIGITS);
    runSeconds(0.5);
    expect(getCameraPose(getPlayer())).toEqual(POSE_B);
  });

  it('eases in and out instead of moving linearly', () => {
    playCutscene([{ type: 'camera', ...POSE_B, seconds: 1 }, { type: 'wait', seconds: 5 }]);
    runSeconds(0.25);
    const earlyProgress = getCameraPose(getPlayer()).position.x / POSE_B.position.x;
    expect(earlyProgress).toBeLessThan(0.25);
  });

  it('waits for the transition before the next step', () => {
    playCutscene([{ type: 'camera', ...POSE_B, seconds: 1 }]);
    runSeconds(0.875);
    expect(isCutscenePlaying()).toBe(true);
    runSeconds(0.125);
    expect(isCutscenePlaying()).toBe(false);
  });

  it('releases the camera at the end of the cutscene', () => {
    playCutscene([{ type: 'camera', ...POSE_B }, { type: 'wait', seconds: 0.25 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getCameraPose(getPlayer())).toEqual(POSE_B);
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(false);
    expect(getCameraPose(getPlayer())).not.toEqual(POSE_B);
  });

  it('releases the camera in the middle of the cutscene with cameraFollow', () => {
    playCutscene([{ type: 'cameraFollow' }, { type: 'wait', seconds: 5 }]);
    updateCutscene(FRAME_SECONDS);
    expect(isCutscenePlaying()).toBe(true);
    expect(getCameraPose(getPlayer())).not.toEqual(POSE_A);
  });

  it('goes back to following smoothly when cameraFollow has seconds', () => {
    playCutscene([{ type: 'cameraFollow', seconds: 1 }, { type: 'wait', seconds: 5 }]);
    runSeconds(0.5);
    const halfway = getCameraPose(getPlayer());
    expect(halfway).not.toEqual(POSE_A);
    expect(halfway.position.y).toBeGreaterThan(0);
    runSeconds(0.5);
    expect(getCameraPose(getPlayer()).lookAt).toEqual(getFollowPose(getPlayer()).lookAt);
    expect(getCameraPose(getPlayer())).not.toBe(POSE_A);
  });
});

describe('fade step', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('starts clear', () => {
    expect(getFadeOpacity()).toBe(0);
  });

  it('goes black at once when it has no seconds', () => {
    playCutscene([{ type: 'fade', to: 'black', seconds: 0 }, { type: 'wait', seconds: 5 }]);
    updateCutscene(FRAME_SECONDS);
    expect(getFadeOpacity()).toBe(1);
  });

  it('fades gradually and ends on the target', () => {
    playCutscene([
      { type: 'fade', to: 'black', seconds: 0 },
      { type: 'fade', to: 'clear', seconds: 1 },
      { type: 'wait', seconds: 5 },
    ]);
    updateCutscene(FRAME_SECONDS);
    runSeconds(0.5);
    expect(getFadeOpacity()).toBeCloseTo(0.5, PRECISION_DIGITS);
    runSeconds(0.5);
    expect(getFadeOpacity()).toBe(0);
  });

  it('keeps the last opacity after the cutscene ends', () => {
    playCutscene([{ type: 'fade', to: 'black', seconds: 0.5 }]);
    runSeconds(0.5);
    expect(isCutscenePlaying()).toBe(false);
    expect(getFadeOpacity()).toBe(1);
  });
});

describe('parallel step', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('runs its steps at the same time', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 40 }, speed: 10 },
          { type: 'moveActor', actorId: 'eu1', to: { x: 3, z: 40 }, speed: 10 },
        ],
      },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getActorById('robo1').z).toBeCloseTo(10 * FRAME_SECONDS, PRECISION_DIGITS);
    expect(getActorById('eu1').z).toBeCloseTo(10 * FRAME_SECONDS, PRECISION_DIGITS);
  });

  it('finishes only when every inner step has finished', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'wait', seconds: 0.25 },
          { type: 'wait', seconds: 0.75 },
        ],
      },
      { type: 'teleport', actorId: 'robo1', x: 1, z: 1 },
    ]);
    runSeconds(0.625);
    expect(getActorById('robo1').x).toBe(20);
    runSeconds(0.125);
    expect(getActorById('robo1').x).toBe(1);
  });

  it('does not run a finished inner step again', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 1 }, speed: 10 },
          { type: 'wait', seconds: 1 },
        ],
      },
    ]);
    runSeconds(0.5);
    getActorById('robo1').z = 50;
    runSeconds(0.25);
    expect(getActorById('robo1').z).toBe(50);
  });

  it('lets a character walk while talking', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'say', actorId: 'robo1', textKey: 'walkAndTalk' },
          { type: 'moveActor', actorId: 'robo1', to: { x: 20, z: 100 }, speed: 10 },
        ],
      },
    ]);
    runSeconds(0.5);
    expect(getCurrentDialogue().textKey).toBe('walkAndTalk');
    expect(getActorById('robo1').z).toBeGreaterThan(4);
    advanceDialogue();
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(true);
  });

  it('skips inner steps of unknown type', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    playCutscene([{ type: 'parallel', steps: [{ type: 'dance' }, { type: 'wait', seconds: 0.25 }] }]);
    runSeconds(0.25);
    expect(isCutscenePlaying()).toBe(false);
  });
});

describe('skipCutscene', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
  });

  it('applies the final state of the steps that have a destination', () => {
    playCutscene([
      { type: 'setVisible', actorId: 'robo1', visible: false },
      { type: 'moveActor', actorId: 'robo1', to: { x: 8, z: 9 } },
      { type: 'teleport', actorId: 'ela', x: -3, z: -4 },
      { type: 'setVisible', actorId: 'robo1', visible: true },
      { type: 'moveActor', actorId: 'robo1', to: { x: 10, z: 12 } },
    ]);
    updateCutscene(FRAME_SECONDS);
    skipCutscene();
    expect(getActorById('robo1')).toMatchObject({ x: 10, z: 12, visible: true, moving: false });
    expect(getPlayer()).toMatchObject({ x: -3, z: -4 });
    expect(isCutscenePlaying()).toBe(false);
  });

  it('applies the steps inside a parallel step', () => {
    playCutscene([
      {
        type: 'parallel',
        steps: [
          { type: 'moveActor', actorId: 'robo1', to: { x: 30, z: 30 } },
          { type: 'teleport', actorId: 'eu1', x: 6, z: 6 },
        ],
      },
    ]);
    skipCutscene();
    expect(getActorById('robo1')).toMatchObject({ x: 30, z: 30 });
    expect(getActorById('eu1')).toMatchObject({ x: 6, z: 6 });
  });

  it('turns the actors toward where they were heading', () => {
    playCutscene([{ type: 'moveActor', actorId: 'robo1', to: { x: 40, z: 0 } }]);
    skipCutscene();
    expect(getActorById('robo1').facing).toBeCloseTo(QUARTER_TURN, PRECISION_DIGITS);
  });

  it('leaves the fade clear when the last fade was clear', () => {
    playCutscene([
      { type: 'fade', to: 'black', seconds: 0 },
      { type: 'wait', seconds: 5 },
      { type: 'fade', to: 'clear', seconds: 2 },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getFadeOpacity()).toBe(1);
    skipCutscene();
    expect(getFadeOpacity()).toBe(0);
  });

  it('leaves the fade black when the last fade was black', () => {
    playCutscene([{ type: 'wait', seconds: 5 }, { type: 'fade', to: 'black', seconds: 2 }]);
    skipCutscene();
    expect(getFadeOpacity()).toBe(1);
  });

  it('lays down an actor that was going to fall and clears the animations', () => {
    playCutscene([
      { type: 'animate', actorId: 'robo1', animation: 'fall', seconds: 2 },
      { type: 'animate', actorId: 'eu1', animation: 'hop', seconds: 2 },
    ]);
    updateCutscene(FRAME_SECONDS);
    skipCutscene();
    expect(getActorById('robo1')).toMatchObject({ pose: ACTOR_POSES.lying, animation: null });
    expect(getActorById('eu1')).toMatchObject({ pose: ACTOR_POSES.standing, animation: null });
  });

  it('turns the actors toward the face targets', () => {
    playCutscene([{ type: 'wait', seconds: 5 }, { type: 'face', actorId: 'robo1', target: 'ela' }]);
    skipCutscene();
    expect(getActorById('robo1').facing).toBeCloseTo(-QUARTER_TURN, PRECISION_DIGITS);
  });

  it('restores the input, the camera and clears the dialogue', () => {
    playCutscene([
      { type: 'camera', ...POSE_B },
      { type: 'say', actorId: 'ela', textKey: 'first' },
    ]);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).not.toBeNull();
    skipCutscene();
    expect(isInputEnabled()).toBe(true);
    expect(getCurrentDialogue()).toBeNull();
    expect(getCameraPose(getPlayer())).not.toEqual(POSE_B);
  });

  it('does nothing when no cutscene is playing', () => {
    getPlayer().x = 5;
    skipCutscene();
    expect(isInputEnabled()).toBe(true);
    expect(getPlayer().x).toBe(5);
  });
});

describe('cutscene controls', () => {
  beforeEach(() => {
    resetInput();
    resetCamera();
    startLevel(buildLevel());
    resetCutscene();
    playCutscene([{ type: 'say', actorId: 'ela', textKey: 'first' }, { type: 'wait', seconds: 5 }]);
    updateCutscene(FRAME_SECONDS);
  });

  it('advances the dialogue with the space key', () => {
    handleCutsceneKey('Space', false);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).toBeNull();
    expect(isCutscenePlaying()).toBe(true);
  });

  it('advances the dialogue with the left mouse button', () => {
    handleCutsceneMouse(0);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).toBeNull();
  });

  it('ignores a key that is held down', () => {
    handleCutsceneKey('Space', true);
    updateCutscene(FRAME_SECONDS);
    expect(getCurrentDialogue()).not.toBeNull();
  });

  it('skips the whole cutscene with the enter key', () => {
    handleCutsceneKey('Enter', false);
    expect(isCutscenePlaying()).toBe(false);
    expect(isInputEnabled()).toBe(true);
  });

  it('does not skip with a held enter key', () => {
    handleCutsceneKey('Enter', true);
    expect(isCutscenePlaying()).toBe(true);
  });

  it('ignores other keys', () => {
    handleCutsceneKey('KeyW', false);
    handleCutsceneMouse(2);
    expect(isCutscenePlaying()).toBe(true);
    expect(getCurrentDialogue()).not.toBeNull();
  });

  it('ignores the keys when no cutscene is playing', () => {
    skipCutscene();
    handleCutsceneKey('Space', false);
    expect(getCurrentDialogue()).toBeNull();
  });
});
