import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { validatePlatformerLevel } from '../../src/controllers/platformerValidationController.js';
import { toTileMap } from '../../src/mappers/tileMapMapper.js';
import { TEXTS } from '../../src/config/texts.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { toPixelDrawing } from '../../src/mappers/pixelArtMapper.js';
import { LEVEL2_MAP_ROWS } from '../../src/config/platformer/levels/level2Map.js';

describe('every platformer level of the game', () => {
  it('has at least one level', () => {
    expect(PLATFORMER_LEVELS.length).toBeGreaterThan(0);
  });

  PLATFORMER_LEVELS.forEach((level) => {
    it(`level "${level.id}" has no problems`, () => {
      expect(validatePlatformerLevel(level)).toEqual([]);
    });

    it(`level "${level.id}" uses only glyphs that exist in its legend`, () => {
      expect(toTileMap(level.map.rows, level.map.legend).unknownGlyphs).toEqual([]);
    });

    it(`level "${level.id}" has all rows with the same length`, () => {
      const lengths = new Set(level.map.rows.map((row) => row.length));
      expect(lengths.size).toBe(1);
    });

    it(`level "${level.id}" has a legend entry for every glyph of its map`, () => {
      const glyphs = new Set(level.map.rows.join(''));
      glyphs.forEach((glyph) => expect(Object.hasOwn(level.map.legend, glyph)).toBe(true));
    });

    it(`level "${level.id}" puts every spawn inside the map and not inside a block`, () => {
      const tileMap = toTileMap(level.map.rows, level.map.legend);
      const solid = new Set(tileMap.tiles.filter((tile) => tile.solid).map((tile) => `${tile.column},${tile.row}`));
      const spawns = [level.player, ...(level.companions ?? []), ...(level.enemies ?? [])];
      spawns.forEach((spawn) => {
        expect(spawn.x).toBeGreaterThanOrEqual(0);
        expect(spawn.x).toBeLessThanOrEqual(tileMap.columns);
        expect(spawn.y).toBeLessThanOrEqual(tileMap.rows);
        expect(solid.has(`${Math.floor(spawn.x)},${Math.floor(spawn.y + 0.5)}`)).toBe(false);
      });
    });
  });
});

describe('every platformer sprite', () => {
  Object.entries(PIXEL_SPRITES).forEach(([spriteId, definition]) => {
    it(`"${spriteId}" can be turned into a drawing with rectangles inside its size`, () => {
      const drawing = toPixelDrawing(definition, PIXEL_SPRITES);
      expect(drawing.width).toBeGreaterThan(0);
      expect(drawing.height).toBeGreaterThan(0);
      expect(drawing.rects.length).toBeGreaterThan(0);
      drawing.rects.forEach((rect) => {
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(drawing.width);
        expect(rect.y + rect.height).toBeLessThanOrEqual(drawing.height);
      });
    });
  });

  it('keeps every grid row of the same sprite with the same length', () => {
    Object.entries(PIXEL_SPRITES)
      .filter(([, definition]) => definition.grid !== undefined)
      .forEach(([spriteId, definition]) => {
        const lengths = new Set(definition.grid.map((row) => row.length));
        expect(lengths.size, spriteId).toBe(1);
      });
  });
});

describe('platformer level 2 texts', () => {
  it('uses the level2 texts from texts.js for every spoken line', () => {
    const level = PLATFORMER_LEVELS.find((candidate) => candidate.id === 'level2');
    const spoken = JSON.stringify(level.cutscenes).match(/level2[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThan(10);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('has the pool as water between two ground edges', () => {
    expect(LEVEL2_MAP_ROWS.at(-3)).toContain('RWWWL');
    expect(LEVEL2_MAP_ROWS.at(-2)).toContain('www');
    expect(LEVEL2_MAP_ROWS.at(-1)).toContain('www');
  });
});
