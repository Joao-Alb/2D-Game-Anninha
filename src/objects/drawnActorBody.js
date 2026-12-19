import * as THREE from 'three';
import { RENDER_ORDER_BY_ROLE, HIT_TINT_COLOR } from '../config/platformer/view.js';
import { createDrawingMesh } from './drawingMesh.js';
import { attachGroundClip, setGroundClip } from './groundClip.js';

const WHITE = new THREE.Color(0xffffff);
const HIT_TINT = new THREE.Color(HIT_TINT_COLOR);
const NO_OFFSET = 0;

export function createDrawnPiece(actor, spriteId, drawings, offsetX, resourceCache) {
  const materialId = `${actor.id}:${spriteId}`;
  const mesh = createDrawingMesh(spriteId, drawings[spriteId], RENDER_ORDER_BY_ROLE[actor.role], resourceCache, materialId);
  mesh.position.x = offsetX;
  attachGroundClip(mesh.material);
  return mesh;
}

function applyMaterial(meshes, actor, hitTint) {
  meshes.forEach((mesh) => {
    mesh.material.color.lerpColors(WHITE, HIT_TINT, hitTint);
    mesh.material.opacity = Math.max(actor.opacity, 0);
    setGroundClip(mesh.material, actor.clipBelowY);
  });
}

export function applyDrawnActorPose({ group, meshes }, actor, hitTint, mirror, liftY = NO_OFFSET) {
  group.position.set(actor.x + actor.offsetX, actor.y + actor.offsetY + liftY, 0);
  group.rotation.z = actor.rotation;
  group.scale.set(mirror * actor.scaleX, actor.scaleY, 1);
  group.visible = actor.visible && actor.opacity > 0;
  applyMaterial(meshes, actor, hitTint);
}
