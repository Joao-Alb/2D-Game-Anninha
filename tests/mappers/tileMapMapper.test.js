import { describe, it, expect } from 'vitest';
import { toTileMap } from '../../src/mappers/tileMapMapper.js';
import { Tile } from '../../src/models/tile.js';
import { TileMap } from '../../src/models/tileMap.js';

const LEGEND = {
  '.': { tileIndex: null },
  G: { tileIndex: 1, solid: true },
  W: { tileIndex: 33, hazard: true },
  f: { tileIndex: 106 },
  c: { tileIndex: null, solid: true, shotsPass: true },
  h: { tileIndex: null, hazard: true },
};

describe('toTileMap', () => {
  it('returns an empty map for no rows', () => {
    const tileMap = toTileMap([], LEGEND);
    expect(tileMap).toBeInstanceOf(TileMap);
    expect(tileMap.columns).toBe(0);
    expect(tileMap.rows).toBe(0);
    expect(tileMap.tiles).toEqual([]);
  });

  it('skips empty glyphs and keeps the map size', () => {
    const tileMap = toTileMap(['...', '...'], LEGEND);
    expect(tileMap.columns).toBe(3);
    expect(tileMap.rows).toBe(2);
    expect(tileMap.tiles).toHaveLength(0);
  });

  it('counts rows from the bottom so the last text row is row zero', () => {
    const tileMap = toTileMap(['f..', 'GGG'], LEGEND);
    const decoration = tileMap.tiles.find((tile) => tile.glyph === 'f');
    const ground = tileMap.tiles.filter((tile) => tile.glyph === 'G');
    expect(decoration.row).toBe(1);
    expect(decoration.column).toBe(0);
    expect(ground.map((tile) => tile.row)).toEqual([0, 0, 0]);
    expect(ground.map((tile) => tile.column)).toEqual([0, 1, 2]);
  });

  it('copies tile index, solid and hazard flags from the legend', () => {
    const tileMap = toTileMap(['GWf'], LEGEND);
    const [ground, water, decoration] = tileMap.tiles;
    expect(ground).toBeInstanceOf(Tile);
    expect(ground.tileIndex).toBe(1);
    expect(ground.solid).toBe(true);
    expect(ground.hazard).toBe(false);
    expect(water.hazard).toBe(true);
    expect(water.solid).toBe(false);
    expect(decoration.solid).toBe(false);
    expect(decoration.hazard).toBe(false);
  });

  it('reports unknown glyphs once and does not create tiles for them', () => {
    const tileMap = toTileMap(['G?G', '??.'], LEGEND);
    expect(tileMap.unknownGlyphs).toEqual(['?']);
    expect(tileMap.tiles).toHaveLength(2);
  });

  it('treats a space as an unknown glyph', () => {
    const tileMap = toTileMap(['G G'], LEGEND);
    expect(tileMap.unknownGlyphs).toEqual([' ']);
  });

  it('accepts rows with different lengths using the longest as the width', () => {
    const tileMap = toTileMap(['G', 'GGGG', 'GG'], LEGEND);
    expect(tileMap.columns).toBe(4);
    expect(tileMap.tiles).toHaveLength(7);
  });

  it('keeps a solid entry without a tile index as an invisible block', () => {
    const tileMap = toTileMap(['c'], LEGEND);
    expect(tileMap.tiles).toHaveLength(1);
    expect(tileMap.tiles[0].tileIndex).toBeNull();
    expect(tileMap.tiles[0].solid).toBe(true);
  });

  it('keeps a hazard entry without a tile index as an invisible hazard', () => {
    const tileMap = toTileMap(['h'], LEGEND);
    expect(tileMap.tiles).toHaveLength(1);
    expect(tileMap.tiles[0].hazard).toBe(true);
  });

  it('copies the shots pass flag and defaults it to false', () => {
    const [invisibleBlock, ground] = toTileMap(['cG'], LEGEND).tiles;
    expect(invisibleBlock.shotsPass).toBe(true);
    expect(ground.shotsPass).toBe(false);
  });
});
