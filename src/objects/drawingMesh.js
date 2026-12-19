import * as THREE from 'three';
import { TILE_PIXELS } from '../config/platformer/view.js';
import { createDrawingTexture } from './drawingTexture.js';
import { createSpriteMaterial, createBottomCenterPlane } from './spriteMaterial.js';

export function getDrawingSize(drawing) {
  return { width: drawing.width / TILE_PIXELS, height: drawing.height / TILE_PIXELS };
}

export function getDrawingMaterial(spriteId, drawing, resourceCache, materialId = spriteId) {
  const texture = resourceCache.getOrCreate(`drawing:${spriteId}:texture`, () => createDrawingTexture(drawing));
  return resourceCache.getOrCreate(`drawing:${materialId}:material`, () => createSpriteMaterial(texture));
}

export function createDrawingMesh(spriteId, drawing, order, resourceCache, materialId = spriteId) {
  const size = getDrawingSize(drawing);
  const geometry = resourceCache.getOrCreate('drawing:geometry', createBottomCenterPlane);
  const material = getDrawingMaterial(spriteId, drawing, resourceCache, materialId);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(size.width, size.height, 1);
  mesh.renderOrder = order;
  return mesh;
}
