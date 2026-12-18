import * as THREE from 'three';
import { getAtlasFrameUv } from './atlasUv.js';
import { createSpriteMaterial, createBottomCenterPlane } from './spriteMaterial.js';

const NO_FRAME = -1;

export function setAtlasSpriteFrame(mesh, atlas, texture, frameIndex) {
  if (mesh.userData.frameIndex === frameIndex) {
    return;
  }
  mesh.userData.frameIndex = frameIndex;
  const uv = getAtlasFrameUv(atlas, texture, frameIndex);
  const attribute = mesh.geometry.attributes.uv;
  attribute.setXY(0, uv.left, uv.top);
  attribute.setXY(1, uv.right, uv.top);
  attribute.setXY(2, uv.left, uv.bottom);
  attribute.setXY(3, uv.right, uv.bottom);
  attribute.needsUpdate = true;
}

export function createAtlasSprite({ id, texture, widthTiles, heightTiles, order }, resourceCache) {
  const geometry = resourceCache.getOrCreate(`${id}:geometry`, createBottomCenterPlane);
  const material = resourceCache.getOrCreate(`${id}:material`, () => createSpriteMaterial(texture));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(widthTiles, heightTiles, 1);
  mesh.renderOrder = order;
  mesh.userData.frameIndex = NO_FRAME;
  mesh.userData.widthTiles = widthTiles;
  mesh.userData.heightTiles = heightTiles;
  return mesh;
}
