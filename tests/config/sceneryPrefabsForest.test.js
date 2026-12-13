import { describe, it, expect } from 'vitest';
import { SCENERY_PREFABS } from '../../src/config/sceneryPrefabs.js';
import { validateBodyPart } from '../../src/controllers/shapeValidationController.js';

const FOREST_PREFAB_NAMES = ['jucara', 'jucaraShort', 'giantFern', 'embauba', 'embaubaTall', 'ipe', 'ipeYellow'];
const MAX_PARTS_PER_TREE = 4;

describe('atlantic forest prefabs', () => {
  FOREST_PREFAB_NAMES.forEach((prefabName) => {
    const parts = SCENERY_PREFABS[prefabName];

    it(`${prefabName} exists and has valid parts`, () => {
      expect(parts.length).toBeGreaterThan(0);
      parts.forEach((part, index) => {
        expect(validateBodyPart(part, `${prefabName}[${index}]`)).toEqual([]);
      });
    });

    it(`${prefabName} never blocks the player`, () => {
      expect(parts.some((part) => part.solid)).toBe(false);
    });

    it(`${prefabName} stays light on draw calls`, () => {
      expect(parts.length).toBeLessThanOrEqual(MAX_PARTS_PER_TREE);
    });

    it(`${prefabName} stands on the ground`, () => {
      const lowestPoint = Math.min(...parts.map((part) => part.offset.y - (part.size.height ?? part.size.radius * 2) / 2));
      expect(lowestPoint).toBeLessThanOrEqual(0.01);
    });
  });
});
