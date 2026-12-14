import * as THREE from 'three';
import {
  RENDER_ORDER,
  TILE_PIXELS,
  CAMERA_SNAP_PIXELS,
  MAX_VIEW_HALF_WIDTH,
  PARALLAX_VIEW_WIDTH_FACTOR,
} from '../config/platformer/view.js';
import { createDrawingTexture } from './drawingTexture.js';
import { getDrawingSize } from './drawingMesh.js';
import { createSpriteMaterial, createBottomCenterPlane } from './spriteMaterial.js';

const SINGLE_COPY = 1;

function countRepeats(layer, drawing, mapColumns) {
  if (!layer.repeat) {
    return SINGLE_COPY;
  }
  const patternWidth = drawing.width / TILE_PIXELS;
  const neededWidth = mapColumns * layer.worldSpeed + PARALLAX_VIEW_WIDTH_FACTOR * MAX_VIEW_HALF_WIDTH;
  return Math.ceil(neededWidth / patternWidth);
}

function createLayerTexture(layer, drawing, repeats) {
  const texture = createDrawingTexture(drawing);
  if (layer.repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.set(repeats, 1);
  }
  return texture;
}

export function createParallaxLayer(layer, drawing, mapColumns, resourceCache) {
  const size = getDrawingSize(drawing);
  const repeats = countRepeats(layer, drawing, mapColumns);
  const geometry = resourceCache.getOrCreate('drawing:geometry', createBottomCenterPlane);
  const texture = resourceCache.getOrCreate(`layer:${layer.id}:texture`, () => createLayerTexture(layer, drawing, repeats));
  const material = resourceCache.getOrCreate(`layer:${layer.id}:material`, () => createSpriteMaterial(texture));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(size.width * repeats, size.height, 1);
  mesh.position.y = layer.bottom;
  mesh.renderOrder = RENDER_ORDER[layer.order];
  const anchorX = layer.repeat ? (layer.worldSpeed * mapColumns) / 2 : layer.offsetX;
  return { mesh, anchorX, worldSpeed: layer.worldSpeed };
}

export function updateParallaxLayer(parallaxLayer, cameraX) {
  const x = parallaxLayer.anchorX + cameraX * (1 - parallaxLayer.worldSpeed);
  parallaxLayer.mesh.position.x = Math.round(x * CAMERA_SNAP_PIXELS) / CAMERA_SNAP_PIXELS;
}
