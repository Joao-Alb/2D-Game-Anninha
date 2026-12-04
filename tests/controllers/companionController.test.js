import { describe, it, expect, beforeEach } from 'vitest';
import { updateCompanions } from '../../src/controllers/companionController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { COMPANION_SPEED, COMPANION_FOLLOW_DISTANCE } from '../../src/config/movement.js';

const FRAME_SECONDS = 0.1;
const FAR_DISTANCE = 20;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const PRECISION_DIGITS = 5;
const QUARTER_TURN = Math.PI / 2;
const START_FACING = 0.75;

function buildLevel(overrides = {}) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: FAR_DISTANCE, z: 0, facing: START_FACING }],
    ...overrides,
  };
}

function distanceToPlayer(companion) {
  return Math.hypot(companion.x - getPlayer().x, companion.z - getPlayer().z);
}

function runFrames(count) {
  for (let frame = 0; frame < count; frame += 1) {
    updateCompanions(FRAME_SECONDS);
  }
}

describe('updateCompanions', () => {
  beforeEach(() => {
    startLevel(buildLevel());
  });

  it('gets closer to the player when far away', () => {
    updateCompanions(FRAME_SECONDS);
    const companion = getActorById('eu1');
    expect(companion.x).toBeCloseTo(FAR_DISTANCE - COMPANION_SPEED * FRAME_SECONDS, PRECISION_DIGITS);
    expect(companion.moving).toBe(true);
  });

  it('turns to face the direction it walks', () => {
    updateCompanions(FRAME_SECONDS);
    expect(getActorById('eu1').facing).toBeCloseTo(-QUARTER_TURN, PRECISION_DIGITS);
  });

  it('stops at the follow distance without passing it', () => {
    runFrames(200);
    const companion = getActorById('eu1');
    expect(distanceToPlayer(companion)).toBeCloseTo(COMPANION_FOLLOW_DISTANCE, PRECISION_DIGITS);
    expect(companion.moving).toBe(false);
  });

  it('does not move when already close, keeping its facing', () => {
    getActorById('eu1').x = COMPANION_FOLLOW_DISTANCE - 1;
    updateCompanions(FRAME_SECONDS);
    const companion = getActorById('eu1');
    expect(companion.x).toBe(COMPANION_FOLLOW_DISTANCE - 1);
    expect(companion.facing).toBe(START_FACING);
    expect(companion.moving).toBe(false);
  });

  it('follows the player again after the player walks away', () => {
    runFrames(200);
    getPlayer().z = -FAR_DISTANCE;
    updateCompanions(FRAME_SECONDS);
    expect(getActorById('eu1').moving).toBe(true);
  });

  it('does not move when the delta is zero', () => {
    updateCompanions(0);
    expect(getActorById('eu1').x).toBe(FAR_DISTANCE);
  });

  it('does not walk through solid scenery', () => {
    const wall = { shape: 'box', size: { width: 2, height: 2, depth: 40 }, position: { x: 10, y: 1, z: 0 }, solid: true };
    startLevel(buildLevel({ scenery: [wall] }));
    runFrames(200);
    expect(getActorById('eu1').x).toBeGreaterThan(11);
  });

  it('ignores actors that are not companions', () => {
    startLevel(buildLevel({ enemies: [{ id: 'robo1', type: 'robot', x: FAR_DISTANCE, z: 0, facing: 0 }] }));
    updateCompanions(FRAME_SECONDS);
    expect(getActorById('robo1').x).toBe(FAR_DISTANCE);
  });
});
