import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getSceneryItems, getSolidSceneryItems } from '../../src/controllers/sceneryController.js';
import { DEFAULT_PREFAB_BODY_COLOR } from '../../src/config/constants.js';

vi.mock('../../src/config/sceneryPrefabs.js', () => ({
  BODY_COLOR_KEY: 'bodyColor',
  SCENERY_PREFABS: {
    truck: [
      {
        shape: 'box',
        size: { width: 1, height: 1, depth: 1 },
        offset: { x: 2, y: 3, z: 0 },
        color: 'bodyColor',
        solid: true,
      },
      {
        shape: 'box',
        size: { width: 1, height: 1, depth: 1 },
        offset: { x: 0, y: 5, z: 0 },
        rotationX: 0.5,
        color: 0x111111,
        solid: false,
      },
    ],
  },
}));

const LOOSE_ITEM = {
  shape: 'box',
  size: { width: 1, height: 1, depth: 1 },
  position: { x: 1, y: 1, z: 1 },
  color: 0xffffff,
  solid: true,
};
const QUARTER_TURN = Math.PI / 2;
const DECIMAL_PRECISION = 5;
const RED = 0xff0000;

function buildLevel(...scenery) {
  return { scenery };
}

describe('getSceneryItems', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('passes loose items through unchanged', () => {
    const items = getSceneryItems(buildLevel(LOOSE_ITEM));
    expect(items).toEqual([LOOSE_ITEM]);
    expect(items[0]).toBe(LOOSE_ITEM);
  });

  it('returns nothing for a level without scenery', () => {
    expect(getSceneryItems(buildLevel())).toEqual([]);
  });

  it('expands a prefab into one item per part, placed at base plus offset', () => {
    const items = getSceneryItems(buildLevel({ prefab: 'truck', x: 10, z: -4, bodyColor: RED }));
    expect(items).toHaveLength(2);
    expect(items[0].position).toEqual({ x: 12, y: 3, z: -4 });
    expect(items[1].position).toEqual({ x: 10, y: 5, z: -4 });
    expect(items[0].offset).toBeUndefined();
  });

  it('rotates the offset around the vertical axis', () => {
    const [firstPart] = getSceneryItems(buildLevel({ prefab: 'truck', x: 10, z: -4, rotationY: QUARTER_TURN }));
    expect(firstPart.position.x).toBeCloseTo(10, DECIMAL_PRECISION);
    expect(firstPart.position.z).toBeCloseTo(-6, DECIMAL_PRECISION);
    expect(firstPart.rotationY).toBeCloseTo(QUARTER_TURN, DECIMAL_PRECISION);
  });

  it('keeps the rotation of the part itself', () => {
    const items = getSceneryItems(buildLevel({ prefab: 'truck', x: 0, z: 0 }));
    expect(items[1].rotationX).toBe(0.5);
    expect(items[1].rotationY).toBe(0);
  });

  it('replaces the body color placeholder with the color of the line', () => {
    const items = getSceneryItems(buildLevel({ prefab: 'truck', x: 0, z: 0, bodyColor: RED }));
    expect(items[0].color).toBe(RED);
    expect(items[1].color).toBe(0x111111);
  });

  it('uses the default body color when the line has none', () => {
    const [firstPart] = getSceneryItems(buildLevel({ prefab: 'truck', x: 0, z: 0 }));
    expect(firstPart.color).toBe(DEFAULT_PREFAB_BODY_COLOR);
  });

  it('ignores an unknown prefab and keeps the other items', () => {
    const items = getSceneryItems(buildLevel({ prefab: 'unicorn', x: 0, z: 0 }, LOOSE_ITEM));
    expect(items).toEqual([LOOSE_ITEM]);
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it('keeps the order of loose items and prefabs', () => {
    const items = getSceneryItems(buildLevel(LOOSE_ITEM, { prefab: 'truck', x: 0, z: 0 }));
    expect(items).toHaveLength(3);
    expect(items[0]).toBe(LOOSE_ITEM);
  });
});

describe('getSolidSceneryItems', () => {
  it('returns only solid items, from loose items and prefabs', () => {
    const decoration = { ...LOOSE_ITEM, solid: false };
    const level = buildLevel(LOOSE_ITEM, decoration, { prefab: 'truck', x: 0, z: 0 });
    const solidItems = getSolidSceneryItems(level);
    expect(solidItems).toHaveLength(2);
    expect(solidItems.every((item) => item.solid)).toBe(true);
  });
});
