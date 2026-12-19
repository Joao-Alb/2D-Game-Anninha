import { FALL_LIMIT_Y } from '../config/platformer/physics.js';
import { getFirstColumn, getLastColumn, getFirstRow, getLastRow } from './platformerBodyController.js';
import { toTileMap } from '../mappers/tileMapMapper.js';

let tileMap = null;
let solidKeys = new Set();
let shotBlockerKeys = new Set();
let hazardKeys = new Set();

function toKey(column, row) {
  return row * tileMap.columns + column;
}

function isInsideColumns(column) {
  return column >= 0 && column < tileMap.columns;
}

export function loadPlatformerMap(mapData) {
  tileMap = toTileMap(mapData.rows, mapData.legend);
  solidKeys = new Set();
  shotBlockerKeys = new Set();
  hazardKeys = new Set();
  tileMap.tiles.forEach((tile) => {
    if (tile.solid) {
      solidKeys.add(toKey(tile.column, tile.row));
    }
    if (tile.solid && !tile.shotsPass) {
      shotBlockerKeys.add(toKey(tile.column, tile.row));
    }
    if (tile.hazard) {
      hazardKeys.add(toKey(tile.column, tile.row));
    }
  });
}

export function getPlatformerTileMap() {
  return tileMap;
}

export function getMapColumns() {
  return tileMap.columns;
}

export function isSolidAt(column, row) {
  if (!isInsideColumns(column)) {
    return true;
  }
  return solidKeys.has(toKey(column, row));
}

export function isShotBlockedAt(column, row) {
  if (!isInsideColumns(column)) {
    return true;
  }
  return shotBlockerKeys.has(toKey(column, row));
}

function clampToColumns(column) {
  return Math.min(Math.max(column, 0), tileMap.columns - 1);
}

export function findSurfaceTop(x, fromRow) {
  const column = clampToColumns(Math.floor(x));
  for (let row = fromRow; row >= 0; row -= 1) {
    if (solidKeys.has(toKey(column, row))) {
      return row + 1;
    }
  }
  return null;
}

function isHazardAt(column, row) {
  return isInsideColumns(column) && hazardKeys.has(toKey(column, row));
}

function overlapsHazardTile(body) {
  for (let column = getFirstColumn(body); column <= getLastColumn(body); column += 1) {
    for (let row = getFirstRow(body); row <= getLastRow(body); row += 1) {
      if (isHazardAt(column, row)) {
        return true;
      }
    }
  }
  return false;
}

export function isBodyInHazard(body) {
  return body.y < FALL_LIMIT_Y || overlapsHazardTile(body);
}
