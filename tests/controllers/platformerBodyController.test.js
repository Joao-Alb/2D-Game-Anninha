import { describe, it, expect } from 'vitest';
import {
  buildBodyFields,
  stepBody,
  clampPhysicsDelta,
  returnToSafeSpot,
} from '../../src/controllers/platformerBodyController.js';
import {
  WALK_SPEED,
  JUMP_HEIGHT,
  COYOTE_SECONDS,
  JUMP_BUFFER_SECONDS,
  MAX_PHYSICS_DELTA_SECONDS,
  MAX_FALL_SPEED,
} from '../../src/config/platformer/physics.js';
import { GROUND_TOP, solidBelowGroundTop } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 1 / 60;
const NO_MOVE = { moveX: 0, jumpPressed: false };
const MOVE_RIGHT = { moveX: 1, jumpPressed: false };
const MOVE_LEFT = { moveX: -1, jumpPressed: false };
const JUMP = { moveX: 0, jumpPressed: true };
const BODY_SIZE = { width: 0.8, height: 1.15 };
const CLOSE_ENOUGH = 3;
const HUGE_DELTA = 5;
const CEILING_ROW = 5;
const WALL_COLUMN = 8;

function buildBody(x, y) {
  return buildBodyFields({ x, y, ...BODY_SIZE });
}

function buildGroundedBody(x) {
  const body = buildBody(x, GROUND_TOP);
  stepBody(body, NO_MOVE, FRAME_SECONDS, solidBelowGroundTop);
  return body;
}

function run(body, intent, frames, isSolid = solidBelowGroundTop) {
  for (let frame = 0; frame < frames; frame += 1) {
    stepBody(body, intent, FRAME_SECONDS, isSolid);
  }
}

function solidWithWall(column, row) {
  return solidBelowGroundTop(column, row) || (column === WALL_COLUMN && row < GROUND_TOP + 2);
}

function solidWithCeiling(column, row) {
  return solidBelowGroundTop(column, row) || row >= CEILING_ROW;
}

function solidWithLedge(column, row) {
  return row < GROUND_TOP && column < 10;
}

describe('stepBody gravity and ground', () => {
  it('falls and lands on the floor with onGround set', () => {
    const body = buildBody(5, GROUND_TOP + 3);
    run(body, NO_MOVE, 120);
    expect(body.y).toBe(GROUND_TOP);
    expect(body.onGround).toBe(true);
    expect(body.velocityY).toBe(0);
  });

  it('stays on the floor without sinking when standing still', () => {
    const body = buildBody(5, GROUND_TOP);
    run(body, NO_MOVE, 60);
    expect(body.y).toBe(GROUND_TOP);
    expect(body.onGround).toBe(true);
  });

  it('never falls faster than the maximum fall speed', () => {
    const body = buildBody(5, GROUND_TOP + 100);
    run(body, NO_MOVE, 120);
    expect(body.velocityY).toBeGreaterThanOrEqual(-MAX_FALL_SPEED);
  });

  it('does not report onGround while in the air', () => {
    const body = buildBody(5, GROUND_TOP + 3);
    run(body, NO_MOVE, 3);
    expect(body.onGround).toBe(false);
  });
});

