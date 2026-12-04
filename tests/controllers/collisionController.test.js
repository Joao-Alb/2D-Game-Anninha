import { describe, it, expect, vi } from 'vitest';
import { buildObstacles, resolveMovement, isPositionBlocked, isOutsideBounds } from '../../src/controllers/collisionController.js';

const RADIUS = 0.5;
const BOUNDS = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };
const QUARTER_TURN = Math.PI / 2;
const PRECISION_DIGITS = 5;

function buildBoxItem(overrides = {}) {
  return {
    shape: 'box',
    size: { width: 4, height: 2, depth: 2 },
    position: { x: 0, y: 1, z: 0 },
    solid: true,
    ...overrides,
  };
}

function resolve(from, to, obstacles = []) {
  return resolveMovement(from, to, RADIUS, obstacles, BOUNDS);
}

describe('buildObstacles', () => {
  it('turns a box into a rectangle with half sizes', () => {
    const [obstacle] = buildObstacles([buildBoxItem({ rotationY: 0.3 })]);
    expect(obstacle).toEqual({ type: 'rectangle', x: 0, z: 0, halfWidth: 2, halfDepth: 1, rotationY: 0.3 });
  });

  it('uses zero rotation when the box has none', () => {
    const [obstacle] = buildObstacles([buildBoxItem()]);
    expect(obstacle.rotationY).toBe(0);
  });

  it('turns a cylinder into a circle', () => {
    const cylinder = { shape: 'cylinder', size: { radius: 1.5, height: 3 }, position: { x: 2, y: 1, z: 3 }, solid: true };
    expect(buildObstacles([cylinder])).toEqual([{ type: 'circle', x: 2, z: 3, radius: 1.5 }]);
  });

  it('ignores shapes it does not know and keeps the others', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const plane = { shape: 'plane', size: { width: 1, height: 1 }, position: { x: 0, y: 0, z: 0 }, solid: true };
    expect(buildObstacles([plane, buildBoxItem()])).toHaveLength(1);
    expect(console.warn).toHaveBeenCalledOnce();
  });
});

describe('resolveMovement', () => {
  it('moves freely without obstacles', () => {
    expect(resolve({ x: 0, z: 0 }, { x: 3, z: 4 })).toEqual({ x: 3, z: 4 });
  });

  it('moves freely when the obstacle is far away', () => {
    const obstacles = buildObstacles([buildBoxItem({ position: { x: 15, y: 1, z: 15 } })]);
    expect(resolve({ x: 0, z: 0 }, { x: 3, z: 4 }, obstacles)).toEqual({ x: 3, z: 4 });
  });

  it('blocks a move into a box', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    const result = resolve({ x: 0, z: 2 }, { x: 0, z: 1.3 }, obstacles);
    expect(result).toEqual({ x: 0, z: 2 });
  });

  it('allows a move that stops just outside the box', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    const result = resolve({ x: 0, z: 2 }, { x: 0, z: 1.6 }, obstacles);
    expect(result).toEqual({ x: 0, z: 1.6 });
  });

  it('slides along the wall when moving diagonally into it', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    const result = resolve({ x: 0, z: 1.6 }, { x: 1, z: 1.0 }, obstacles);
    expect(result).toEqual({ x: 1, z: 1.6 });
  });

  it('slides along the other axis when the first slide is also blocked', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    const result = resolve({ x: 2.6, z: 0 }, { x: 2.2, z: 0.5 }, obstacles);
    expect(result).toEqual({ x: 2.6, z: 0.5 });
  });

  it('stays still when both slides are blocked by a corner', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    const result = resolve({ x: 2.4, z: 1.3 }, { x: 2.2, z: 1.2 }, obstacles);
    expect(result).toEqual({ x: 2.4, z: 1.3 });
  });

  it('swaps width and depth when the box is rotated a quarter turn', () => {
    const obstacles = buildObstacles([buildBoxItem({ rotationY: QUARTER_TURN })]);
    const alongOldWidth = resolve({ x: 3, z: 0 }, { x: 2.4, z: 0 }, obstacles);
    expect(alongOldWidth).toEqual({ x: 2.4, z: 0 });
    const alongOldDepth = resolve({ x: 0, z: 3 }, { x: 0, z: 2.4 }, obstacles);
    expect(alongOldDepth).toEqual({ x: 0, z: 3 });
  });

  it('treats a box turned half a turn like the original', () => {
    const obstacles = buildObstacles([buildBoxItem({ rotationY: Math.PI })]);
    expect(resolve({ x: 0, z: 2 }, { x: 0, z: 1.3 }, obstacles)).toEqual({ x: 0, z: 2 });
    expect(resolve({ x: 3, z: 0 }, { x: 2.4, z: 0 }, obstacles)).toEqual({ x: 3, z: 0 });
  });

  it('blocks a move into a cylinder', () => {
    const cylinder = { shape: 'cylinder', size: { radius: 1, height: 3 }, position: { x: 0, y: 1, z: 0 }, solid: true };
    const result = resolve({ x: 0, z: 2 }, { x: 0, z: 1.2 }, buildObstacles([cylinder]));
    expect(result).toEqual({ x: 0, z: 2 });
  });

  it('keeps the actor inside the bounds, respecting its radius', () => {
    const result = resolve({ x: 0, z: 0 }, { x: 99, z: -99 });
    expect(result).toEqual({ x: BOUNDS.maxX - RADIUS, z: BOUNDS.minZ + RADIUS });
  });

  it('does not move when the target is the same as the start', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    expect(resolve({ x: 6, z: 6 }, { x: 6, z: 6 }, obstacles)).toEqual({ x: 6, z: 6 });
  });
});

describe('isPositionBlocked', () => {
  it('is blocked inside an obstacle', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    expect(isPositionBlocked({ x: 0, z: 0 }, RADIUS, obstacles)).toBe(true);
  });

  it('is blocked when the radius touches an obstacle', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    expect(isPositionBlocked({ x: 0, z: 1.3 }, RADIUS, obstacles)).toBe(true);
  });

  it('is free far from the obstacles', () => {
    const obstacles = buildObstacles([buildBoxItem()]);
    expect(isPositionBlocked({ x: 10, z: 10 }, RADIUS, obstacles)).toBe(false);
  });

  it('is free without obstacles', () => {
    expect(isPositionBlocked({ x: 0, z: 0 }, RADIUS, [])).toBe(false);
  });
});

describe('isOutsideBounds', () => {
  it('is inside at the center', () => {
    expect(isOutsideBounds({ x: 0, z: 0 }, BOUNDS)).toBe(false);
  });

  it('is outside past any of the four edges', () => {
    expect(isOutsideBounds({ x: BOUNDS.maxX + 1, z: 0 }, BOUNDS)).toBe(true);
    expect(isOutsideBounds({ x: BOUNDS.minX - 1, z: 0 }, BOUNDS)).toBe(true);
    expect(isOutsideBounds({ x: 0, z: BOUNDS.maxZ + 1 }, BOUNDS)).toBe(true);
    expect(isOutsideBounds({ x: 0, z: BOUNDS.minZ - 1 }, BOUNDS)).toBe(true);
  });
});
