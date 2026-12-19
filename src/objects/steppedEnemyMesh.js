import * as THREE from 'three';
import { createDrawnPiece, applyDrawnActorPose } from './drawnActorBody.js';

const NO_OFFSET = 0;

export function createSteppedEnemyMesh(actor, spriteIds, drawings, resourceCache) {
  const group = new THREE.Group();
  const meshes = spriteIds.map((spriteId) => createDrawnPiece(actor, spriteId, drawings, NO_OFFSET, resourceCache));
  meshes.forEach((mesh) => group.add(mesh));
  return { group, meshes, shownFrame: null };
}

function showFrame(enemy, frameIndex) {
  if (enemy.shownFrame === frameIndex) {
    return;
  }
  enemy.meshes.forEach((mesh, index) => {
    mesh.visible = index === frameIndex;
  });
  enemy.shownFrame = frameIndex;
}

export function updateSteppedEnemyMesh(enemy, actor, hitTint, mirror, stepBob) {
  showFrame(enemy, actor.frameIndex);
  applyDrawnActorPose(enemy, actor, hitTint, mirror, stepBob);
}