describe('stepBody walking', () => {
  it('walks right at the walk speed', () => {
    const body = buildBody(5, GROUND_TOP);
    run(body, MOVE_RIGHT, 60);
    expect(body.x).toBeCloseTo(5 + WALK_SPEED, CLOSE_ENOUGH);
    expect(body.facing).toBe(1);
  });

  it('walks left and faces left', () => {
    const body = buildBody(15, GROUND_TOP);
    run(body, MOVE_LEFT, 30);
    expect(body.x).toBeLessThan(15);
    expect(body.facing).toBe(-1);
  });

  it('keeps the facing when it stops', () => {
    const body = buildBody(15, GROUND_TOP);
    run(body, MOVE_LEFT, 5);
    run(body, NO_MOVE, 5);
    expect(body.facing).toBe(-1);
  });

  it('stops against a wall on the right without entering it', () => {
    const body = buildBody(5, GROUND_TOP);
    run(body, MOVE_RIGHT, 120, solidWithWall);
    expect(body.x).toBeCloseTo(WALL_COLUMN - BODY_SIZE.width / 2, CLOSE_ENOUGH);
    expect(body.velocityX).toBe(0);
  });

  it('stops against a wall on the left without entering it', () => {
    const body = buildBody(15, GROUND_TOP);
    const leftWall = (column, row) => solidBelowGroundTop(column, row) || (column === 2 && row < GROUND_TOP + 2);
    run(body, MOVE_LEFT, 240, leftWall);
    expect(body.x).toBeCloseTo(3 + BODY_SIZE.width / 2, CLOSE_ENOUGH);
  });

  it('walks off a ledge and falls', () => {
    const body = buildBody(9, GROUND_TOP);
    run(body, MOVE_RIGHT, 30, solidWithLedge);
    expect(body.onGround).toBe(false);
    expect(body.y).toBeLessThan(GROUND_TOP);
  });
});

describe('stepBody jumping', () => {
  it('jumps from the ground reaching the fixed jump height', () => {
    const body = buildGroundedBody(5);
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    let highest = body.y;
    for (let frame = 0; frame < 90; frame += 1) {
      stepBody(body, NO_MOVE, FRAME_SECONDS, solidBelowGroundTop);
      highest = Math.max(highest, body.y);
    }
    expect(highest - GROUND_TOP).toBeCloseTo(JUMP_HEIGHT, 1);
    expect(body.onGround).toBe(true);
  });

  it('reaches the same jump height at 30 and at 60 frames per second', () => {
    const heights = [1 / 60, 1 / 30].map((frameSeconds) => {
      const body = buildGroundedBody(5);
      stepBody(body, JUMP, frameSeconds, solidBelowGroundTop);
      let highest = body.y;
      for (let frame = 0; frame < 120; frame += 1) {
        stepBody(body, NO_MOVE, frameSeconds, solidBelowGroundTop);
        highest = Math.max(highest, body.y);
      }
      return highest - GROUND_TOP;
    });
    expect(Math.abs(heights[0] - heights[1])).toBeLessThan(0.15);
  });

  it('does not jump in the air after the coyote time is over', () => {
    const body = buildBody(5, GROUND_TOP + 4);
    run(body, NO_MOVE, 3);
    const heightBefore = body.y;
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    expect(body.velocityY).toBeLessThanOrEqual(0);
    expect(body.y).toBeLessThan(heightBefore);
  });

  it('does not jump twice in a row in the air', () => {
    const body = buildGroundedBody(5);
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    const speedAfterFirstJump = body.velocityY;
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    expect(body.velocityY).toBeLessThan(speedAfterFirstJump);
  });

  it('can still jump shortly after walking off a ledge (coyote time)', () => {
    const body = buildBody(9.4, GROUND_TOP);
    run(body, MOVE_RIGHT, 12, solidWithLedge);
    expect(body.onGround).toBe(false);
    expect(body.coyoteRemaining).toBeGreaterThan(0);
    expect(COYOTE_SECONDS).toBeGreaterThan(FRAME_SECONDS);
    stepBody(body, { moveX: 1, jumpPressed: true }, FRAME_SECONDS, solidWithLedge);
    expect(body.velocityY).toBeGreaterThan(0);
  });

  it('cannot jump after the coyote time ran out', () => {
    const body = buildBody(12, GROUND_TOP);
    body.onGround = false;
    run(body, NO_MOVE, Math.ceil(COYOTE_SECONDS / FRAME_SECONDS) + 3, solidWithLedge);
    stepBody(body, JUMP, FRAME_SECONDS, solidWithLedge);
    expect(body.velocityY).toBeLessThanOrEqual(0);
  });

  it('remembers a jump pressed just before landing (jump buffer)', () => {
    const body = buildBody(5, GROUND_TOP + 0.3);
    body.onGround = false;
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    expect(JUMP_BUFFER_SECONDS).toBeGreaterThan(FRAME_SECONDS * 3);
    run(body, NO_MOVE, 8);
    expect(body.velocityY).toBeGreaterThan(0);
  });

  it('bumps the head on a ceiling and starts falling', () => {
    const body = buildGroundedBody(5);
    stepBody(body, JUMP, FRAME_SECONDS, solidWithCeiling);
    run(body, NO_MOVE, 40, solidWithCeiling);
    expect(body.y + BODY_SIZE.height).toBeLessThanOrEqual(CEILING_ROW + 1e-6);
    expect(body.y).toBe(GROUND_TOP);
  });

  it('stops going up the moment it hits the ceiling', () => {
    const body = buildGroundedBody(5);
    stepBody(body, JUMP, FRAME_SECONDS, solidWithCeiling);
    let sawCeilingStop = false;
    for (let frame = 0; frame < 40; frame += 1) {
      stepBody(body, NO_MOVE, FRAME_SECONDS, solidWithCeiling);
      if (body.y + BODY_SIZE.height === CEILING_ROW) {
        sawCeilingStop = true;
        expect(body.velocityY).toBe(0);
      }
    }
    expect(sawCeilingStop).toBe(true);
  });
});

