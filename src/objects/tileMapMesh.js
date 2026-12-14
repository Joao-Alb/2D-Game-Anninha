import * as THREE from 'three';
import { RENDER_ORDER, NIGHT_TILE_TINT } from '../config/platformer/view.js';
import { getAtlasFrameUv } from './atlasUv.js';
import { createSpriteMaterial } from './spriteMaterial.js';

const VERTICES_PER_TILE = 4;
const INDICES_PER_TILE = 6;
const POSITION_SIZE = 3;
const UV_SIZE = 2;

function writeTileQuad(buffers, tileNumber, tile, uv) {
  const { positions, uvs, indices } = buffers;
  const corners = [
    [tile.column, tile.row + 1, uv.left, uv.top],
    [tile.column + 1, tile.row + 1, uv.right, uv.top],
    [tile.column, tile.row, uv.left, uv.bottom],
    [tile.column + 1, tile.row, uv.right, uv.bottom],
  ];
  const firstVertex = tileNumber * VERTICES_PER_TILE;
  corners.forEach(([x, y, u, v], corner) => {
    const vertex = firstVertex + corner;
    positions.set([x, y, 0], vertex * POSITION_SIZE);
    uvs.set([u, v], vertex * UV_SIZE);
  });
  indices.set(
    [firstVertex, firstVertex + 2, firstVertex + 1, firstVertex + 1, firstVertex + 2, firstVertex + 3],
    tileNumber * INDICES_PER_TILE,
  );
}

function createTileGeometry(tiles, atlas, texture) {
  const buffers = {
    positions: new Float32Array(tiles.length * VERTICES_PER_TILE * POSITION_SIZE),
    uvs: new Float32Array(tiles.length * VERTICES_PER_TILE * UV_SIZE),
    indices: new Uint32Array(tiles.length * INDICES_PER_TILE),
  };
  tiles.forEach((tile, tileNumber) => {
    writeTileQuad(buffers, tileNumber, tile, getAtlasFrameUv(atlas, texture, tile.tileIndex));
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(buffers.positions, POSITION_SIZE));
  geometry.setAttribute('uv', new THREE.BufferAttribute(buffers.uvs, UV_SIZE));
  geometry.setIndex(new THREE.BufferAttribute(buffers.indices, 1));
  return geometry;
}

export function createTileMapMesh(tiles, atlas, texture, resourceCache) {
  const drawnTiles = tiles.filter((tile) => tile.tileIndex !== null);
  const geometry = resourceCache.getOrCreate('tileMap:geometry', () => createTileGeometry(drawnTiles, atlas, texture));
  const material = resourceCache.getOrCreate('tileMap:material', () => createSpriteMaterial(texture, NIGHT_TILE_TINT));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = RENDER_ORDER.tiles;
  return mesh;
}
