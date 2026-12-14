import { describe, it, expect } from 'vitest';
import { getSpriteDrawing, getSpriteIdsOfLevel } from '../../src/controllers/platformerArtController.js';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

describe('getSpriteDrawing', () => {
  it('builds the caterpillar head from its grid', () => {
    const drawing = getSpriteDrawing('caterpillarHead');
    expect(drawing.width).toBeGreaterThan(0);
    expect(drawing.rects.length).toBeGreaterThan(0);
  });

  it('builds the forest layer from its parts', () => {
    const drawing = getSpriteDrawing('farForest');
    expect(drawing.rects.length).toBeGreaterThan(50);
  });
});

describe('getSpriteIdsOfLevel', () => {
  it('lists layers, props, enemy parts and the weapon without repeating', () => {
    const ids = getSpriteIdsOfLevel(PLATFORMER_LEVELS[0]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(['skyBands', 'house', 'flameA', 'caterpillarHead', 'caterpillarBody', 'skewer']));
    ids.forEach((id) => expect(Object.hasOwn(PIXEL_SPRITES, id)).toBe(true));
  });

  it('works for a level with no backdrop and no weapon', () => {
    const ids = getSpriteIdsOfLevel(buildPlatformerLevel({ playerWeapon: undefined, enemies: [] }));
    expect(ids).toEqual([]);
  });
});