describe('stepBody with big or odd deltas', () => {
  it('clamps the delta to the physics ceiling', () => {
    expect(clampPhysicsDelta(HUGE_DELTA)).toBe(MAX_PHYSICS_DELTA_SECONDS);
    expect(clampPhysicsDelta(-1)).toBe(0);
    expect(clampPhysicsDelta(FRAME_SECONDS)).toBe(FRAME_SECONDS);
  });

  it('does not fall through the floor with a huge delta', () => {
    const body = buildBody(5, GROUND_TOP + 8);
    for (let frame = 0; frame < 60; frame += 1) {
      stepBody(body, NO_MOVE, HUGE_DELTA, solidBelowGroundTop);
    }
    expect(body.y).toBe(GROUND_TOP);
    expect(body.onGround).toBe(true);
  });

  it('does not cross a wall with a huge delta', () => {
    const body = buildBody(7, GROUND_TOP);
    for (let frame = 0; frame < 30; frame += 1) {
      stepBody(body, MOVE_RIGHT, HUGE_DELTA, solidWithWall);
    }
    expect(body.x).toBeLessThan(WALL_COLUMN);
  });

  it('moves a limited distance in one huge delta step', () => {
    const body = buildBody(5, GROUND_TOP);
    stepBody(body, MOVE_RIGHT, HUGE_DELTA, solidBelowGroundTop);
    expect(body.x - 5).toBeLessThanOrEqual(WALK_SPEED * MAX_PHYSICS_DELTA_SECONDS + 1e-9);
  });
});

describe('safe spot', () => {
  it('remembers the last place it stood on the ground', () => {
    const body = buildBody(5, GROUND_TOP);
    run(body, MOVE_RIGHT, 20);
    const standingX = body.x;
    expect(body.safeX).toBeCloseTo(standingX, CLOSE_ENOUGH);
    expect(body.safeY).toBe(GROUND_TOP);
  });

  it('does not update the safe spot while in the air', () => {
    const body = buildGroundedBody(5);
    stepBody(body, JUMP, FRAME_SECONDS, solidBelowGroundTop);
    run(body, MOVE_RIGHT, 10);
    expect(body.safeX).toBeCloseTo(5, CLOSE_ENOUGH);
  });

  it('returns to the safe spot with no speed', () => {
    const body = buildBody(5, GROUND_TOP);
    run(body, NO_MOVE, 2);
    body.x = 30;
    body.y = -5;
    body.velocityY = -10;
    returnToSafeSpot(body);
    expect(body.x).toBeCloseTo(5, CLOSE_ENOUGH);
    expect(body.y).toBe(GROUND_TOP);
    expect(body.velocityY).toBe(0);
  });
});
