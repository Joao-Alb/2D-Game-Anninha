import { Tile } from '../models/tile.js';
import { TileMap } from '../models/tileMap.js';

function getLongestRowLength(rows) {
  return rows.reduce((longest, row) => Math.max(longest, row.length), 0);
}

function toTile(glyph, entry, column, rowFromBottom) {
  const tile = new Tile();
  tile.column = column;
  tile.row = rowFromBottom;
  tile.glyph = glyph;
  tile.tileIndex = entry.tileIndex;
  tile.solid = entry.solid === true;
  tile.hazard = entry.hazard === true;
  tile.shotsPass = entry.shotsPass === true;
  return tile;
}

function isEmptyEntry(entry) {
  return entry.tileIndex === null && entry.solid !== true && entry.hazard !== true;
}

function addGlyph(tileMap, glyph, legend, column, rowFromBottom) {
  const entry = legend[glyph];
  if (entry === undefined) {
    if (!tileMap.unknownGlyphs.includes(glyph)) {
      tileMap.unknownGlyphs.push(glyph);
    }
    return;
  }
  if (isEmptyEntry(entry)) {
    return;
  }
  tileMap.tiles.push(toTile(glyph, entry, column, rowFromBottom));
}

export function toTileMap(rows, legend) {
  const tileMap = new TileMap();
  tileMap.rows = rows.length;
  tileMap.columns = getLongestRowLength(rows);
  rows.forEach((rowText, rowFromTop) => {
    const rowFromBottom = rows.length - 1 - rowFromTop;
    [...rowText].forEach((glyph, column) => addGlyph(tileMap, glyph, legend, column, rowFromBottom));
  });
  return tileMap;
}
